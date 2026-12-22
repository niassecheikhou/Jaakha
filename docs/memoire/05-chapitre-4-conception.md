# Chapitre 4 : Conception fonctionnelle et technique du système

*(Phase 2 du cycle de développement : conception)*

Ce chapitre modélise la solution avant sa réalisation. Il présente la modélisation UML, le modèle de
données, l'architecture du système et la justification des choix techniques.

> Les diagrammes sont rédigés en Mermaid ci-dessous et **déjà exportés en images** dans le dossier
> [`figures/`](figures/) ; le diagramme de cas d'utilisation est dessiné à la main en SVG
> (`figures/sources/`) pour respecter la notation UML de la généralisation.

La notation suit le langage UML tel que le présente Roques (2018) ; les choix d'architecture
s'appuient sur Fowler (2002) et Martin (2017).

## 4.1 Modélisation UML

### 4.1.1 Diagramme de contexte

Le diagramme de contexte présente le système comme une boîte noire et ses échanges avec les acteurs
externes.

*Figure 2 : Diagramme de contexte*

```mermaid
flowchart LR
    V([Visiteur]) -- "consulte, recherche,<br/>s'inscrit, contacte" --> S
    E([Employeur]) -- "dossier, réservations,<br/>avis" --> S
    P([Prestataire]) -- "dossier, compétences,<br/>missions" --> S
    A([Administrateur]) -- "comptes créés,<br/>validation, réservations" --> S
    SA([Super administrateur]) -- "administrateurs, historique,<br/>messages, indicateurs" --> S
    S[["Plateforme JAANKHA"]]
    S -- "notifications, statuts" --> E
    S -- "demandes reçues" --> P
    S -- "emails : bienvenue,<br/>réinitialisation, accusé" --> M[(Serveur SMTP)]
```

### 4.1.2 Diagramme de cas d'utilisation

Le diagramme distingue cinq acteurs. Les acteurs **Employeur**, **Prestataire** et **Administrateur**
spécialisent un acteur abstrait **Utilisateur connecté**, qui porte les cas communs (s'authentifier,
gérer son dossier, consulter ses notifications) ; le **Super administrateur** spécialise l'Administrateur
et en hérite donc tous les cas, en plus des siens (gestion des comptes administrateurs, historique des
actions, messages de contact). Ces liens sont des **généralisations UML** (flèche à triangle creux).
Le cas « Réserver un prestataire » **inclut** (« include ») l'authentification.

![Diagramme de cas d'utilisation](figures/figure-03-cas-utilisation.png)

*Figure 3 : Diagramme de cas d'utilisation*

### 4.1.3 Diagramme de classes

Le diagramme de classes représente les principales entités du domaine et leurs relations. Il reflète le
schéma réel : une partie du modèle est gérée par JPA (`AccountProfile`, `ProviderProfile`), l'autre par
requêtes SQL via JdbcTemplate (`AppUser`, `Booking`, `Review`, `Notification`, `AuditLog`…). L'attribut `createdBy`
d'`AppUser` désigne le compte d'administration qui l'a créé.

*Figure 4 : Diagramme de classes*

```mermaid
classDiagram
    direction LR
    class AppUser {
        +UUID id
        +String fullName
        +String email
        +String phone
        +Role role
        +boolean active
        +boolean archived
        +Instant createdAt
    }
    class Role {
        <<enumeration>>
        EMPLOYEUR
        PRESTATAIRE
        ADMIN
        SUPER_ADMIN
    }
    class AccountProfile {
        +String photoUrl
        -String identityFront
        -String identityBack
        +String zone
        +String address
        +BigDecimal monthlyRate
        +String skills
        +String guardianFullName
        +String guardianPhone
    }
    class ProviderProfile {
        +String fullName
        +String zone
        +BigDecimal monthlyRate
        +Set~String~ skills
        +ProviderStatus status
        +BigDecimal averageRating
        +int reviewCount
    }
    class ProviderStatus {
        <<enumeration>>
        PENDING
        APPROVED
        REJECTED
    }
    class Booking {
        +BookingStatus status
        +LocalDate serviceDate
        +LocalTime startTime
        +int durationHours
        +String address
    }
    class BookingStatus {
        <<enumeration>>
        REQUESTED
        ACCEPTED
        IN_PROGRESS
        DONE
        CANCELLED
    }
    class Review {
        +int rating
        +String comment
    }
    class Notification {
        +String title
        +String message
        +boolean read
    }
    class AuditLog {
        +String action
        +String targetLabel
        +Instant createdAt
    }
    AppUser --> Role
    AppUser "1" -- "0..1" AccountProfile : possède
    AppUser "1" -- "0..1" ProviderProfile : publie
    AppUser "0..1" -- "0..*" AppUser : crée
    ProviderProfile --> ProviderStatus
    AppUser "1" -- "0..*" Booking : réserve
    ProviderProfile "1" -- "0..*" Booking : reçoit
    Booking --> BookingStatus
    Booking "1" -- "0..1" Review : est notée par
    AppUser "1" -- "0..*" Notification : reçoit
    AppUser "0..1" -- "0..*" AuditLog : effectue
```

Par souci de lisibilité, les classes purement techniques (`SessionToken`, `PasswordResetToken`,
`ContactMessage`) ne figurent pas sur ce diagramme : elles sont décrites dans le modèle logique
(Tableau 18).

### 4.1.4 Diagrammes de séquence

**Inscription et connexion.** Le serveur ne délivre pas de jeton JWT : il génère un jeton de session opaque,
stocké en base avec une date d'expiration et l'heure de la dernière activité, que le client renvoie dans l'en-tête
`Authorization`. La connexion compte les échecs et bloque le compte ; chaque requête vérifie l'inactivité.

*Figure 5 : Diagramme de séquence — inscription et connexion*

```mermaid
sequenceDiagram
    actor U as Utilisateur
    participant W as Application web (React)
    participant C as AuthController
    participant S as AuthService
    participant DB as PostgreSQL
    participant M as Serveur SMTP

    U->>W: Remplit le formulaire d'inscription
    W->>W: Validation (email, téléphone +221, mot de passe)
    W->>C: POST /api/auth/register
    C->>C: Validation des contraintes du DTO (@Valid)
    C->>S: register(requête)
    S->>DB: INSERT app_user (mot de passe haché BCrypt, active = false)
    alt email ou téléphone déjà utilisé
        DB-->>S: violation d'unicité
        S-->>W: 409 « Un compte existe déjà »
    else succès
        S->>M: Email de bienvenue
        S->>DB: INSERT session_token (jeton aléatoire, expiration)
        S-->>W: 201 { token, user }
        W->>W: Mémorise la session, redirige vers l'espace du rôle
    end

    Note over U,DB: Connexion
    W->>C: POST /api/auth/login
    C->>S: login(identifiant, mot de passe)
    S->>DB: Compte bloqué (locked_until) ?
    alt compte bloqué ou 3e échec
        S->>DB: Au 3e échec : locked_until = maintenant + 30 min
        S-->>W: 429 « Ton compte est bloqué »
    else mot de passe incorrect
        S->>DB: failed_login_attempts + 1
        S-->>W: 401 « Il te reste N tentatives »
    else succès
        S->>DB: Compteur remis à zéro, INSERT session_token
        S-->>W: 200 { token, user }
    end

    Note over U,DB: Requêtes suivantes
    W->>C: GET /api/... avec « Authorization: Bearer <jeton> »
    C->>DB: Jeton valide, non expiré, compte non archivé ?
    DB-->>C: Utilisateur, rôle, dernière activité
    alt plus de 30 min sans action
        C->>DB: DELETE session_token
        C-->>W: 401, retour à la page de connexion
    else session active
        C->>DB: Mise à jour de last_activity_at (sauf rafraîchissement automatique)
    end
```

**Dépôt de la pièce d'identité.** Les deux faces peuvent être envoyées ensemble ou séparément. Les deux
fichiers sont validés avant toute écriture, et l'ancien fichier remplacé n'est supprimé qu'après la
validation de la transaction.

*Figure 6 : Diagramme de séquence — dépôt de la pièce d'identité (recto et verso)*

```mermaid
sequenceDiagram
    actor U as Employeur ou prestataire
    participant W as Application web
    participant C as AccountProfileController
    participant St as StorageService
    participant S as AccountProfileService
    participant DB as PostgreSQL
    participant FS as Stockage privé

    U->>W: Sélectionne recto et verso
    W->>W: Aperçu, possibilité d'inverser les faces
    W->>C: POST /api/account/me/identity-photos (front, back)
    C->>C: requireUser (jeton de session)
    C->>St: validateImage(front) puis validateImage(back)
    alt format ou taille refusés
        St-->>W: 400, aucun fichier écrit
    else fichiers valides
        C->>St: storeIdentityPhoto(front), storeIdentityPhoto(back)
        St->>FS: Écrit sous un nom UUID (dossier privé)
        C->>S: updateIdentityPhotos(propriétaire, fichiers)
        S->>DB: UPDATE account_profile (recto, verso)
        S-->>FS: Après validation de la transaction : suppression des anciens fichiers
        C-->>W: 200 { URL protégée du recto, URL protégée du verso }
    end
```

**Réservation et changement de statut.**

*Figure 7 : Diagramme de séquence — réservation et changement de statut*

```mermaid
sequenceDiagram
    actor E as Employeur
    actor A as Administrateur
    participant B as BookingController / AdminController
    participant P as BookingStatusPolicy
    participant R as BookingRepository
    participant N as NotificationService

    E->>B: POST /api/bookings { providerId }
    B->>B: Rôle EMPLOYEUR ? Prestataire validé et actif ?
    B->>R: INSERT booking (status = REQUESTED)
    B->>N: Notifie les administrateurs et le prestataire

    A->>B: PATCH /api/admin/bookings/{id}/status { ACCEPTED }
    B->>R: Lecture du statut courant
    B->>P: assertTransition(ADMIN, REQUESTED, ACCEPTED)
    alt transition interdite (ex. REQUESTED → DONE)
        P-->>A: 409 « Transition impossible »
    else transition autorisée
        B->>R: UPDATE ... WHERE id = ? AND status = statut lu
        alt statut modifié entre-temps
            R-->>A: 409 « La réservation a été modifiée entre-temps »
        else
            B->>N: Notifie l'employeur et le prestataire
            B-->>A: 200 réservation mise à jour
        end
    end
```

### 4.1.5 Diagramme d'états d'une réservation

*Figure 8 : Diagramme d'états d'une réservation*

```mermaid
stateDiagram-v2
    [*] --> REQUESTED : l'employeur réserve
    REQUESTED --> ACCEPTED : prestataire ou administrateur
    REQUESTED --> CANCELLED : employeur ou administrateur
    ACCEPTED --> IN_PROGRESS : prestataire ou administrateur
    ACCEPTED --> CANCELLED : employeur ou administrateur
    IN_PROGRESS --> DONE : prestataire ou administrateur
    IN_PROGRESS --> CANCELLED : administrateur
    DONE --> [*] : l'employeur peut noter la mission
    CANCELLED --> [*]
```

## 4.2 Modélisation de la base de données

### 4.2.1 Modèle conceptuel de données (MCD)

Le MCD suit le formalisme Merise : il décrit les **entités** du métier, leurs **propriétés** (sans type
ni clé technique) et les **associations** qui les relient, avec leurs **cardinalités** minimale et
maximale. Il reste indépendant de la base retenue : les tables techniques (jetons de session, jetons
de réinitialisation, messages de contact) n'y apparaissent pas, car elles ne portent pas d'information
métier ; elles sont introduites au niveau logique (Tableau 18).

*Figure 9 : Modèle conceptuel de données*

```mermaid
%%{init: {'themeVariables': {'fontSize': '24px'}}}%%
flowchart LR
    U["<b>UTILISATEUR</b><hr/><u>identifiant</u><br/>nom complet<br/>email<br/>téléphone<br/>rôle<br/>actif, archivé<br/>date d'inscription"]
    DO["<b>DOSSIER</b><hr/><u>identifiant</u><br/>photo<br/>pièce d'identité recto<br/>pièce d'identité verso<br/>zone, adresse<br/>présentation<br/>tuteur (nom, téléphone)"]
    PP["<b>PROFIL PRESTATAIRE</b><hr/><u>identifiant</u><br/>tarif mensuel<br/>années d'expérience<br/>statut de validation<br/>note moyenne"]
    C["<b>COMPÉTENCE</b><hr/><u>libellé</u>"]
    R["<b>RÉSERVATION</b><hr/><u>identifiant</u><br/>statut<br/>date, heure, durée<br/>adresse<br/>instructions"]
    AV["<b>AVIS</b><hr/><u>identifiant</u><br/>note (1 à 5)<br/>commentaire<br/>date"]
    N["<b>NOTIFICATION</b><hr/><u>identifiant</u><br/>titre, message<br/>lue<br/>date"]
    H["<b>ACTION HISTORISÉE</b><hr/><u>identifiant</u><br/>action, cible<br/>détails<br/>date"]
    a1(["POSSÉDER"])
    a2(["PUBLIER"])
    a3(["DÉCLARER"])
    a4(["RÉSERVER"])
    a5(["RECEVOIR"])
    a6(["ÉVALUER"])
    a7(["NOTIFIER"])
    a8(["CONCERNER"])
    a9(["EFFECTUER"])
    a10(["CRÉER"])
    U -- "0,1" --- a1 -- "1,1" --- DO
    U -- "0,1" --- a2 -- "1,1" --- PP
    PP -- "1,n" --- a3 -- "0,n" --- C
    U -- "0,n" --- a4 -- "1,1" --- R
    PP -- "0,n" --- a5 -- "1,1" --- R
    R -- "0,1" --- a6 -- "1,1" --- AV
    U -- "0,n" --- a7 -- "1,1" --- N
    R -- "0,n" --- a8 -- "0,1" --- N
    U -- "0,n" --- a9 -- "0,1" --- H
    U -- "0,n créateur" --- a10 -- "0,1 créé" --- U
    classDef entity fill:#eef3f9,stroke:#1F3864,text-align:left
    classDef assoc fill:#ffffff,stroke:#1F3864
    class U,DO,PP,C,R,AV,N,H entity
    class a1,a2,a3,a4,a5,a6,a7,a8,a9,a10 assoc
```

Lecture des principales cardinalités : un utilisateur possède **au plus un** dossier (0,1) et chaque
dossier appartient à **un seul** utilisateur (1,1) ; un employeur effectue **zéro ou plusieurs**
réservations (0,n), chacune liée à un seul employeur et à un seul profil prestataire (1,1) ; une
réservation est évaluée par **au plus un** avis (0,1). L'association réflexive CRÉER rattache un compte
au compte d'administration qui l'a créé.

### 4.2.2 Modèle logique de données (MLD)

Le MLD se déduit du MCD : chaque entité devient une table, chaque association « un à plusieurs » est
traduite par une clé étrangère du côté « plusieurs », et la liste des compétences d'un prestataire devient
une table dédiée (`provider_skill`).

*Tableau 18 : Dictionnaire du modèle logique de données*

| Table | Colonnes principales | Remarques |
|---|---|---|
| `app_user` | **id**, full_name, email (unique), phone (unique), password_hash, role, gender, email_verified, active, archived, *created_by*, failed_login_attempts, locked_until, created_at, updated_at | Comptes des quatre rôles ; `created_by` désigne l'administrateur qui a créé le compte (vide pour une inscription libre) |
| `session_token` | **id**, token (unique), *user_id*, expires_at, last_activity_at, created_at | Sessions ; durée de vie maximale de 720 heures par défaut, fermeture après 30 minutes sans action |
| `password_reset_token` | **id**, *user_id*, token_hash (unique), expires_at, used_at, created_at | Le jeton est stocké haché (SHA-256), durée de vie de 30 minutes, usage unique |
| `account_profile` | **id**, owner_key (unique, = identifiant de l'utilisateur), photo_url, identity_photo_url (recto), identity_photo_back_url (verso), bio, zone, address, monthly_rate, experience_years, skills, guardian_full_name, guardian_phone, created_at, updated_at | Dossier de l'utilisateur, géré par JPA |
| `provider_profile` | **id**, owner_key (unique), *user_id* (unique), full_name, photo_url, bio, zone, hourly_rate, experience_years, status, average_rating, review_count, created_at, updated_at | Profil public du prestataire ; `hourly_rate` contient le tarif **mensuel** |
| `provider_skill` | *provider_id*, skill | Compétences d'un prestataire |
| `booking` | **id**, status, service_date, start_time, duration_hours, address, instructions, *employer_id*, *provider_id*, created_at, updated_at | Réservations |
| `review` | **id**, *booking_id* (unique), rating, comment, *employer_id*, *provider_id*, created_at | Un seul avis par réservation |
| `notification` | **id**, type, title, message, *booking_id*, *recipient_id*, read, created_at | Notifications internes |
| `contact_message` | **id**, name, email, phone, company, message, created_at | Messages du formulaire de contact |
| `site_content` | **section_key**, content (JSON), updated_at, *updated_by* | Textes modifiables des pages publiques, une ligne par section ; écrits par le super administrateur |
| `audit_log` | **id**, *actor_id*, actor_name, actor_role, action, target_type, target_id, target_label, details, created_at | Historique des actions ; le nom et le rôle de l'auteur sont copiés au moment de l'action |

Légende : **gras** = clé primaire (UUID), *italique* = clé étrangère logique.

> Les clés étrangères sont aujourd'hui logiques : elles ne sont pas déclarées comme contraintes en base.
> L'intégrité est assurée par l'application ; l'ajout de contraintes `FOREIGN KEY` fait partie des
> perspectives (conclusion générale).

## 4.3 Architecture du système

### 4.3.1 Architecture client-serveur en couches

La solution suit une architecture **client-serveur** : une application monopage (SPA) React s'exécute dans
le navigateur et dialogue en JSON avec une API REST Spring Boot, elle-même connectée à PostgreSQL. Le
serveur est organisé en **quatre couches**, inspirées de l'architecture hexagonale et des principes de séparation des responsabilités décrits par
Martin (2017), ainsi que des patrons de couches de Fowler (2002) :

- **Présentation** (`presentation`) : contrôleurs REST, gestion centralisée des erreurs, contrôle d'accès ;
- **Application** (`application`) : services métier et objets de transfert de données (DTO) ;
- **Domaine** (`domain`) : entités, énumérations et interfaces de dépôt ;
- **Infrastructure** (`infrastructure`) : persistance (JdbcTemplate), sécurité, stockage des fichiers.

*Figure 10 : Architecture logicielle en couches*

```mermaid
flowchart TB
    subgraph Client["Navigateur"]
        SPA["Application web React + TypeScript<br/>(React Router, TanStack Query, Axios)"]
    end
    subgraph Serveur["API Spring Boot (Java 21)"]
        direction TB
        PRES["Présentation<br/>AuthController, AccountProfileController, ProviderController,<br/>BookingController, ReviewController, NotificationController,<br/>AdminController, ContactController, ApiExceptionHandler"]
        APP["Application<br/>AuthService, CurrentUserService, AccountProfileService, ProviderService,<br/>BookingService, BookingStatusPolicy, ReviewService, NotificationService,<br/>AdminService, AuditLogService, MailService, Roles, DTO"]
        DOM["Domaine<br/>AccountProfile, ProviderProfile, ProviderStatus, IdentityDocumentSide,<br/>dépôts JPA"]
        INFRA["Infrastructure<br/>UserAccountRepository, BookingRepository, ReviewRepository,<br/>AuditLogRepository… SecurityConfig, StorageService"]
        PRES --> APP --> DOM
        APP --> INFRA
    end
    DB[(PostgreSQL 17)]
    PUB[/"Fichiers publics<br/>(photos de profil)"/]
    PRIV[/"Fichiers privés<br/>(pièces d'identité)"/]
    SMTP[(Serveur SMTP)]

    SPA -- "HTTPS / JSON<br/>Authorization: Bearer" --> PRES
    INFRA --> DB
    INFRA --> PUB
    INFRA --> PRIV
    APP --> SMTP
```

### 4.3.2 Contrat d'interface : l'API REST

*Tableau 19 : Points d'accès de l'API REST*

| Méthode et chemin | Rôle requis | Description |
|---|---|---|
| `POST /api/auth/register` | Public | Inscription (employeur ou prestataire) |
| `POST /api/auth/login` | Public | Connexion par email ou téléphone (429 si le compte est bloqué) |
| `GET /api/auth/me` | Connecté | Compte de la session (rôle et validation à jour) |
| `POST /api/auth/logout` | Public (jeton) | Déconnexion : suppression de la session |
| `POST /api/auth/forgot-password` | Public | Demande de lien de réinitialisation |
| `POST /api/auth/reset-password` | Public (jeton) | Choix d'un nouveau mot de passe |
| `GET`, `PUT /api/account/me` | Connecté | Lecture et mise à jour du dossier |
| `POST /api/account/me/photo` | Connecté | Dépôt de la photo de profil |
| `POST /api/account/me/identity-photos` | Connecté | Dépôt du recto et/ou du verso de la pièce d'identité |
| `GET /api/account/me/identity-photo[/back]` | Titulaire | Lecture privée du recto ou du verso |
| `GET /api/providers` | Public | Recherche (zone, compétence, tarif maximal) |
| `GET /api/providers/{id}`, `/{id}/reviews` | Public | Détail d'un prestataire validé et ses avis |
| `GET`, `PUT /api/providers/me` | Prestataire | Profil public du prestataire |
| `POST /api/bookings` | Employeur | Création d'une réservation |
| `GET /api/bookings/me` | Employeur, prestataire | Mes réservations |
| `PATCH /api/bookings/{id}/status` | Employeur, prestataire | Changement de statut selon le cycle de vie |
| `POST /api/reviews` | Employeur | Avis sur une réservation terminée |
| `GET /api/notifications`, `PATCH /{id}/read` | Connecté | Notifications |
| `POST /api/contact/messages` | Public | Message de contact |
| `GET`, `POST /api/admin/users` | Administration | Liste des comptes du périmètre et création (rôle `ADMIN` : super administrateur) |
| `PATCH /api/admin/users/{id}/active`, `/archive` | Administration | Validation et archivage d'un compte |
| `GET /api/admin/users/{id}/identity-photo[/back]` | Administration | Lecture de la pièce d'identité d'un utilisateur du périmètre |
| `GET /api/admin/providers`, `PATCH /{id}/status` | Administration | Validation des profils prestataires |
| `GET`, `POST /api/admin/bookings`, `PATCH /{id}/status` | Administration | Pilotage des réservations du périmètre, création pour un employeur |
| `GET /api/admin/audit-logs` | Super administrateur | Historique des actions, avec filtres |
| `GET /api/admin/contact-messages[/export]` | Super administrateur | Messages de contact et export CSV ou Excel |
| `GET /api/site-content` | Public | Textes des pages publiques (valeurs par défaut si la section n'est pas personnalisée) |
| `PUT`, `DELETE /api/admin/site-content/{section}` | Super administrateur | Modification d'une section, ou retour au texte par défaut |

## 4.4 Justification des choix techniques et technologiques

*Tableau 20 : Choix technologiques et justifications*

| Domaine | Choix | Justification |
|---|---|---|
| Langage serveur | Java 21 (LTS) | Typage fort, version à support long, écosystème mature |
| Framework serveur | Spring Boot 4.1 | Standard industriel pour les API REST ; validation (Jakarta Validation), sécurité, accès aux données et tests intégrés |
| Accès aux données | JdbcTemplate et Spring Data JPA | SQL explicite et maîtrisé pour les requêtes métier ; JPA pour les profils |
| Base de données | PostgreSQL 17 (H2 en développement et en test) | SGBD relationnel libre et robuste ; H2 en mémoire rend les tests rapides et isolés |
| Sécurité | Jeton de session opaque, BCrypt | Révocation simple (suppression du jeton en base), mots de passe jamais stockés en clair |
| Langage client | TypeScript (mode strict) | Détection des erreurs dès la compilation |
| Framework client | React 19 et Vite 8 | Composants réutilisables, compilation et rechargement rapides |
| Navigation et données | React Router 7, TanStack Query 5, Axios | Routage côté client, mise en cache et rafraîchissement automatique des données |
| Conteneurisation | Docker et Docker Compose | Environnement identique en développement, en CI et en production |
| Serveur web | Nginx (non-root) | Sert l'application compilée et relaie l'API sur la même origine, sans CORS |
| Intégration continue | GitHub Actions | Intégré au dépôt, gratuit pour un dépôt public ou un usage modéré |
| Application mobile | Expo (React Native) | Partage du langage TypeScript avec le web ; **au stade de squelette** dans ce projet |

**Pourquoi un jeton de session plutôt qu'un JWT ?** Un JWT est autonome et ne peut pas être révoqué avant
son expiration sans mécanisme supplémentaire. Le jeton opaque stocké en base permet, au contraire, de
fermer toutes les sessions d'un utilisateur instantanément : c'est ce que fait la réinitialisation du mot de
passe, qui supprime toutes les sessions du compte. Il permet aussi de fermer une session inactive et de rendre la
déconnexion effective côté serveur. Pour une plateforme où un compte peut devoir être
suspendu rapidement, ce choix privilégie le contrôle.

**Pourquoi stocker les pièces d'identité séparément ?** Les photos de profil sont publiques et servies
directement. Les pièces d'identité sont des données sensibles : elles sont stockées dans un dossier distinct,
jamais exposé par le serveur web, et ne sont lisibles qu'à travers des routes qui vérifient l'identité du
demandeur.

**Pourquoi un rafraîchissement périodique plutôt que des WebSockets ?** Quand le super administrateur valide un
compte administrateur, le tableau de bord de ce dernier s'affiche sans recharger la page. L'interface interroge
l'API à intervalle court (5 à 30 secondes selon l'écran) avec TanStack Query. Cette solution n'ajoute aucun composant
serveur et suffit à ces volumes ; ces requêtes automatiques portent l'en-tête `X-Background-Refresh` en l'absence
d'action récente, pour ne pas prolonger la session.

Les choix ci-dessus s'appuient sur la documentation officielle de chaque outil (Spring Boot, Spring
Security, React, TanStack Query, PostgreSQL, Docker, Nginx…), dont la liste figure dans la webographie, et
sur les recommandations de l'OWASP Top 10 pour les mesures de sécurité.

## Conclusion du chapitre

La conception a défini les acteurs et leurs cas d'utilisation, les entités et leurs relations, les
interactions clés et le cycle de vie des réservations, ainsi qu'une architecture en couches qui sépare
clairement les responsabilités. Le chapitre suivant estime le coût de la réalisation de cette solution.
