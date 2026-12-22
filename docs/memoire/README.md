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

Le **sommaire** (un seul, niveaux 1 à 3, placé avant l'introduction) et les **numéros de page** sont générés
automatiquement à l'ouverture du document Word (*Références > Mettre à jour la table*).

## Conventions de rédaction

- Tout le contenu technique est tiré du code réel du dépôt (branche `main` au 22 décembre 2026, commit
  `f4bbc04`). Aucune fonctionnalité non implémentée n'est présentée comme réalisée ; les limites sont signalées.
- Les informations propres à l'auteur (échanges avec l'encadreur, planning prévu, coût de l'assistant, charge
  de travail) ont été complétées le 22 décembre 2026 dans le document Word, puis reportées dans ces fichiers.
  Les démonstrations (annexe 9) et le test de restauration (chapitre 8) ont été exécutés le même jour sur une
  installation isolée.
- Les diagrammes sont écrits en **Mermaid** dans les chapitres et **exportés en images PNG** dans
  [`figures/`](figures/) (figures 2, 4 à 10, 22 et 23). La figure 1 (pipeline agentique) est exportée de la même
  façon ; la figure 3 (cas d'utilisation) est dessinée en SVG, source dans [`figures/sources/`](figures/sources/).
  Après toute modification d'un diagramme, réexporter l'image.
- Les figures 11 à 21 et 25 à 34 sont des captures d'écran (`![titre](figures/…png)`) réalisées sur une
  installation de démonstration avec des données fictives ; la figure 24 est une capture datée du site en ligne.
- Les citations suivent le style auteur-date ; chaque entrée de [references.md](references.md) est citée dans
  le texte, et les sources en ligne indiquent leur date de consultation.
- Le document Word est généré à partir de ces fichiers : `node docs/memoire/build-docx.js`. **Une modification faite
  seulement dans Word est perdue à la génération suivante : la reporter dans le fichier Markdown.**
- Numérotation : *Tableau n* et *Figure n* continues sur tout le mémoire (40 tableaux, 34 figures).

## Informations du projet

- Auteur : Cheikhou Niasse — École Supérieure 221 (E221) — Encadreur : M. Birane Baila Wane — Année
  académique 2025-2026.
- Méthode de gestion : démarche agile inspirée de Scrum et de Kanban. Usage déclaré d'un assistant de programmation (Claude Code)
  depuis le 18 novembre 2026.
- Hébergement actuel : Railway, https://jaakha.up.railway.app (depuis le 17 décembre 2026). Hébergement cible :
  VPS M LWS, non acheté à la date du dépôt.
- Modèle économique : gratuit les 6 premiers mois, puis abonnement annuel de 2 000 FCFA par utilisateur
  (hors administrateurs).
