# Mémoire de soutenance — JAANKHA

Plateforme web de mise en relation sécurisée entre employeurs et prestataires de services domestiques.
Mémoire de Licence en Génie Logiciel, rédigé selon le canevas de l'établissement (`_CANVA MEMOIRE_221.docx.pdf`).

## Organisation des fichiers (ordre du canevas)

| Fichier | Partie du canevas |
|---|---|
| [00-pages-liminaires.md](00-pages-liminaires.md) | Page de garde, remerciements, dédicace, préambule, listes des tableaux et figures, sigles, résumé, abstract, mots clés |
| [01-introduction-generale.md](01-introduction-generale.md) | Introduction générale |
| [02-chapitre-1-cadre-et-contexte.md](02-chapitre-1-cadre-et-contexte.md) | Partie 1 — Chapitre 1 : Cadre du projet et contexte d'étude |
| [03-chapitre-2-analyse-des-besoins.md](03-chapitre-2-analyse-des-besoins.md) | Partie 1 — Chapitre 2 : Analyse du besoin et spécifications (phase d'analyse) |
| [04-chapitre-3-gestion-de-projet.md](04-chapitre-3-gestion-de-projet.md) | Partie 2 — Chapitre 3 : Gestion du projet et choix méthodologique |
| [05-chapitre-4-conception.md](05-chapitre-4-conception.md) | Partie 2 — Chapitre 4 : Conception fonctionnelle et technique (phase de conception) |
| [06-chapitre-5-cout-du-projet.md](06-chapitre-5-cout-du-projet.md) | Partie 2 — Chapitre 5 : Coût du projet |
| [07-chapitre-6-realisation.md](07-chapitre-6-realisation.md) | Partie 3 — Chapitre 6 : Réalisation (phase de réalisation) |
| [08-chapitre-7-tests-et-validation.md](08-chapitre-7-tests-et-validation.md) | Partie 3 — Chapitre 7 : Tests et validation (phase de tests) |
| [09-chapitre-8-deploiement.md](09-chapitre-8-deploiement.md) | Partie 3 — Chapitre 8 : Déploiement (phase de déploiement) |
| [10-conclusion-generale.md](10-conclusion-generale.md) | Conclusion générale |
| [references.md](references.md) | Bibliographie et webographie |
| [11-annexes.md](11-annexes.md) | Annexes |

La **table des matières** et les **numéros de page** des listes de tableaux et de figures seront générés
automatiquement lors de la mise en page finale (Word : *Références > Table des matières* et *Insérer une table des illustrations*).

## Conventions de rédaction

- Tout le contenu technique est tiré du code réel du dépôt (branche `main` au 30 novembre 2026).
  Aucune fonctionnalité non implémentée n'est présentée comme réalisée ; les limites sont signalées.
- `[Espace réservé : ...]` signale un contenu que l'auteur ajoutera lui-même dans le document final
  (préambule, logo de l'école, capture de l'hébergement).
- Les diagrammes sont écrits en **Mermaid** dans les chapitres et **exportés en images PNG** dans
  [`figures/`](figures/) (figures 1 à 10, 22 et 23). Après toute modification d'un diagramme, réexporter l'image
  (https://mermaid.live ou l'extension Mermaid de VS Code).
- Les figures 11 à 21, 24 et 25 à 34 sont des captures d'écran (`![titre](figures/…png)`), réalisées sur une
  installation de démonstration avec des données fictives (figure 24 : page publique de GitHub Actions).
- Le document Word est généré à partir de ces fichiers : `node docs/memoire/build-docx.js`. **Une modification faite
  seulement dans Word est perdue à la génération suivante : la reporter dans le fichier Markdown.**
- Numérotation : *Tableau n* et *Figure n* continues sur tout le mémoire.

## Informations du projet

- Auteur : Cheikhou Niass — Ecole 221 — Encadreur : M. Wane — Année académique 2025-2026.
- Méthode de gestion : Agile. Hébergement : VPS M LWS (5,99 € TTC/mois, budget de 60 000 FCFA par an).
- Modèle économique : gratuit les 6 premiers mois, puis abonnement annuel de 2 000 FCFA par utilisateur
  (hors administrateurs).

## Espaces réservés à remplir par l'auteur

- Préambule (pages liminaires).
- Logo de l'Ecole 221 (page de garde).
- Capture de l'espace client LWS et de l'application en ligne (chapitre 8).
