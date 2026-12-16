# Déploiement de JAANKHA sur Railway

Environnement de test pour la soutenance : PostgreSQL, backend Spring Boot et web (Nginx) sur Railway,
déployés automatiquement depuis la branche `main` du dépôt GitHub une fois la CI passée.

```
Navigateur / application mobile
        │ HTTPS
        ▼
  web (Nginx, public) ── /api, /uploads ──►  backend (Spring Boot, privé) ──►  Postgres (privé)
                                               └─ volume /app/storage (photos + pièces d'identité)
```

Seul le service **web** a une adresse publique. Il relaie `/api` et `/uploads` vers le backend par le
réseau privé de Railway : pas de CORS, et le backend n'est pas exposé directement.

## Prérequis

- Un compte Railway avec l'offre **Hobby** (5 $/mois). L'essai gratuit est trop limité en stockage pour les photos.
- Le code à déployer fusionné sur `main` (pull request validée, CI verte).

## 1. Créer le projet et la base

1. Sur railway.com : **New Project → Deploy from GitHub repo**, puis autoriser l'accès au dépôt JAANKHA.
   Le service créé sera le backend (étape 2). Railway peut lancer un premier build qui échouera : c'est normal
   tant que la configuration n'est pas faite.
2. Dans le projet : **+ Create → Database → PostgreSQL**. Garder le nom du service `Postgres`.

## 2. Service `backend`

Dans **Settings** du service :

| Réglage | Valeur |
|---|---|
| Nom du service | `backend` (les références `${{backend.…}}` ci-dessous en dépendent) |
| Source → Root Directory | `/backend` |
| Source → Branch | `main` |
| Config-as-code → Railway Config File | `/backend/railway.json` |
| Deploy → Wait for CI | activé (ne déploie que si la CI GitHub est verte) |
| Networking | **pas** de domaine public |

**Volume** : clic droit sur le service → **Attach volume**, chemin de montage `/app/storage`.

**Variables** (onglet Variables, éditeur « Raw ») :

```
PORT=8080
SERVER_PORT=8080
DATABASE_URL=jdbc:postgresql://${{Postgres.PGHOST}}:${{Postgres.PGPORT}}/${{Postgres.PGDATABASE}}
DATABASE_USERNAME=${{Postgres.PGUSER}}
DATABASE_PASSWORD=${{Postgres.PGPASSWORD}}
UPLOAD_DIR=/app/storage/uploads
PRIVATE_UPLOAD_DIR=/app/storage/private-uploads
APP_FRONTEND_URL=https://<domaine-web>
CORS_ALLOWED_ORIGIN_PATTERNS=https://<domaine-web>
ADMIN_EMAIL=<email du super administrateur>
ADMIN_PHONE=<telephone du super administrateur>
ADMIN_PASSWORD=<mot de passe fort>
SMTP_HOST=<serveur SMTP>
SMTP_PORT=587
SMTP_USERNAME=<identifiant SMTP>
SMTP_PASSWORD=<mot de passe SMTP>
SMTP_AUTH=true
SMTP_STARTTLS=true
MAIL_FROM=<adresse d'expedition>
```

`<domaine-web>` est connu à l'étape 3 : revenir compléter `APP_FRONTEND_URL` et `CORS_ALLOWED_ORIGIN_PATTERNS`.
Le SMTP n'est utile que pour les emails (mot de passe oublié) : un fournisseur gratuit comme Brevo, ou un
mot de passe d'application Gmail, suffit pour la démonstration.

Les dossiers de stockage sont créés au démarrage par `backend/docker-entrypoint.sh`, qui leur donne
les bons droits avant de lancer Java sans les droits root. Les pièces d'identité restent dans
`private-uploads`, jamais servi par `/uploads`.

## 3. Service `web`

1. **+ Create → GitHub Repo** → le même dépôt.
2. **Settings** :

| Réglage | Valeur |
|---|---|
| Nom du service | `web` |
| Source → Root Directory | `/web` |
| Source → Branch | `main` |
| Config-as-code → Railway Config File | `/web/railway.json` |
| Deploy → Wait for CI | activé |
| Networking → Generate Domain | port **8080** → donne `https://<domaine-web>` (ex. `jaankha-web.up.railway.app`) |

**Variables** :

```
PORT=8080
BACKEND_URL=http://${{backend.RAILWAY_PRIVATE_DOMAIN}}:8080
```

L'image web est compilée avec `VITE_API_BASE_URL=/api` (valeur par défaut du Dockerfile) : rien à ajouter.

## 4. Vérifications

1. Les trois services sont « Active » (les sondes `/actuator/health` et `/healthz` passent).
2. `https://<domaine-web>` affiche l'accueil, et `https://<domaine-web>/api/providers` répond.
3. Connexion avec le super administrateur (`ADMIN_EMAIL` / `ADMIN_PASSWORD`).
4. Inscription d'un prestataire, dépôt d'une photo et d'une pièce d'identité, validation par l'admin.
5. Redéployer le backend (**Deployments → Redeploy**) puis vérifier que les photos sont toujours là (volume).

Ne pas lancer `.github/scripts/smoke-test.sh` sur cet environnement : il interroge le backend directement
(privé ici) et crée des comptes de test dans la base de démonstration.

## 5. Application mobile

Compiler l'APK en pointant vers l'adresse publique, en HTTPS :

```
EXPO_PUBLIC_API_BASE_URL=https://<domaine-web>/api
```

Les photos (`/uploads/...`) passent par la même origine, relayées par Nginx.

## Mises à jour

Chaque fusion sur `main` redéploie automatiquement `backend` et/ou `web`, seulement si leurs fichiers ont
changé (`watchPatterns` des `railway.json`) et après la CI. Le workflow `deploy.yml` continue de publier
les images sur GHCR ; sans deploy hook configuré, son dernier job se contente d'un avertissement.
