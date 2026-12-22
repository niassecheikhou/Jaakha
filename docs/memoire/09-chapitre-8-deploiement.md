# Chapitre 8 : Déploiement de la solution

*(Phase 5 du cycle de développement : déploiement)*

Ce chapitre présente la préparation de l'environnement d'exécution, l'installation de la base de données et
des dépendances, la mise en service de la plateforme et les procédures de sauvegarde.

> **État de la mise en service au 22 décembre 2026.** L'achat du serveur privé virtuel (VPS) prévu chez LWS
> n'a pas pu être réalisé avant le dépôt du mémoire. Pour que la plateforme soit tout de même accessible, elle
> est **hébergée sur Railway**, à l'adresse **https://jaakha.up.railway.app**, depuis le 17 décembre 2026.
> Le VPS reste l'hébergement cible ; sa procédure d'installation est décrite en section 8.3.3.

## 8.1 Préparation et configuration de l'environnement d'exécution

La solution est entièrement **conteneurisée** : chaque composant s'exécute dans un conteneur Docker. En local
et sur un VPS, Docker Compose orchestre l'ensemble ; sur Railway, chaque image devient un service distinct.
Aucune installation de Java, de Node.js ou de PostgreSQL n'est nécessaire sur la machine hôte.

*Figure 23 : Architecture de déploiement sur Railway*

```mermaid
flowchart LR
    U([Navigateur]) -- "HTTPS<br/>jaakha.up.railway.app" --> EDGE["Proxy Railway<br/>certificat TLS géré"]
    subgraph RW["Projet Railway (réseau privé)"]
        WEB["Service web<br/>Nginx non-root<br/>application React compilée"]
        API["Service backend<br/>Spring Boot, Java 21<br/>sans domaine public"]
        PG[("Service PostgreSQL")]
        VOL[/"Volume /app/storage<br/>photos publiques +<br/>pièces d'identité (privé)"/]
        WEB -- "/api, /uploads<br/>(réseau privé)" --> API
        API --> PG
        API --- VOL
    end
    EDGE --> WEB
    API -- "SMTP" --> MAIL[(Serveur de messagerie)]
    GH["GitHub : fusion sur main"] -- "CI verte<br/>(Wait for CI)" --> RW
    GH -- "workflow Deploy" --> GHCR[("Images Docker<br/>sur GHCR")]
```

Seul le service web possède une adresse publique. Le backend et la base ne sont joignables que par le
réseau privé du projet Railway : le navigateur ne parle qu'à Nginx, qui relaie `/api` et `/uploads` vers le
backend. Railway fournit le certificat TLS et le sous-domaine `up.railway.app`.

Trois images sont utilisées :

- **Backend** (`backend/Dockerfile`) : construction en deux étapes. Une image Maven compile l'application (les
  dépendances sont mises en cache dans une couche distincte), puis une image d'exécution Java 21 minimale
  l'exécute sous un utilisateur dédié non privilégié. Un script de démarrage corrige les droits des volumes
  avant de lancer Java sans les droits root. Une sonde de santé interroge `/actuator/health`.
- **Web** (`web/Dockerfile`) : construction de l'application React avec Node.js, puis service des fichiers par
  une image Nginx non privilégiée. Nginx relaie `/api` et `/uploads` vers le backend, ajoute des en-têtes de
  sécurité et renvoie `index.html` pour toute route de l'application monopage.
- **Base de données** : image officielle `postgres:17-alpine`, avec une sonde de santé `pg_isready`.

Avec Docker Compose, le démarrage est ordonné : le backend attend que la base soit saine, et le web attend que
le backend le soit. Sur Railway, chaque service déclare sa sonde de santé dans un fichier `railway.json`
(`/actuator/health` pour le backend, `/healthz` pour le web) : une nouvelle version n'est mise en service que
si sa sonde répond.

La configuration passe exclusivement par des **variables d'environnement**, décrites dans le fichier
`.env.example` ; le fichier `.env` réel, qui contient les secrets, est exclu de Git.

*Tableau 33 : Variables d'environnement de la solution*

| Variable | Rôle |
|---|---|
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | Base de données |
| `DATABASE_URL`, `DATABASE_USERNAME`, `DATABASE_PASSWORD` | Connexion du backend à la base |
| `BACKEND_PORT`, `WEB_PORT` | Ports exposés (8080 et 8081 par défaut) |
| `CORS_ALLOWED_ORIGIN_PATTERNS` | Origines autorisées à appeler l'API directement |
| `AUTH_TOKEN_TTL_HOURS`, `RESET_TOKEN_TTL_MINUTES` | Durée de vie maximale des sessions (720 h) et des liens de réinitialisation (30 min) |
| `AUTH_IDLE_TIMEOUT_MINUTES` | Fermeture d'une session sans action (30 min) |
| `AUTH_MAX_LOGIN_ATTEMPTS`, `AUTH_LOCKOUT_MINUTES` | Nombre d'échecs de connexion autorisés (3) et durée du blocage (30 min) |
| `APP_FRONTEND_URL` | Adresse du site, utilisée dans les liens envoyés par email |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD`, `SMTP_AUTH`, `SMTP_STARTTLS`, `MAIL_FROM` | Envoi des emails |
| `ADMIN_EMAIL`, `ADMIN_PHONE`, `ADMIN_PASSWORD` | Compte super administrateur initial (aucun mot de passe par défaut) |
| `UPLOAD_DIR`, `PRIVATE_UPLOAD_DIR` | Dossiers des fichiers publics et privés |
| `WEB_API_BASE_URL` | Adresse de l'API compilée dans le frontend (`/api` par défaut) |
| `BACKEND_URL`, `NGINX_LOCAL_RESOLVERS` | Adresse interne du backend relayée par Nginx, et résolveur DNS utilisé pour la retrouver après un redéploiement |
| `PORT`, `SERVER_PORT` | Port d'écoute imposé par la plateforme d'hébergement (Railway) |

Sur Railway, les variables sont saisies dans l'onglet *Variables* de chaque service ; celles de la base sont
référencées depuis le service PostgreSQL (`${{Postgres.PGHOST}}`, etc.) et les fichiers sont rangés dans le
volume monté sur `/app/storage` (`UPLOAD_DIR=/app/storage/uploads`,
`PRIVATE_UPLOAD_DIR=/app/storage/private-uploads`). Aucun secret n'est écrit dans le dépôt.

## 8.2 Installation des dépendances et de la base de données

Les dépendances sont installées **pendant la construction des images** : Maven télécharge les bibliothèques
Java et `npm ci` installe les paquets JavaScript à partir du fichier de verrouillage `package-lock.json`, ce
qui garantit des versions identiques sur toutes les machines.

La base de données est initialisée automatiquement au premier démarrage du backend :

- les tables gérées par JPA (`account_profile`, `provider_profile`, `provider_skill`) sont créées ou mises à
  jour par Hibernate (`ddl-auto=update`) ;
- les autres tables (`app_user`, `session_token`, `booking`, `review`, `notification`, `audit_log`…) sont créées par le
  composant `UserAccountSchemaInitializer`, de façon idempotente (`create table if not exists`) ;
- le compte super administrateur initial est créé à partir des variables `ADMIN_*` s'il n'existe pas encore. Sur une
  installation antérieure, l'ancien compte initial est promu s'il n'existe aucun super administrateur.

Les étapes d'installation sur une machine équipée de Docker sont donc :

```bash
git clone <url-du-depot> jaankha && cd jaankha
cp .env.example .env          # puis renseigner les mots de passe et le serveur SMTP
docker compose up --build -d --wait
bash .github/scripts/smoke-test.sh http://localhost:8081 http://localhost:8080
```

Relevé de la commande `docker ps` sur l'installation locale, le 30 novembre 2026 (les trois conteneurs sont à l'état
*healthy*) :

```text
NAMES              IMAGE                STATUS
jaankha-web        jaakha-web           Up 2 hours (healthy)
jaankha-backend    jaakha-backend       Up 2 hours (healthy)
jaankha-postgres   postgres:17-alpine   Up 2 hours (healthy)
```

## 8.3 Mise en service de l'application

### 8.3.1 Chaîne de livraison

La livraison repose sur deux mécanismes complémentaires, déclenchés par chaque fusion sur `main` :

1. **Railway** est relié au dépôt GitHub. Avec l'option *Wait for CI*, il attend que les vérifications de
   l'intégration continue soient vertes sur le commit fusionné, puis **reconstruit les images à partir des
   sources** (fichiers `Dockerfile` et `railway.json` de chaque service) et remplace les conteneurs une fois
   leur sonde de santé au vert. C'est ce mécanisme qui met à jour le site en ligne.
2. Le workflow GitHub Actions **`deploy.yml`** relance le pipeline d'intégration continue complet, puis
   construit et publie les images du backend et du web sur le registre de GitHub
   (`ghcr.io/<propriétaire>/jaakha-backend` et `ghcr.io/<propriétaire>/jaakha-web`), étiquetées avec
   l'identifiant du commit. Ces images sont des **artefacts versionnés** : elles serviront au VPS et
   permettent de revenir à une version précise. Sa dernière étape appelle un *deploy hook* s'il est
   configuré ; Railway n'en ayant pas besoin, elle se termine aujourd'hui par un simple avertissement.

### 8.3.2 Plateforme en ligne sur Railway

La configuration Railway a été mise en place le 17 décembre 2026 (demandes de fusion n° 14 et n° 15). Le
projet compte trois services : PostgreSQL, le backend (sans domaine public, avec un volume persistant monté
sur `/app/storage`) et le web (domaine public `jaakha.up.railway.app`). La procédure détaillée est décrite
dans le fichier `docs/deploiement-railway.md` du dépôt.

**Version servie.** Au 22 décembre 2026, le site sert la version du commit `f4bbc04` de la branche `main`,
issu de la fusion de la demande n° 19 le 22 décembre 2026 à 9 h 57 (UTC).

*Tableau 34 : Vérifications de la mise en service (22 décembre 2026, 10 h 35 UTC)*

| Vérification | Requête | Résultat obtenu | Interprétation |
|---|---|---|---|
| Page d'accueil | `GET https://jaakha.up.railway.app/` | 200, titre « Jaankha » | Interface servie en HTTPS |
| Sonde de santé du web | `GET /healthz` | 200, réponse `ok` | Nginx opérationnel |
| Route de l'application monopage | `GET /providers` | 200 | Retour vers `index.html` fonctionnel |
| API publique | `GET /api/providers` | 200, liste vide `[]` | Backend et base joignables par le web ; aucun prestataire validé publié à cette date |
| Contrôle d'accès | `GET /api/auth/me` sans jeton | 401 | Session exigée |
| Contrôle d'accès administrateur | `GET /api/admin/users` sans jeton | 401 | Administration protégée |
| Confidentialité des pièces d'identité | `GET /uploads/identity/` | 404 | Dossier privé non exposé |
| En-têtes de sécurité | En-têtes de la réponse | `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` | En-têtes présents |

Ces vérifications ont été faites **en lecture seule**. Le script complet de tests de fumée
(`smoke-test.sh`) n'est pas exécuté sur le site en ligne, pour deux raisons : il crée des comptes et dépose
des fichiers, ce qui polluerait la base réelle, et il interroge directement le backend
(`/actuator/health`), qui n'a pas d'adresse publique sur Railway. Ce script s'exécute dans l'intégration
continue, sur une pile complète éphémère, avant chaque fusion ; la santé du backend en ligne est vérifiée par
Railway lui-même avant chaque mise en service.

![Page d'accueil de JAANKHA en ligne sur Railway](figures/figure-24-site-en-ligne-railway.png)

*Figure 24 : Page d'accueil en ligne sur https://jaakha.up.railway.app (capture du 22 décembre 2026, 10 h 42 UTC)*

*Tableau 35 : Exécutions du workflow Deploy après fusion sur main*

| Date (UTC) | Demande de fusion | Durée | Résultat |
|---|---|---|---|
| 22/12/2026, 09 h 57 | n° 19 (animations de la page d'accueil), commit `f4bbc04` | 4 min 39 s | Réussi |
| 21/12/2026, 15 h 54 | n° 18 (contenu du site modifiable), commit `009964b` | 4 min 40 s | Réussi |
| 21/12/2026, 09 h 57 | n° 17 (bannière d'en-tête) | 3 min 24 s | Réussi |
| 17/12/2026, 14 h 10 | n° 16 (statistiques des prestataires) | — | Réussi |
| 17/12/2026, 13 h 58 | n° 15 (résolveur DNS de Nginx) | — | Réussi |
| 17/12/2026, 10 h 19 | n° 14 (configuration du déploiement) | — | Réussi |
| 30/11/2026, 13 h 02 | n° 12 (validation des emails) | — | Réussi |
| 30/11/2026, 11 h 15 | n° 11 (sécurité des sessions) | — | Réussi |
| 26/11/2026, 15 h 48 | n° 10 (super administrateur) | — | Réussi |
| 26/11/2026, 13 h 27 | n° 9 (mémoire) | — | Réussi |
| 26/11/2026 | n° 8 (mémoire) | — | Échec |

Source : historique des exécutions GitHub Actions du dépôt public `niassecheikhou/Jaakha`, relevé le
22 décembre 2026.

**Mises à jour.** Une nouvelle version suit toujours le même chemin : demande de fusion, pipeline
d'intégration continue vert, fusion sur `main` après validation, puis reconstruction automatique par
Railway et publication des images sur GHCR. Aucune commande n'est exécutée à la main sur le serveur.

**Points de vigilance pour la production :**

- restreindre `CORS_ALLOWED_ORIGIN_PATTERNS` au seul domaine de production et renseigner `APP_FRONTEND_URL`
  avec `https://jaakha.up.railway.app`, pour que les liens envoyés par email pointent vers le site en ligne ;
- utiliser des mots de passe forts et uniques pour la base et le compte super administrateur ;
- surveiller la consommation dans le tableau de bord Railway, la facturation dépendant de l'usage
  (chapitre 5) ;
- ne jamais exposer le dossier des pièces d'identité.

### 8.3.3 Hébergement cible : un VPS LWS

L'hébergement cible reste l'offre **VPS M de LWS** : 4 vCore, 8 Go de mémoire, 150 Go de stockage SSD NVMe
et accès root (chapitre 5). Un VPS plutôt qu'un hébergement mutualisé est imposé par l'architecture : un
hébergement mutualisé classique est prévu pour des sites PHP et ne permet ni d'exécuter une application
Java ni d'utiliser Docker. Le VPS donne en outre la maîtrise du serveur et un coût fixe.

**Préparation du VPS (procédure prévue, non encore exécutée) :**

```bash
# 1. Connexion au serveur et mise à jour du système
ssh <utilisateur>@<adresse-du-vps>
sudo apt update && sudo apt upgrade -y

# 2. Installation de Docker et de Docker Compose
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER

# 3. Pare-feu : seuls SSH, HTTP et HTTPS sont ouverts
sudo ufw allow OpenSSH && sudo ufw allow 80 && sudo ufw allow 443 && sudo ufw enable

# 4. Récupération du projet et configuration
git clone https://github.com/niassecheikhou/Jaakha.git jaankha && cd jaankha
cp .env.example .env    # mots de passe forts, serveur SMTP, APP_FRONTEND_URL=https://<domaine>
docker compose up --build -d --wait
```

**Exposition sécurisée :** un reverse proxy (Nginx ou Caddy) placé devant le conteneur web termine le HTTPS
avec un certificat **Let's Encrypt** gratuit. Les ports 8080 (API) et 5432 (base) ne sont pas exposés.

**Mises à jour sur le VPS :** le serveur utilisera les images publiées sur GHCR par le workflow `deploy.yml`,
ce qui évite de recompiler sur le serveur. La dernière étape du workflow sera alors remplacée par une
connexion SSH qui exécute :

```bash
cd jaankha && docker compose pull && docker compose up -d --wait
```

**Migration de Railway vers le VPS :** exporter la base (`pg_dump`) et le contenu du volume `/app/storage`
depuis Railway, les restaurer sur le VPS (section 8.4), puis pointer le nom de domaine vers le VPS.

## 8.4 Procédures de sauvegarde

Les données à protéger sont la base PostgreSQL et les fichiers déposés (photos publiques et pièces
d'identité). Les pièces d'identité étant des données personnelles sensibles (section 2.5), **toute archive
qui les contient est chiffrée** avant de quitter le serveur.

*Tableau 36 : Procédure de sauvegarde et de restauration*

| Élément | Sauvegarde | Restauration | Fréquence conseillée |
|---|---|---|---|
| Base de données (VPS) | `docker exec jaankha-postgres pg_dump -U <utilisateur> -d <base> > sauvegarde.sql` | `docker exec -i jaankha-postgres psql -U <utilisateur> -d <base> < sauvegarde.sql` | Quotidienne |
| Base de données (Railway) | `pg_dump "<URL publique de la base fournie par Railway>" > sauvegarde.sql`, depuis le poste d'administration | `psql "<URL de la base cible>" < sauvegarde.sql` | Quotidienne |
| Photos publiques | `docker run --rm -v jaankha_uploads:/data -v "$PWD":/backup alpine tar czf /backup/uploads.tgz -C /data .` | Commande inverse (`tar xzf`) dans le volume | Quotidienne |
| Pièces d'identité | Même commande sur le volume `jaankha_private_uploads` | Déchiffrement, puis commande inverse | Quotidienne |
| Chiffrement | `gpg --symmetric --cipher-algo AES256 sauvegarde.sql` (idem pour chaque archive) | `gpg --decrypt sauvegarde.sql.gpg > sauvegarde.sql` | À chaque sauvegarde |

**Gestion de la clé.** La phrase secrète de chiffrement est conservée dans un gestionnaire de mots de passe,
jamais à côté des archives ni dans le dépôt. Sans elle, une archive volée est inexploitable ; perdue, elle
rend les sauvegardes inutilisables : elle doit donc être connue de deux personnes de confiance.

**Copie hors site et conservation.** Les archives chiffrées sont copiées hors du serveur (poste
d'administration ou espace de stockage distant) et conservées 30 jours. Sur le VPS, un script exécuté chaque
nuit par `cron` les produit :

```bash
# crontab -e
0 2 * * * /home/<utilisateur>/jaankha/sauvegarde.sh >> /var/log/jaankha-sauvegarde.log 2>&1
```

**Test de restauration.** Une sauvegarde n'a de valeur que si elle se restaure. Un test consiste à restaurer
la dernière archive sur une pile locale vide (`docker compose up`), puis à vérifier la connexion d'un compte
et l'affichage d'une photo. Test réalisé le 22 décembre 2026, de 13 h 15 à 13 h 16 (UTC), sur une installation
isolée de la version `f4bbc04` avec une base PostgreSQL 17 de démonstration : sauvegarde par `pg_dump` et deux
archives `tar`, chiffrées en AES-256 avec `gpg` (2 secondes) ; suppression de la base et des fichiers ; contrôle
des empreintes SHA-256, déchiffrement et restauration dans une base vide, puis redémarrage de l'API
(41 secondes au total). Résultat : comptages identiques sur six tables (4 comptes, 1 réservation,
4 notifications, 1 message, 21 actions historisées, 2 dossiers), 6 fichiers restaurés, connexion d'un compte
réussie, photo publique et pièce d'identité privée servies (200). Le déchiffrement avec une mauvaise phrase
secrète est refusé. Ce test valide la procédure ; il ne porte pas sur les données hébergées sur Railway.

**État actuel.** À la date du dépôt, aucune sauvegarde automatique n'est planifiée sur Railway, et la
récupération du volume `/app/storage` depuis Railway reste à outiller : c'est une limite signalée en
section 6.5.

## Conclusion du chapitre

Grâce à la conteneurisation et à l'automatisation, la plateforme est **en ligne depuis le 17 décembre 2026**
à l'adresse https://jaakha.up.railway.app, et chaque mise à jour n'y arrive qu'après un pipeline
d'intégration continue vert. L'hébergement sur Railway est une solution transitoire, adoptée parce que le VPS
n'a pas pu être acheté à temps ; les images publiées sur GHCR et la procédure décrite permettront d'y migrer sans
modifier l'application. La procédure de sauvegarde chiffrée a été testée avec succès ; il reste à la
planifier sur l'hébergement en ligne.
