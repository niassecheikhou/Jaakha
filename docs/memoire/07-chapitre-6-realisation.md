# Partie 3 — Mise en œuvre

# Chapitre 6 : Réalisation — développement

*(Phase 3 du cycle de développement : réalisation)*

Ce chapitre décrit la mise en œuvre concrète de la solution : l'environnement de développement,
l'implémentation des fonctionnalités, l'organisation du code et la gestion des erreurs et de la sécurité.

## 6.1 Mise en place de l'environnement de développement

*Tableau 26 : Environnement de développement*

| Élément | Outil et version |
|---|---|
| Système | Windows 11, terminal PowerShell et Git Bash |
| Éditeur | Visual Studio Code |
| Backend | Java 21, Spring Boot 4.1.0, Maven (via `mvnw`) |
| Frontend | Node.js 22, React 19, TypeScript 6, Vite 8, ESLint 10 |
| Mobile | Expo 54, React Native 0.81, Expo Router 6 (squelette) |
| Base de données | PostgreSQL 17 (Docker) ; H2 en fichier sans Docker et H2 en mémoire pour les tests |
| Conteneurs | Docker Desktop, Docker Compose |
| Gestion de versions | Git, dépôt GitHub, une branche par fonctionnalité |

Le dépôt est organisé en trois applications :

```text
Jaakha/
├── backend/            API REST Spring Boot (package sn.jaakha.backend)
│   └── src/main/java/sn/jaakha/backend/
│       ├── presentation/      contrôleurs REST et gestion des erreurs
│       ├── application/       services métier et DTO
│       ├── domain/            entités, énumérations, dépôts JPA
│       └── infrastructure/    persistance JDBC, sécurité, stockage
├── web/                Application React + TypeScript (Vite)
│   └── src/ pages/, features/, components/, services/, types/, utils/
├── mobile/             Application Expo (dépôt Git séparé, squelette)
├── .github/            Pipeline CI/CD et tests de fumée
└── docker-compose.yml  Orchestration : PostgreSQL, backend, web
```

**JAANKHA ou Jaakha ?** Le produit présenté aux utilisateurs s'écrit **JAANKHA** (et « Jaankha » dans le
titre des pages). Le dépôt, le package Java (`sn.jaakha.backend`), les images Docker (`jaakha-backend`,
`jaakha-web`) et l'adresse de mise en ligne (`jaakha.up.railway.app`) utilisent la graphie technique
**Jaakha**, choisie au début du projet et conservée pour ne pas casser les noms déjà publiés. Les deux
désignent la même application.

Les commandes de travail sont :

```bash
cd backend && ./mvnw spring-boot:run      # API sur le port 8080
cd web && npm install && npm run dev      # interface sur le port 5173
docker compose up --build                 # pile complète, interface sur le port 8081
```

## 6.2 Implémentation des fonctionnalités

### 6.2.1 Authentification

L'inscription crée un compte **non validé** (`active = false`) et ouvre directement une session : l'utilisateur
peut compléter son dossier, mais son compte ne devient valide qu'après le contrôle de l'administration. La
connexion accepte indifféremment l'email ou le numéro de téléphone. La réinitialisation du mot de passe
envoie un lien par email ; le jeton n'est conservé en base que sous forme hachée (SHA-256), expire au bout de
30 minutes, n'est utilisable qu'une fois, et sa consommation ferme toutes les sessions ouvertes du compte.

Chaque requête protégée est authentifiée par le service `CurrentUserService`, appelé dans les contrôleurs :

```java
// CurrentUserService.requireUser : le jeton doit exister, ne pas être expiré,
// et le compte ne doit pas être archivé.
SessionUser session = jdbcTemplate.query("""
        select u.id, u.full_name, u.role, st.last_activity_at
        from session_token st
        join app_user u on u.id = st.user_id
        where st.token = ?
          and st.expires_at > current_timestamp
          and u.archived = false
        """, ...);
// Session sans activité depuis 30 minutes : elle est supprimée (401).
if (session.lastActivity() != null
        && session.lastActivity().isBefore(now.minus(idleTimeoutMinutes, ChronoUnit.MINUTES))) {
    jdbcTemplate.update("delete from session_token where token = ?", token);
    throw new UnauthorizedException(String.format(IDLE_EXPIRED_MESSAGE, idleTimeoutMinutes));
}
```

### 6.2.2 Dossier de l'utilisateur : photo et pièce d'identité

Tout utilisateur connecté, quel que soit son rôle, peut déposer une **photo de profil**,
affichée dans son espace sous forme d'avatar. Pour un prestataire, la photo est recopiée immédiatement sur
son profil public.

La **pièce d'identité** se dépose en deux faces, **recto et verso**. L'interface propose deux emplacements
avec envoi immédiat, ou une sélection groupée des deux images. Comme l'ordre des fichiers renvoyé par le
navigateur n'est pas fiable, l'utilisateur voit l'attribution recto/verso et peut l'**inverser** avant l'envoi.
Côté serveur, les deux fichiers sont validés avant toute écriture, puis stockés dans un dossier privé sous
un nom aléatoire (UUID) :

```java
// StorageService : seul un nom de fichier généré par le stockage (UUID + extension)
// peut être résolu ; aucun chemin arbitraire n'est accepté.
private Optional<Path> identityFile(String storedValue) {
    String filename = storedValue == null ? "" : storedValue.substring(storedValue.lastIndexOf('/') + 1);
    if (!STORED_FILENAME.matcher(filename).matches()) {
        return Optional.empty();
    }
    return Optional.of(privateUploadPath.resolve(IDENTITY_FOLDER).resolve(filename).normalize());
}
```

### 6.2.3 Recherche et profil public des prestataires

La recherche publique filtre les prestataires par zone, compétence et tarif mensuel maximal. Seuls
apparaissent les profils **validés** dont le compte est **actif et non archivé** (règle RG02). Le détail d'un
prestataire affiche sa note moyenne et ses avis, recalculés à chaque nouvel avis.

### 6.2.4 Réservations et cycle de vie

Un employeur réserve un prestataire validé ; la réservation est créée au statut *Demandée*. Sont notifiés les super
administrateurs, les administrateurs qui ont créé l'employeur ou le prestataire, et le prestataire lui-même. Le cycle de vie est garanti par une politique unique,
partagée par toutes les routes de modification :

```java
// BookingStatusPolicy : transitions autorisées du cycle de vie (règle RG03).
private static final Map<String, Set<String>> TRANSITIONS = Map.of(
        "REQUESTED", Set.of("ACCEPTED", "CANCELLED"),
        "ACCEPTED", Set.of("IN_PROGRESS", "CANCELLED"),
        "IN_PROGRESS", Set.of("DONE", "CANCELLED"),
        "DONE", Set.of(),
        "CANCELLED", Set.of()
);
private static final Set<String> EMPLOYER_CANCELLABLE = Set.of("REQUESTED", "ACCEPTED");
private static final Set<String> PROVIDER_TARGETS = Set.of("ACCEPTED", "IN_PROGRESS", "DONE");
```

La mise à jour en base est conditionnée au statut lu (`UPDATE … WHERE id = ? AND status = ?`) : si deux
personnes modifient la même réservation au même moment, la seconde reçoit une erreur 409 au lieu d'écraser
la première (verrouillage optimiste).

Dans l'interface d'administration, un menu d'actions « ⋮ » affiche tout le parcours restant d'une
réservation : l'étape suivante est cliquable et indique le nouveau statut, les suivantes sont grisées avec
leur condition (« Après acceptation »), et l'annulation, définitive, demande une confirmation.

### 6.2.5 Avis

Un employeur peut noter de 1 à 5, avec un commentaire facultatif, une réservation **terminée** dont il est
l'auteur, une seule fois (contrainte d'unicité sur `booking_id`). La note moyenne et le nombre d'avis du
prestataire sont alors recalculés.

### 6.2.6 Administration

L'administration repose sur deux rôles :

- **le super administrateur**, créé au premier démarrage à partir de la configuration, dispose de tous les droits et
  crée les comptes administrateurs ;
- **l'administrateur** crée des employeurs et des prestataires et ne gère que les comptes qu'il a créés, leurs
  profils et leurs réservations. Ses indicateurs ne portent que sur ce périmètre.

Chaque compte mémorise son créateur (`created_by`). Le contrôle du périmètre est fait par le serveur, avant toute
action :

```java
/** Un ADMIN ne gere que les comptes qu'il a crees ; le super administrateur gere tout. */
private void assertManagesUser(AuthenticatedUser actor, UUID userId) {
    if (Roles.isSuperAdmin(actor.role())) {
        return;
    }
    boolean createdByActor = userAccountRepository.findCreatedBy(userId)
            .map(creator -> creator.equals(actor.id()))
            .orElse(false);
    if (!createdByActor) {
        throw new ForbiddenException("Tu ne peux gerer que les comptes que tu as crees.");
    }
}
```

L'espace d'administration regroupe :

- **Un tableau de bord** : nombre d'utilisateurs, de profils en attente, de réservations totales et en attente,
  graphique et camembert des réservations, activités récentes. Une barre « Période d'analyse » filtre tous
  ces indicateurs par mois (par semaine dans le graphique), trimestre, semestre ou année ;
- **La gestion des comptes** : création unitaire ou import CSV, puis trois onglets (administrateurs, employeurs et
  prestataires, profils prestataires) pour valider, invalider, archiver, restaurer et consulter les dossiers ;
- **La gestion des réservations**, avec la création d'une réservation pour un employeur ;
- **L'historique des actions** et **les messages de contact**, réservés au super administrateur ;
- **Son propre profil**.

La validation d'un compte est refusée tant que le dossier est incomplet, avec la liste des champs manquants
(règles RG01 et RG07).

**Validation d'un administrateur.** Un administrateur nouvellement créé ne voit pas le tableau de bord : il doit
déposer sa pièce d'identité recto et verso et renseigner son adresse et sa localisation. Son écran interroge l'API
toutes les 5 secondes : dès que le super administrateur valide le compte, le tableau de bord s'affiche sans
recharger la page. Un administrateur invalidé perd ses droits immédiatement, même avec une session ouverte.

**Contenu modifiable du site.** Depuis le 21 décembre 2026 (demande de fusion n° 18), le super administrateur
modifie les textes des pages publiques sans intervention sur le code. Cinq sections sont prévues : page
d'accueil, page « À propos », page « Nos services », page « Contact », en-tête et pied de page. Dans le
tableau de bord, un sous-menu repliable donne une entrée par page et des onglets par bloc de la page. Chaque
section est enregistrée en JSON dans la table `site_content` ; une section non personnalisée affiche le texte
par défaut, et un bouton permet d'y revenir. Avant l'enregistrement, le serveur applique des règles
indépendantes, chacune dans sa propre classe (principe de responsabilité unique) :

- `SafeLinkRule` refuse les liens dangereux (`javascript:`, `data:`) et n'accepte que les liens internes,
  `http(s)`, `mailto:` et `tel:` ;
- `SizeLimitRule` limite une section à 100 000 caractères ;
- `StructureLimitsRule` limite la profondeur (6 niveaux), la taille des listes (30 éléments) et la longueur
  d'un texte (3 000 caractères).

Une nouvelle règle s'ajoute sans modifier le service (principe ouvert/fermé). Chaque modification est
inscrite dans l'historique des actions.

**Sexe de l'utilisateur.** Le formulaire d'inscription demande le sexe (`FEMME` ou `HOMME`), facultatif pour
les comptes créés par l'administration. Il sert à afficher un avatar adapté lorsqu'un prestataire n'a pas
encore de photo et apparaît dans le dossier consulté par l'administration.

**Réservation par l'administration.** Un administrateur peut réserver un prestataire pour un employeur de son
périmètre dont le compte est validé, en précisant la date, l'heure, la durée, l'adresse et des instructions. Il peut
valider la réservation dès sa création (statut *Acceptée*).

### 6.2.7 Historique des actions

Le service `AuditLogService` enregistre les connexions (réussies, échouées, comptes bloqués, déconnexions), les
créations, validations et archivages de comptes, les modifications de dossiers, les réservations et les avis. Un
échec d'enregistrement n'interrompt jamais l'action de l'utilisateur. Le super administrateur filtre l'historique
par jour, semaine, mois, trimestre, semestre ou année, par utilisateur, par rôle et par action.

### 6.2.8 Sessions et tentatives de connexion

**Inactivité.** Le serveur mémorise la dernière activité de chaque session et supprime celles qui sont restées sans
action pendant 30 minutes. Dans le navigateur, le module `use-idle-logout` surveille la souris, le clavier, le
défilement et le toucher, partage l'activité entre les onglets et ramène l'utilisateur à la page de connexion avec
une explication. Pendant la saisie d'un long formulaire, un signal est envoyé toutes les 5 minutes pour conserver la
session.

**Tentatives.** Chaque mot de passe incorrect indique le nombre d'essais restants. Au troisième, le compte est bloqué
30 minutes :

```java
int attempts = registerFailedAttempt(user.id());
if (attempts >= maxLoginAttempts) {
    Instant until = Instant.now().plus(lockoutMinutes, ChronoUnit.MINUTES);
    jdbcTemplate.update(
            "update app_user set failed_login_attempts = 0, locked_until = ? where id = ?",
            Timestamp.from(until), user.id());
    // ... enregistrement dans l'historique
    throw new TooManyAttemptsException(lockMessage(until)); // HTTP 429
}
```

### 6.2.9 Présentation des interfaces

Les captures suivantes ont été réalisées le 30 novembre 2026 sur une installation de démonstration. Les personnes,
les coordonnées, les photos et les pièces d'identité affichées sont fictives. Des captures complémentaires figurent
en annexe 1.

![Page d'accueil](figures/figure-11-accueil.png)

*Figure 11 : Page d'accueil*

![Formulaire d'inscription](figures/figure-12-inscription.png)

*Figure 12 : Formulaire d'inscription*

![Dossier prestataire (photo de profil et pièce d'identité)](figures/figure-13-dossier-prestataire.png)

*Figure 13 : Dossier prestataire (photo de profil et pièce d'identité)*

![Recherche de prestataires](figures/figure-14-recherche.png)

*Figure 14 : Recherche de prestataires*

![Tableau de bord administrateur avec filtre par période](figures/figure-15-tableau-de-bord.png)

*Figure 15 : Tableau de bord administrateur avec filtre par période*

![Gestion des réservations et menu d'actions](figures/figure-16-reservations.png)

*Figure 16 : Gestion des réservations et menu d'actions*

![Gestion des comptes par onglets](figures/figure-17-onglets-comptes.png)

*Figure 17 : Gestion des comptes par onglets*

![Compte administrateur en attente de validation](figures/figure-18-admin-en-attente.png)

*Figure 18 : Compte administrateur en attente de validation*

![Réservation créée par un administrateur](figures/figure-19-reservation-admin.png)

*Figure 19 : Réservation créée par un administrateur*

![Historique des actions](figures/figure-20-historique.png)

*Figure 20 : Historique des actions*

![Blocage du compte après trois mots de passe incorrects](figures/figure-21-connexion-bloquee.png)

*Figure 21 : Blocage du compte après trois mots de passe incorrects*

## 6.3 Organisation du code et interactions entre les composants

**Côté serveur**, une requête traverse les couches dans un ordre fixe : le contrôleur authentifie
l'utilisateur et valide le DTO reçu, le service applique les règles métier, puis l'infrastructure lit ou écrit
en base et sur le disque. Les DTO sont des `record` Java immuables, annotés avec les contraintes Jakarta
Validation (`@NotBlank`, `@Pattern`, `@Size`…).

**Côté client**, l'application est découpée par fonctionnalité (`features/auth`, `features/admin`,
`features/employer`, `features/providers`…). Les appels réseau sont centralisés dans `services/api.ts` : un
intercepteur Axios ajoute le jeton à chaque requête, signale les rafraîchissements automatiques et, en cas de réponse
401, ferme la session et ramène à la page de connexion. TanStack Query
met les données en cache et les rafraîchit après chaque modification. Les routes protégées vérifient le rôle
avant d'afficher un espace (`ProtectedRoute`). Une erreur d'affichage imprévue présente un message et un bouton de
rechargement au lieu d'une page blanche (`AppErrorBoundary`).

**En production**, le serveur Nginx qui sert l'application relaie `/api` et `/uploads` vers le backend : le
navigateur ne parle qu'à une seule origine, ce qui supprime les problèmes de CORS.

## 6.4 Gestion des erreurs et sécurité

**Gestion des erreurs.** Un gestionnaire global (`ApiExceptionHandler`) transforme les exceptions en réponses
JSON homogènes `{ status, message, fields }` : 400 pour une donnée invalide (avec le détail par champ), 401
pour une session absente ou expirée, 403 pour un rôle insuffisant, 409 pour un conflit (compte existant,
transition interdite, modification concurrente), 429 pour un compte bloqué après trop de tentatives. L'interface affiche ces messages dans les formulaires et
sous forme de notifications.

*Tableau 27 : Mesures de sécurité implémentées*

| Menace | Mesure |
|---|---|
| Vol de mots de passe | Hachage BCrypt ; politique de complexité |
| Accès non autorisé | Jeton de session vérifié à chaque requête ; rôle contrôlé dans chaque contrôleur (`requireUser`, `requireAdmin`, `requireSuperAdmin`) |
| Attaque par essais de mots de passe | Compte bloqué 30 minutes après 3 échecs consécutifs (429) |
| Session oubliée sur un poste | Fermeture après 30 minutes sans action ; déconnexion effective côté serveur |
| Accès d'un administrateur aux comptes d'un autre | Périmètre vérifié par le serveur à partir du créateur du compte |
| Action contestée ou abusive | Historique des actions, réservé au super administrateur |
| Élévation de privilèges | Rôle limité à `EMPLOYEUR` ou `PRESTATAIRE` à l'inscription ; rôle `ADMIN` attribué par le seul super administrateur ; compte super administrateur non modifiable |
| Exposition des pièces d'identité | Stockage privé, distinct du dossier public ; routes protégées ; en-têtes `Cache-Control: no-store` et `X-Content-Type-Options: nosniff` |
| Parcours de répertoires | Seuls des noms de fichiers générés (UUID) peuvent être résolus |
| Fichiers malveillants ou trop lourds | Types limités à JPG, PNG, WEBP ; taille limitée à 5 Mo ; validation avant écriture |
| Dépôt de fichiers anonyme | Authentification vérifiée **avant** toute écriture sur le disque |
| Données invalides | Validation côté serveur (email avec extension de domaine, téléphone sénégalais, tailles) et côté client |
| Manipulation des réservations | Cycle de vie imposé par le serveur ; verrouillage optimiste |
| Avis frauduleux | Avis réservé à l'employeur, sur une mission terminée, une seule fois |
| Injection SQL | Requêtes paramétrées exclusivement |
| Injection HTML dans les emails et les exports | Échappement des contenus saisis |
| Secrets dans le code | Configuration par variables d'environnement ; aucun mot de passe administrateur par défaut |
| Exécution des conteneurs | Utilisateurs non-root dans les images backend et web |

**Audit de sécurité.** Un audit complet du code a été mené pendant le projet. Il a été réalisé par l'assistant
de programmation (section 3.5), à la demande de l'étudiant, qui a relu chaque constat, décidé des corrections
et vérifié leurs tests avant de fusionner. Il a conduit à corriger quatre
failles critiques : dépôt de fichiers possible sans authentification, absence de règles de transition des
réservations, adresse de photo modifiable par le client (qui permettait de contourner le contrôle du dossier)
et mot de passe administrateur par défaut écrit dans le code. Ces corrections sont détaillées au chapitre 7.

## 6.5 Limites de la réalisation

Par honnêteté vis-à-vis du jury, les limites connues à la date du dépôt sont signalées ci-dessous. Elles
reprennent les constats de l'audit et ceux de la pré-lecture du 20 décembre 2026.

**Parcours de réservation.**

- Un employeur **non validé** peut encore réserver lui-même : le service de réservation vérifie le rôle et la
  validation du prestataire, mais pas celle de l'employeur. L'exigence d'un employeur validé n'est donc
  appliquée qu'aux réservations créées par l'administration (RG09).
- L'interface du prestataire ne propose pas encore de boutons pour accepter, démarrer ou terminer une
  mission : ces actions sont disponibles via l'API et depuis l'espace d'administration. Les droits du
  prestataire prévus par la règle RG04 sont donc appliqués par le serveur, mais pas encore accessibles
  depuis son interface. En outre, lorsqu'il change lui-même le statut d'une réservation par l'API, l'employeur
  n'est pas notifié : seuls les changements faits par l'administration notifient les deux parties (fiche D2).
- La réservation faite par l'employeur ne comporte pas encore de date, d'adresse ni de durée saisies (valeurs
  par défaut) ; seule la réservation créée par l'administration les demande.
- Les disponibilités des prestataires ne sont pas enregistrées.

**Comptes et mots de passe.**

- La longueur minimale du mot de passe est de **6 caractères** (inscription, création par l'administration,
  réinitialisation, import CSV). Les recommandations actuelles demandent au moins 8 caractères.
- Le modèle d'import CSV contient une **colonne de mot de passe** : le fichier circule donc avec des mots de
  passe en clair (annexe 5). Un envoi de lien d'activation par email serait préférable.
- Le message d'échec de connexion indique si un compte correspond à l'identifiant saisi, ce qui permet de
  deviner l'existence d'un compte ; le blocage porte sur le compte et non sur l'adresse IP.
- Les comptes créés par inscription libre ne sont rattachés à aucun administrateur : seul le super
  administrateur les gère.

**Données personnelles (section 2.5).**

- La date de naissance n'est pas enregistrée : l'âge minimal de 16 ans (RG12) est vérifié manuellement sur
  la pièce d'identité lors de la validation.
- Aucune durée de conservation n'est appliquée (RG14) : l'archivage d'un compte conserve ses fichiers, dont
  la pièce d'identité, et l'historique n'est ni purgé ni archivé automatiquement.
- L'utilisateur peut consulter et rectifier son dossier, mais ne peut pas demander lui-même la suppression
  de son compte (RG15 partielle).
- Les formalités auprès de la CDP (déclaration du traitement), la politique de confidentialité et le recueil
  du consentement ne sont pas réalisés.
- Sur l'hébergement actuel (Railway), aucune sauvegarde n'est encore planifiée ; la procédure chiffrée du
  chapitre 8, testée le 22 décembre 2026 sur une installation isolée, reste à automatiser.

**Autres.**

- L'application web n'a pas de tests automatisés propres, au-delà de l'analyse statique (chapitre 7).
- L'application mobile Expo n'en est qu'au stade de squelette.

Ces points constituent les premières perspectives d'évolution (conclusion générale).
