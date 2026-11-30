# Annexes

## Liste des annexes

| N° | Titre |
|---|---|
| Annexe 1 | Captures d'écran de l'application |
| Annexe 2 | Extrait de la configuration Docker Compose |
| Annexe 3 | Pipeline d'intégration continue (`ci.yml`) |
| Annexe 4 | Configuration du serveur web Nginx |
| Annexe 5 | Modèle de fichier d'import CSV des comptes |

---

## Annexe 1 : Captures d'écran de l'application

Captures réalisées le 30 novembre 2026 sur l'installation de démonstration ; les données affichées sont fictives.

![Page de connexion](figures/figure-25-connexion.png)

*Figure 25 : Page de connexion*

![Demande de réinitialisation du mot de passe](figures/figure-26-mot-de-passe-oublie.png)

*Figure 26 : Demande de réinitialisation du mot de passe*

![Détail d'un prestataire et avis](figures/figure-27-detail-prestataire.png)

*Figure 27 : Détail d'un prestataire et avis*

![Espace employeur](figures/figure-28-espace-employeur.png)

*Figure 28 : Espace employeur*

![Espace prestataire et notifications](figures/figure-29-espace-prestataire.png)

*Figure 29 : Espace prestataire et notifications*

![Fiche d'un compte avec la pièce d'identité](figures/figure-30-fiche-compte.png)

*Figure 30 : Fiche d'un compte avec la pièce d'identité*

![Création de comptes et import CSV](figures/figure-31-creation-import.png)

*Figure 31 : Création de comptes et import CSV*

![Profils prestataires à vérifier](figures/figure-32-profils-a-verifier.png)

*Figure 32 : Profils prestataires à vérifier*

![Messages de contact](figures/figure-33-messages-contact.png)

*Figure 33 : Messages de contact*

![Affichage mobile (accueil et recherche)](figures/figure-34-affichage-mobile.png)

*Figure 34 : Affichage mobile (accueil et recherche)*

---

## Annexe 2 : Extrait de la configuration Docker Compose

Extrait du fichier `docker-compose.yml` (service web) :

```yaml
  web:
    build:
      context: ./web
      args:
        # "/api" : le navigateur appelle Nginx, qui relaie vers le backend (meme origine).
        VITE_API_BASE_URL: ${WEB_API_BASE_URL:-/api}
    container_name: jaankha-web
    depends_on:
      backend:
        condition: service_healthy
    environment:
      BACKEND_URL: http://backend:8080
    ports:
      - "${WEB_PORT:-8081}:8080"
    restart: unless-stopped
```

---

## Annexe 3 : Pipeline d'intégration continue

Extrait du fichier `.github/workflows/ci.yml` (job final, contrôle obligatoire avant fusion) :

```yaml
  ci-ok:
    name: CI OK
    runs-on: ubuntu-latest
    needs: [backend, web, docker]
    if: always()
    steps:
      - name: Verifier que tous les jobs ont reussi
        run: |
          if [[ "${{ needs.backend.result }}" != "success" \
             || "${{ needs.web.result }}" != "success" \
             || "${{ needs.docker.result }}" != "success" ]]; then
            echo "::error::Le pipeline n'est pas entierement vert : fusion interdite."
            exit 1
          fi
```

---

## Annexe 4 : Configuration du serveur web Nginx

Extrait du fichier `web/nginx.conf.template` :

```nginx
    # API et photos publiques relayees vers le backend (meme origine : pas de CORS).
    # Les pieces d'identite ne passent jamais par /uploads : elles sont servies par des routes /api protegees.
    location /api/ {
        proxy_pass ${BACKEND_URL};
        proxy_set_header Host $http_host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Application monopage : toute route inconnue renvoie index.html (React Router).
    location / {
        try_files $uri $uri/ /index.html;
    }
```

---

## Annexe 5 : Modèle de fichier d'import CSV des comptes

Le fichier modèle est téléchargeable depuis l'espace d'administration (`web/public/modele-import-comptes.csv`).
Colonnes attendues : nom complet, email, téléphone, mot de passe par défaut, rôle (`employeur` ou
`prestataire`). Chaque ligne est validée avant l'envoi (format de l'email, téléphone sénégalais, complexité du
mot de passe, rôle) et les erreurs sont signalées ligne par ligne. Les comptes créés reçoivent un email
contenant un lien pour choisir leur mot de passe.

*Tableau 21 : Contenu du modèle d'import CSV*

| nom complet | email | telephone | mot de passe par defaut | role |
|---|---|---|---|---|
| Aminata Diop | aminata.diop@example.com | +221771234567 | Jaankha@2026 | prestataire |
| Mamadou Ndiaye | mamadou.ndiaye@example.com | +221781234567 | Jaankha@2026 | employeur |
