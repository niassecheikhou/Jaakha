# JAANKHA — application mobile

Application Expo (React Native, TypeScript, Expo Router) connectée à la même API REST que le web.
Elle couvre les trois espaces de la plateforme :

| Espace | Écrans |
|---|---|
| Visiteur (sans compte) | Accueil, nos services, recherche et fiche des prestataires avec leurs avis, connexion, inscription (employeur ou prestataire), mot de passe oublié, nouveau mot de passe, contact |
| Employeur | Recherche de prestataires (zone, compétence, tarif), fiche prestataire et avis, réservation, suivi et annulation, avis après mission, notifications, dossier (photo, pièce d'identité, zone) |
| Prestataire | Demandes reçues avec acceptation, démarrage et fin de mission, notifications, dossier (photo, pièce d'identité, tarif, compétences, tuteur) et statut du profil public |
| Administration | Tableau de bord, comptes (validation, invalidation, archivage, fiche avec pièce d'identité), profils prestataires, réservations (cycle de vie, création pour un employeur), création de comptes, notifications, profil ; pour le super administrateur : comptes administrateur, historique des actions, messages de contact |

Restent réservés au web : l'import de comptes par fichier CSV et l'export des messages de contact.

## Démarrer

```bash
cd mobile
npm install
npx expo start
```

Ouvrir ensuite l'application avec Expo Go (téléphone sur le même Wi-Fi que l'ordinateur), un émulateur
Android (`a`) ou un simulateur iOS (`i`). Le backend doit tourner sur le port 8080
(`docker compose up --build` à la racine, ou `cd backend; .\mvnw.cmd spring-boot:run`).

### Adresse de l'API

Par défaut, l'application appelle `http://<ordinateur qui lance Expo>:8080/api`, ce qui fonctionne avec
Expo Go sur le même réseau. Pour une autre adresse, copier `.env.example` en `.env` et définir
`EXPO_PUBLIC_API_BASE_URL` (émulateur Android : `http://10.0.2.2:8080/api`).

## Vérifications

```bash
npm run lint
npm run typecheck
```

## Organisation

- `app/` : écrans (Expo Router). `(public)/` (onglets visiteur) et `(auth)/` pour les visiteurs, `prestataires/[id]` ouvert à tous, `employeur/`, `prestataire/` et `admin/`
  pour chaque rôle ; l'accès est filtré par rôle dans `app/_layout.tsx` (`Stack.Protected`).
- `lib/` : client API (`api.ts`), session (`session.ts`, `auth.tsx`), types, règles métier et formats.
- `components/` : composants d'interface partagés.

## Sécurité

- Le jeton de session est stocké chiffré sur le téléphone (`expo-secure-store` : Keychain / Keystore).
- La session est fermée après 30 minutes sans action (comme sur le web et côté serveur) et dès que le
  serveur la refuse (401).
- Les pièces d'identité ne sont jamais publiques : elles sont chargées avec le jeton de session depuis les
  routes protégées de l'API.
- Les droits sont vérifiés par le backend ; l'application masque seulement les actions non autorisées.
