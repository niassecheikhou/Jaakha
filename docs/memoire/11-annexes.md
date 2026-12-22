# Annexes

## Liste des annexes

| N° | Titre |
|---|---|
| Annexe 1 | Captures d'écran de l'application |
| Annexe 2 | Extrait de la configuration Docker Compose |
| Annexe 3 | Pipeline d'intégration continue (`ci.yml`) |
| Annexe 4 | Configuration du serveur web Nginx |
| Annexe 5 | Modèle de fichier d'import CSV des comptes |
| Annexe 6 | Déclaration d'usage de l'intelligence artificielle |
| Annexe 7 | Journal d'usage de l'assistant de programmation |
| Annexe 8 | Rapport d'exécution des tests et de couverture |
| Annexe 9 | Fiches de démonstration manuelle |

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

Extrait du fichier `.github/workflows/ci.yml` (job final, contrôle obligatoire avant fusion), dans sa version
du 19 novembre 2026 (demande de fusion n° 3) :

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
    # Resolution DNS dynamique du backend : sans elle, Nginx ne resout son nom qu'au demarrage
    # et garde l'IP indefiniment. Or sur Railway l'IP privee du backend change a chaque redeploiement
    # (erreur 504). NGINX_LOCAL_RESOLVERS est rempli par l'image a partir de /etc/resolv.conf.
    resolver ${NGINX_LOCAL_RESOLVERS} valid=10s;
    set $backend_upstream ${BACKEND_URL};

    # API et photos publiques relayees vers le backend (meme origine : pas de CORS).
    # Les pieces d'identite ne passent jamais par /uploads : elles sont servies par des routes /api protegees.
    location /api/ {
        proxy_pass $backend_upstream;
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

> **Limite signalée (section 6.5).** La colonne « mot de passe par défaut » fait circuler des mots de passe
> en clair dans un fichier, et la longueur minimale acceptée est de 6 caractères. L'évolution prévue
> supprime cette colonne : chaque compte importé recevra uniquement un lien d'activation par email.

*Tableau 37 : Contenu du modèle d'import CSV*

| nom complet | email | telephone | mot de passe par defaut | role |
|---|---|---|---|---|
| Aminata Diop | aminata.diop@example.com | +221771234567 | Jaankha@2026 | prestataire |
| Mamadou Ndiaye | mamadou.ndiaye@example.com | +221781234567 | Jaankha@2026 | employeur |

---

## Annexe 6 : Déclaration d'usage de l'intelligence artificielle

Je soussigné, Cheikhou Niasse, étudiant en Licence Génie Logiciel à l'École Supérieure 221 (E221), déclare
avoir utilisé un outil d'intelligence artificielle générative pour la réalisation du projet JAANKHA et de ce
mémoire, dans les conditions suivantes :

- **Outil :** Claude Code (modèles Claude de la société Anthropic), utilisé dans l'éditeur Visual Studio
  Code et en ligne de commande, du **18 novembre au 22 décembre 2026**. Avant le 18 novembre 2026
  (premiers commits d'août et de septembre 2026), le code a été écrit sans cet outil.
- **Usages :** génération et modification de code (backend, interface web, configuration Docker et CI/CD),
  écriture de tests, audit de sécurité, aide au diagnostic d'incidents, rédaction et mise en forme du
  mémoire à partir du code réel, production des diagrammes.
- **Organisation :** trois agents spécialisés (développeur, déployeur, rédacteur du mémoire) encadrés par
  des règles de projet écrites (`CLAUDE.md`), décrits en section 3.5.
- **Ma part :** expression des besoins et des règles de gestion, choix fonctionnels et techniques,
  formulation des demandes, relecture du code et des textes produits, exécution et lecture des tests,
  essais de l'application, décision de chaque fusion sur la branche principale et de chaque mise en ligne.
- **Traçabilité :** les commits produits avec l'assistant portent la mention « Co-Authored-By: Claude »
  (64 des 73 commits de la branche principale au 22 décembre 2026) ; le journal de l'annexe 7 en retrace les
  étapes.
- **Données :** aucun secret (mot de passe, clé, fichier `.env`) ni aucune donnée personnelle réelle n'a été
  transmis à l'outil ; les règles du projet lui interdisent de lire les fichiers de secrets.

Je m'engage à pouvoir expliquer et justifier, lors de la soutenance, l'ensemble du code et des choix
présentés dans ce mémoire.

Fait à Dakar, le 22 décembre 2026

Signature :

---

## Annexe 7 : Journal d'usage de l'assistant de programmation

Le journal est reconstitué à partir de l'historique Git et des demandes de fusion du dépôt public
`niassecheikhou/Jaakha`. Chaque ligne correspond à une demande de fusion ; toutes ont été fusionnées par
l'étudiant après un pipeline d'intégration continue vert.

*Tableau 38 : Journal d'usage de l'assistant de programmation*

| Date de fusion | Demande de fusion | Demande de l'étudiant | Production de l'assistant | Contrôle de l'étudiant |
|---|---|---|---|---|
| 19/08 – 17/09/2026 | (avant l'outil) | — | Aucune : premiers commits écrits sans assistant | — |
| 18/11/2026 | (commit `36f76cd`) | Mettre en place les agents et les règles du projet | Fichiers d'agents et `CLAUDE.md` | Relecture et adaptation des règles |
| 19/11/2026 | n° 1 et n° 2 | Consolider le backend et l'interface web | Code, tests, corrections de l'audit | Tests, essais locaux, fusion |
| 19/11/2026 | n° 3 | Pipeline complet obligatoire avant fusion | Workflow `ci.yml`, tests de fumée | Règle de protection de `main` activée sur GitHub, fusion |
| 19/11/2026 | n° 4 et n° 5 | Photo de profil pour tous, pièce d'identité recto et verso | Code et tests | Essais des dépôts de fichiers, fusion |
| 20/11/2026 | n° 6 et n° 7 | Menu d'actions de l'administration, filtre par période | Code et tests | Essais de l'interface, fusion |
| 26/11/2026 | n° 8 et n° 9 | Première version du mémoire | Chapitres rédigés à partir du code | Relecture, corrections |
| 26/11/2026 | n° 10 | Rôle super administrateur | Code, tests, migration du compte initial | Parcours testés, fusion |
| 30/11/2026 | n° 11 et n° 12 | Sécurité des sessions, validation des emails | Blocage, inactivité, règle d'email, tests | Essais du blocage (figure 21), fusion |
| 17/12/2026 | n° 14 et n° 15 | Mise en ligne sur Railway, correction de l'erreur 504 | Fichiers `railway.json`, résolveur Nginx | Configuration de Railway par l'étudiant, vérification en ligne |
| 17/12/2026 | n° 16 | Statistiques des prestataires | Code | Essais, fusion |
| 21/12/2026 | n° 17 | Bannière d'en-tête selon la charte graphique | Code de l'interface | Comparaison avec la maquette, fusion |
| 21/12/2026 | n° 18 | Contenu du site modifiable par le super administrateur, en respectant SOLID | API, règles, éditeur, 27 tests | Demandes de corrections successives (Tableau 17), fusion |
| 22/12/2026 | n° 19 | Animations de la page d'accueil | Code de l'interface | Essais visuels, fusion |
| 22/12/2026 | — | Corrections du mémoire après la pré-lecture | Chapitres, figures, exécution des tests avec couverture, vérifications du site, démonstrations D1 à D6 et test de restauration | Relecture, compléments apportés par l'étudiant |

---

## Annexe 8 : Rapport d'exécution des tests et de couverture

*Tableau 39 : Rapport d'exécution de la suite de tests du backend*

| Élément | Valeur |
|---|---|
| Date et heure | 22 décembre 2026, de 10 h 37 à 10 h 38 (UTC) |
| Version testée | Branche `main`, commit `f4bbc04` (version en ligne) |
| Commande | `./mvnw -B org.jacoco:jacoco-maven-plugin:0.8.13:prepare-agent test org.jacoco:jacoco-maven-plugin:0.8.13:report` |
| Base utilisée | H2 en mémoire (aucune donnée réelle) |
| Résultat | 125 tests exécutés, 125 réussis, 0 échec, 0 erreur, 0 ignoré |
| Couverture des lignes | 71,6 % (1 213 sur 1 693) |
| Couverture des branches | 58,4 % (299 sur 512) |
| Couverture des instructions, méthodes, classes | 68,1 %, 70,5 %, 83,1 % |
| Avertissements | Connexion au serveur SMTP refusée pendant les tests : attendu, aucun serveur de messagerie n'étant lancé |

Détail par package (couverture des lignes) : sécurité 100 %, énumérations 100 %, contenu du site 99 %,
modèle du domaine 91 %, objets de transfert 85 %, persistance 74 %, application 69 %, présentation 65 %,
stockage des fichiers 29 %. Le détail par classe de test figure au Tableau 28.

---

## Annexe 9 : Fiches de démonstration manuelle

Les démonstrations ont été réalisées le 22 décembre 2026 par l'assistant de programmation, à la demande de
l'étudiant, sur une installation isolée de la version en ligne (commit `f4bbc04` de la branche `main`) : API
avec une base de démonstration, interface web et serveur de messagerie de test (Mailpit) pour recevoir les
emails. Les données sont fictives ; ni le site en ligne ni sa base n'ont été utilisés. Les fiches D1, D2, D4 et
D6 ont été exécutées par des requêtes HTTP sur l'API, celles qu'envoie l'interface ; les fiches D3 et D5 l'ont
été dans l'interface web, ouverte dans le navigateur Chrome. Les heures sont en temps universel (UTC), qui est
aussi l'heure de Dakar.

*Tableau 40 : Fiches de démonstration manuelle*

| Fiche | Besoin | Scénario | Résultat attendu | Date | Version | Résultat obtenu |
|---|---|---|---|---|---|---|
| D1 | BF03 | Demander la réinitialisation, ouvrir le lien reçu, choisir un nouveau mot de passe, se connecter | Connexion avec le nouveau mot de passe ; ancien lien inutilisable | 22/12/2026, 13 h 12 | `f4bbc04` (main) | Conforme : email « Réinitialisation de votre mot de passe Jaankha » reçu avec le lien ; nouveau mot de passe accepté puis connexion réussie (200) ; ancien mot de passe refusé (401) ; second usage du lien refusé (400). |
| D2 | BF12 | Créer une réservation, puis changer son statut | Notification reçue par l'autre partie, marquée lue après ouverture | 22/12/2026, 13 h 12 | `f4bbc04` (main) | Partiellement conforme : notification « Nouvelle demande » reçue par le prestataire à la création ; aucune notification pour l'employeur quand le prestataire accepte lui-même ; notification « Réservation en cours » reçue après un changement fait par l'administration, puis marquée lue. |
| D3 | BF13 | Importer le modèle CSV avec une ligne invalide | Comptes valides créés ; ligne invalide signalée | 22/12/2026, 13 h 14 | `f4bbc04` (main) | Conforme : message « 2 comptes créés, 1 ligne à vérifier » et détail « Ligne 4 : email invalide » ; les deux comptes sont créés non validés et reçoivent l'email « Votre compte Jaankha est prêt » ; aucun compte pour la ligne invalide. |
| D4 | BF15 | Valider puis rejeter un profil prestataire | Profil visible après validation, retiré de la recherche après rejet | 22/12/2026, 13 h 12 | `f4bbc04` (main) | Conforme : profil absent de la recherche tant qu'il est en attente, visible après validation, retiré après rejet. |
| D5 | BF16 | Changer la période d'analyse du tableau de bord | Indicateurs et graphiques recalculés pour la période | 22/12/2026, 13 h 13 | `f4bbc04` (main) | Conforme : indicateurs recalculés et période affichée (Décembre 2026, T4 2026, Année 2026, puis « Depuis le début ») ; toutes les données de démonstration datant de décembre 2026, les valeurs restent identiques d'une période à l'autre. |
| D6 | BF17 | Envoyer un message de contact, puis l'exporter | Message listé, export CSV et Excel lisibles | 22/12/2026, 13 h 12 | `f4bbc04` (main) | Conforme : message listé pour le super administrateur ; exports CSV et Excel téléchargés (200) et contenant le message. |
