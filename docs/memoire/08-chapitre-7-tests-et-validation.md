# Chapitre 7 : Tests et validation du système

*(Phase 4 du cycle de développement : tests)*

Ce chapitre présente la stratégie de test, les tests réalisés, la validation des fonctionnalités et les
corrections apportées à la suite des anomalies détectées.

## 7.1 Stratégie de test

Les tests sont organisés en trois niveaux complémentaires :

1. **Tests unitaires** (JUnit 5, Mockito, AssertJ) : chaque règle métier est vérifiée de manière isolée, avec
   des dépendances simulées. Ils sont rapides et précis.
2. **Tests d'intégration** (Spring Boot Test, base H2 en mémoire) : le contexte complet de l'application
   démarre et les requêtes réelles sont exécutées sur une base isolée, sans toucher aux données de
   développement.
3. **Tests de fumée** (*smoke tests*, script Bash) : la pile complète (PostgreSQL, backend, Nginx) est démarrée
   avec Docker Compose et les parcours essentiels sont exécutés comme le ferait un navigateur.

Côté web, la qualité est contrôlée par l'analyse statique (ESLint), la compilation TypeScript en mode strict
et l'audit des dépendances (`npm audit`).

Ces trois niveaux sont exécutés **automatiquement sur chaque demande de fusion** par le pipeline
d'intégration continue ; la fusion est impossible tant qu'ils ne sont pas tous au vert.

*Figure 22 : Pipeline d'intégration continue*

```mermaid
flowchart LR
    PR["Demande de fusion<br/>vers main"] --> B["Backend<br/>./mvnw verify<br/>(tests JUnit + intégration)"]
    PR --> W["Web<br/>ESLint, build TypeScript,<br/>npm audit"]
    B --> D["Docker<br/>docker compose up --wait<br/>+ tests de fumée"]
    W --> D
    D --> OK{"CI OK"}
    OK -- "vert" --> M["Fusion autorisée"]
    OK -- "rouge" --> X["Fusion bloquée"]
```

## 7.2 Tests réalisés

### 7.2.1 Tests automatisés du backend

Les chiffres ci-dessous proviennent d'une exécution complète de la suite sur la branche principale, au
commit `f4bbc04` (version en ligne, après la demande de fusion n° 19), le **22 décembre 2026** entre 10 h 37
et 10 h 38 (UTC), avec mesure de la couverture par JaCoCo. Le rapport d'exécution est reproduit en annexe 8.

*Tableau 28 : Tests automatisés du backend*

| Classe de test | Nombre | Ce qui est vérifié |
|---|---|---|
| `BookingStatusPolicyTest` | 21 | Transitions autorisées et interdites pour chaque rôle ; statuts inconnus refusés |
| `AccountProfileControllerTest` | 9 | Photo de profil pour les trois rôles ; recto et verso ensemble ou séparément ; refus sans aucune face, avec un fichier invalide ou sans authentification, avant toute écriture |
| `BookingServiceTest` | 6 | Saut de statut refusé ; réservation annulée non réactivable ; mission terminée non annulable ; réservation d'un autre utilisateur introuvable |
| `ProviderServiceTest` | 6 | Profil prestataire réservé au rôle `PRESTATAIRE` ; photo publique issue de l'upload ; la recherche et le détail publics masquent la photo et exposent le sexe |
| `AccountProfileServiceTest` | 5 | La photo reste après l'enregistrement du dossier ; le sexe est mis à jour ou conservé ; remplacer le verso conserve le recto et supprime l'ancien fichier ; verso absent signalé |
| `AdminServiceTest` | 16 | Validation refusée sur dossier incomplet ; création des administrateurs réservée au super administrateur ; comptes protégés ; périmètre de chaque administrateur ; réservation pour un employeur |
| `SessionSecurityFlowTest` | 4 | Blocage après 3 échecs ; session fermée après 30 minutes ; rafraîchissement automatique sans effet sur la session ; déconnexion (scénarios HTTP) |
| `SuperAdminBootstrapTest` | 2 | Création du super administrateur initial et promotion d'un ancien compte |
| `SuperAdminFlowTest` | 1 | Parcours HTTP complet : création d'un administrateur, dossier, validation, périmètre, historique |
| `AdminBookingFlowTest` | 1 | Parcours HTTP : réservation créée et validée par un administrateur |
| `AdminScopeRepositoryTest` | 1 | Requêtes limitées aux comptes et réservations d'un administrateur (H2) |
| `ProviderControllerTest` | 2 | Dépôt de photo refusé sans authentification ou sans le bon rôle, avant toute écriture |
| `UserAccountSchemaInitializerTest` | 2 | Refus de créer un administrateur sans mot de passe |
| `UserAccountRepositoryTest` | 1 | Date d'inscription exposée (test d'intégration sur H2) |
| `BackendApplicationTests` | 1 | Démarrage complet du contexte applicatif |
| `EmailValidationTest` | 14 | Adresses incomplètes (par exemple `nom@gm`) refusées à l'inscription, à la création de compte et dans le formulaire de contact |
| `GenderValidationTest` | 6 | Valeurs `FEMME` et `HOMME` acceptées, autres valeurs refusées ; sexe obligatoire seulement à l'inscription |
| `SiteContentRulesTest` | 19 | Règles du contenu modifiable : structure, longueur des textes, nombre d'éléments, profondeur, taille totale, liens dangereux refusés et liens sûrs acceptés |
| `SiteContentServiceTest` | 5 | Enregistrement validé et historisé ; rien n'est enregistré si une règle refuse ; section inconnue refusée ; retour au texte par défaut |
| `SiteContentFlowTest` | 3 | Parcours HTTP : modification par le super administrateur et lecture publique ; refus pour les autres rôles ; liens dangereux et sections inconnues refusés |
| **Total** | **125** | **125 réussis, 0 échec, 0 erreur, 0 ignoré** |

*Tableau 29 : Couverture du code backend par les tests (JaCoCo, 22 décembre 2026)*

| Mesure | Couverture |
|---|---|
| Lignes | 71,6 % (1 213 sur 1 693) |
| Branches | 58,4 % (299 sur 512) |
| Instructions | 68,1 % |
| Méthodes | 70,5 % |
| Classes | 83,1 % |

Par package, la couverture des lignes va de 100 % (sécurité, énumérations) et 99 % (contenu du site) à 29 %
pour le stockage des fichiers, dont les cas d'erreur d'écriture sur disque ne sont pas simulés. Les couches
application (69 %), présentation (65 %) et persistance (74 %) se situent dans la moyenne. Ces mesures
montrent que les règles critiques sont couvertes, mais qu'une partie des branches d'erreur ne l'est pas.

**Application web.** L'interface React n'a pas de tests automatisés (unitaires ou de bout en bout). Sa
qualité repose sur la compilation TypeScript stricte, ESLint, `npm audit` et des vérifications manuelles ;
c'est une limite reconnue.

Exemple de test unitaire :

```java
@Test
void providerCannotJumpFromRequestedToDone() {
    when(bookingRepository.findStatusOwnedBy(BOOKING_ID, provider.id(), "PRESTATAIRE"))
            .thenReturn(Optional.of("REQUESTED"));

    assertThatThrownBy(() -> bookingService.updateStatus(provider, BOOKING_ID, "DONE"))
            .isInstanceOf(ConflictException.class);
    verify(bookingRepository, never()).updateStatus(any(), anyString(), anyString());
}
```

### 7.2.2 Tests de fumée sur la pile complète

*Tableau 30 : Vérifications des tests de fumée*

| Domaine | Vérifications | Résultat attendu |
|---|---|---|
| Disponibilité | Santé du backend (`/actuator/health`), sonde Nginx (`/healthz`) | 200 |
| Interface | Page d'accueil, route React profonde (`/providers`), présence de l'application | 200 |
| API publique | Recherche de prestataires | 200 |
| Contrôle d'accès | Dossier et administration sans jeton ; administration avec un jeton employeur | 401, 401, 403 |
| Parcours utilisateur | Inscription refusée avec un email sans extension (`nom@gm`) ; inscription (écriture en base), lecture du dossier avec le jeton, date d'inscription renvoyée | 400, 201, 200 |
| Photo de profil | Dépôt, puis lecture de l'image par son URL publique ; dépôt sans jeton | 200, 200, 401 |
| Pièce d'identité | Dépôt recto et verso ; la photo de profil n'est pas modifiée ; lecture privée de chaque face ; verso sans jeton ; envoi sans aucune face | 200, inchangée, 200, 401, 400 |
| Confidentialité | Le dossier des pièces d'identité n'est pas accessible publiquement | 404 |
| En-têtes | Présence de `X-Content-Type-Options: nosniff` | Présent |

## 7.3 Validation des fonctionnalités

Chaque besoin fonctionnel et chaque règle de gestion est rattaché au moyen qui le vérifie. L'état
« partiel » signale une vérification incomplète : test automatisé absent, ou règle appliquée sur un seul
parcours. Les démonstrations manuelles doivent être consignées dans les fiches datées de l'annexe 9.

*Tableau 31 : Validation par besoin et par règle de gestion*

| Réf. | Fonctionnalité ou règle | Moyen de vérification | État |
|---|---|---|---|
| BF01, BF02 | Inscription et connexion | Test de fumée (inscription 201, lecture du dossier avec le jeton) | Validé |
| BF03 | Réinitialisation du mot de passe | Démonstration manuelle (lien reçu par email), fiche D1 | À consigner |
| BF04 | Photo de profil | `AccountProfileControllerTest`, test de fumée (dépôt puis lecture de l'image) | Validé |
| BF05 | Pièce d'identité recto et verso | `AccountProfileControllerTest`, `AccountProfileServiceTest`, test de fumée | Validé |
| BF06 | Dossier (zone, compétences, tuteur) | `AccountProfileServiceTest`, `ProviderServiceTest` | Validé |
| BF07, BF08 | Recherche et profil public | Test de fumée (recherche publique 200), `ProviderServiceTest` | Validé |
| BF09, BF10 | Réservation et cycle de vie | `BookingStatusPolicyTest`, `BookingServiceTest` ; boutons du prestataire absents (section 6.5) | Partiel |
| BF11 | Avis | Contrainte d'unicité en base et contrôle du statut *Terminée* dans le service ; pas de test dédié | Partiel |
| BF12 | Notifications | Démonstration manuelle, fiche D2 | À consigner |
| BF13, BF14, BF18, BF19 | Création, validation et archivage des comptes, administrateurs compris | `AdminServiceTest`, `SuperAdminFlowTest` ; import CSV par démonstration, fiche D3 | Validé (CSV à consigner) |
| BF15 | Validation des profils prestataires | Démonstration manuelle, fiche D4 | À consigner |
| BF16 | Indicateurs par période | Démonstration manuelle, fiche D5 | À consigner |
| BF17 | Messages de contact | Démonstration manuelle (envoi et export), fiche D6 | À consigner |
| BF20 | Réservation par l'administration | `AdminServiceTest`, `AdminBookingFlowTest` | Validé |
| BF21 | Historique des actions | `SuperAdminFlowTest`, démonstration des filtres | Validé |
| BF22 | Déconnexion, inactivité et blocage (BNF11) | `SessionSecurityFlowTest`, démonstration du blocage (figure 21) | Validé |
| RG01 | Validation refusée sur dossier incomplet | `AdminServiceTest` | Validé |
| RG02 | Seuls les prestataires validés, actifs et non archivés sont visibles | Filtre appliqué par le service de recherche (`ProviderService`) ; **aucun test automatisé dédié** | Partiel |
| RG03, RG04 | Cycle de vie et droits par rôle | `BookingStatusPolicyTest` (21 cas), `BookingServiceTest` | Validé côté serveur |
| RG05 | Avis de l'employeur, sur mission terminée, une seule fois | Contrôles du service et contrainte d'unicité ; **aucun test automatisé dédié** | Partiel |
| RG06, RG07, RG08 | Comptes protégés, validation et périmètre des administrateurs | `AdminServiceTest`, `SuperAdminFlowTest`, `AdminScopeRepositoryTest` | Validé |
| RG09 | Réservation par l'administration | `AdminServiceTest`, `AdminBookingFlowTest` ; non appliquée à la réservation de l'employeur | Partiel |
| RG10, RG11 | Blocage après 3 échecs, inactivité de 30 minutes | `SessionSecurityFlowTest` | Validé |
| RG12 à RG15 | Âge minimum, tuteur, conservation, droits des personnes | Vérification manuelle ou non implémentées (section 2.5) | Non couvert |

Les tests manquants pour RG02 (recherche sur un jeu de données contenant des profils validés, en attente
et archivés) et RG05 (avis refusé sur une mission non terminée, déposé deux fois ou par un autre employeur)
sont les premiers à écrire.

## 7.4 Résultats obtenus et corrections apportées

Les tests, l'audit de sécurité et les essais de l'application ont révélé plusieurs anomalies, corrigées et
couvertes, pour la plupart, par un test qui empêche leur retour.

*Tableau 32 : Anomalies détectées et corrections apportées*

| Anomalie | Origine | Correction | Garde-fou |
|---|---|---|---|
| Dépôt de photo possible sans être connecté | Fichier écrit avant la vérification de l'utilisateur | Authentification et rôle vérifiés avant l'écriture | `ProviderControllerTest` |
| Un prestataire pouvait passer une réservation de *Demandée* à *Terminée* | Aucune règle de transition | Politique de cycle de vie et verrouillage optimiste | `BookingStatusPolicyTest`, `BookingServiceTest` |
| Contrôle du dossier contournable | L'adresse de la photo était fournie par le client | Photo modifiable uniquement par l'upload | `ProviderServiceTest` |
| Mot de passe administrateur par défaut | Valeur écrite dans le code et dans Docker Compose | Suppression ; démarrage refusé sans mot de passe | `UserAccountSchemaInitializerTest` |
| Plus aucune compilation après une fusion | Conflits mal résolus entre deux versions du backend | Restauration de la version testée ; protection de la branche `main` par le pipeline | Pipeline CI obligatoire |
| Le pipeline backend ne pouvait pas s'exécuter | Script `mvnw` non exécutable dans Git | Droits d'exécution corrigés ; fins de ligne LF imposées | Pipeline CI |
| Backend déclaré « en mauvaise santé » | La sonde de santé incluait le serveur SMTP | Sonde limitée à la base et au disque | Tests de fumée |
| 4 vulnérabilités élevées dans les dépendances web | Versions vulnérables | `npm audit fix` | `npm audit` dans le pipeline |
| Photo disparue après actualisation | Conteneur backend obsolète face au nouveau front | Reconstruction du conteneur | `AccountProfileServiceTest` |
| « La photo n'a pas pu être enregistrée » | Volumes créés par l'ancienne image (root) non accessibles en écriture par l'utilisateur non-root | Script de démarrage qui corrige les droits avant de lancer Java sans privilèges | Tests de fumée |
| La pièce d'identité remplaçait la photo de profil | Serveur de développement servant une version périmée d'un module | Redémarrage du serveur de développement | Test de fumée dédié |
| Barre de défilement horizontale sur la gestion des réservations | Largeur minimale fixe du tableau | Largeur adaptative, défilement limité aux petits écrans | Vérification visuelle |
| Texte et icônes superposés sur les cartes du tableau de bord | Cartes plus étroites depuis l'affichage sur une ligne | Mise en page resserrée | Captures automatisées dans Chrome à trois largeurs |
| Compte créé avec l'email `ffffffff@gm` | Le contrôle standard accepte une adresse sans extension | Règle commune stricte au serveur et au client | `EmailValidationTest`, test de fumée |
| Rôle administrateur absent du formulaire de création | Rôle conservé dans le navigateur, devenu périmé après la promotion du compte | Compte relu auprès de l'API au chargement (`/api/auth/me`) | Vérification manuelle |
| Erreur 504 sur l'API après un redéploiement sur Railway | Nginx résolvait l'adresse du backend une seule fois au démarrage et gardait une adresse périmée | Résolveur DNS déclaré dans Nginx, adresse résolue à chaque requête (demande de fusion n° 15, 17 décembre 2026) | Vérification sur le site en ligne |
| Page blanche signalée après une mise à jour de l'interface | Non reproduite ; aucune protection contre une erreur d'affichage | Écran d'erreur avec message et rechargement | `AppErrorBoundary` |

## Conclusion du chapitre

La combinaison de tests unitaires, de tests d'intégration et de tests de fumée, exécutés automatiquement
avant chaque fusion, a permis de détecter et de corriger des failles de sécurité et des régressions avant
qu'elles n'atteignent la branche principale. Au 22 décembre 2026, les 125 tests du backend passent et
couvrent 71,6 % des lignes ; les règles RG02 et RG05, l'application web et plusieurs démonstrations manuelles
restent à mieux couvrir. Le chapitre suivant décrit le déploiement de la solution.
