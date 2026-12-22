# Partie 2 — Cadres conceptuels et analytiques

# Chapitre 3 : Gestion du projet et choix méthodologique

*(Pilotage du cycle de développement)*

Ce chapitre présente les méthodes de gestion de projet étudiées, justifie la méthode retenue, décrit
l'organisation du travail et les outils utilisés, puis l'usage d'agents d'intelligence artificielle et le
pipeline qui encadre leurs productions.

## 3.1 Méthodes de gestion de projet étudiées

### 3.1.1 Le cycle en V

Le cycle en V est une méthode séquentielle : chaque phase (spécification, conception, réalisation) est
terminée avant la suivante, et à chaque phase descendante correspond une phase de vérification. Il convient
aux projets dont les besoins sont stables et connus dès le départ. Son principal inconvénient est la
découverte tardive des problèmes : un défaut de conception n'apparaît souvent qu'en phase de tests.

### 3.1.2 Scrum

Scrum est un cadre agile itératif (Schwaber et Sutherland, 2020). Le travail est découpé en itérations courtes
(*sprints*, de une à quatre semaines) à l'issue desquelles un incrément utilisable est livré. Il définit des
rôles (*Product Owner*, *Scrum Master*, équipe de développement), des cérémonies (planification, mêlée
quotidienne, revue, rétrospective) et des artefacts (*backlog* produit, *backlog* de sprint).

### 3.1.3 Kanban

Kanban est une méthode de gestion de flux (Anderson, 2010). Les tâches sont visualisées sur un tableau
(*À faire*, *En cours*, *Terminé*) et le nombre de tâches en cours est limité. Kanban n'impose pas d'itérations
fixes : chaque tâche est livrée dès qu'elle est terminée, ce qui convient aux équipes réduites et aux flux de
corrections.

### 3.1.4 PMBOK

Le PMBOK (*Project Management Body of Knowledge*) du PMI est un référentiel de bonnes pratiques couvrant
l'ensemble des domaines de la gestion de projet : périmètre, délais, coûts, qualité, risques, communication
(Project Management Institute, 2021). Il est adapté aux projets d'envergure qui nécessitent un pilotage formel et
documenté.

*Tableau 9 : Comparaison des méthodes de gestion de projet*

| Critère | Cycle en V | Scrum | Kanban | PMBOK |
|---|---|---|---|---|
| Approche | Séquentielle | Itérative et incrémentale | Flux continu | Référentiel de processus |
| Gestion du changement | Difficile | Prévue à chaque sprint | Continue | Formalisée |
| Livraison | En fin de projet | À chaque sprint | À chaque tâche terminée | Selon le plan |
| Formalisme | Élevé | Moyen | Faible | Très élevé |
| Adapté à une petite équipe | Moyennement | Oui | Oui | Peu |

## 3.2 Méthode retenue et justification

Nous avons retenu une **démarche agile**, au sens du Manifeste agile (Beck et al., 2001), appliquée de manière
itérative et incrémentale : le produit est construit par petites livraisons fonctionnelles, chacune testée et
intégrée avant la suivante, en s'inspirant de Scrum pour le découpage en incréments et de Kanban pour le suivi
du flux de tâches. Ce choix se justifie par :

- **Des besoins qui se sont précisés en cours de route.** Plusieurs exigences sont apparues au fil des
  essais de l'application : dépôt de la pièce d'identité en deux faces (recto et verso), photo de profil pour
  tous les utilisateurs, filtres par période dans le tableau de bord. Une méthode séquentielle aurait rendu
  ces ajustements coûteux.
- **Un projet porté par une seule personne.** Le formalisme de Scrum complet (cérémonies, rôles dédiés) et celui
  du PMBOK auraient été disproportionnés ; l'agilité en conserve l'essentiel : itérations courtes, priorisation
  et amélioration continue.
- **Des livraisons fréquentes et vérifiées.** Chaque fonctionnalité est développée sur sa propre branche, puis
  fusionnée par une demande de fusion (*pull request*) uniquement lorsque le pipeline d'intégration continue
  est entièrement vert.

Le dépôt témoigne concrètement de cette organisation : chaque fonctionnalité ou correction possède sa
branche (`feat/photo-profil-tous`, `feat/cni-recto-verso`, `feat/admin-menu-actions`,
`feat/dashboard-filtre-periode`, `feat/super-admin`, `feat/contenu-site-editable`…) et dix-neuf demandes de fusion
ont été intégrées sur la branche principale au 22 décembre 2026.

## 3.3 Organisation du travail

### 3.3.1 Répartition des tâches entre l'étudiant et l'assistant

Le projet a été porté par une seule personne, Cheikhou Niasse, assistée à partir du 18 novembre 2026 par des
agents d'intelligence artificielle (section 3.5). L'historique Git permet de mesurer cette assistance : sur les
73 commits de la branche principale au 22 décembre 2026 (hors commits de fusion), 64 sont co-signés par
l'assistant (mention `Co-Authored-By: Claude`), tous postérieurs au 18 novembre ; les 9 autres, antérieurs,
ont été écrits sans assistant. Le tableau suivant indique, pour chaque étape, ce qui revient à l'étudiant, ce
qui revient à l'assistant et le contrôle effectué.

*Tableau 10 : Répartition des rôles entre l'étudiant et l'assistant*

| Étape | Réalisé par l'étudiant | Réalisé par l'assistant | Contrôle effectué |
|---|---|---|---|
| Besoin et règles de gestion | Choix du sujet, besoins, rôles, règles métier, priorités | Reformulation et mise en forme des exigences numérotées | Relecture et validation de chaque règle |
| Socle initial (août à septembre 2026) | Premier backend Spring Boot, intégration de l'interface React | — | — |
| Conception | Choix de l'architecture, du jeton de session opaque et du stockage privé | Rédaction des diagrammes Mermaid à partir du code | Comparaison des diagrammes avec le code réel |
| Développement (à partir du 18 novembre 2026) | Demande de chaque fonctionnalité, choix fonctionnels, corrections demandées après essai | Écriture de la majeure partie du code backend et web et des tests | Relecture du diff, essai dans le navigateur, tests et CI verts avant fusion |
| Audit de sécurité | Décision de mener l'audit et de corriger les failles | Analyse du code, détection des quatre failles critiques, corrections et tests | Vérification de chaque correction par un test qui échouait avant |
| Intégration continue et déploiement | Choix de l'hébergeur, création du projet Railway, réglage des variables et des secrets | Écriture des Dockerfile, des workflows et du guide de déploiement | Exécutions vertes de la CI ; vérification du site en ligne |
| Mémoire | Plan, contenus personnels (remerciements, dédicace, préambule), relecture, décisions | Rédaction d'une large partie du texte à partir du code et de l'historique | Relecture complète, correction des passages inexacts |
| Fusion et mise en production | Ouverture et fusion de toutes les demandes de fusion | Aucune : l'assistant n'a pas le droit de fusionner ni de pousser sur `main` | Règle de protection de `main` et contrôle `CI OK` |

### 3.3.2 Suivi avec l'encadreur

Les points d'étape avec l'encadreur, M. Birane Baila Wane, ont servi de revues d'itération. Le tableau suivant
en garde la trace.

*Tableau 11 : Échanges avec l'encadreur*

| Date | Sujet | Décision |
|---|---|---|
| 31 octobre 2026 | Réunion de présentation du mémoire (10 h 30 – 11 h) | Présentation du canevas du mémoire, du délai de dépôt et de la période de soutenance. |
| 3 novembre 2026 | Validation du sujet et de la problématique | Sujet et problématique validés par le coach ; lancement de la rédaction du mémoire. |
| 5 décembre 2026 | Point d'avancement du projet | Revue de l'avancement des tâches de développement et de rédaction. |
| 7 décembre 2026 | Dépôt du mémoire (version de 89 pages) | Version transmise pour prélecture |
| 20 décembre 2026 | Rapport de prélecture (réserves R01 à R12) | Révision ciblée : déclaration de l'usage de l'IA, mise en service, compléments |
| 23 décembre 2026 | Vérification ciblée de la version corrigée | Version transmise pour validation |

### 3.3.3 Planning prévu et réalisé

Le projet a été mené parallèlement à une activité professionnelle à temps plein, ce qui explique son rythme :
le travail s'est concentré sur les soirées, les fins de semaine et quelques journées libérées. L'historique Git
compte 13 journées de commits sur la branche principale. Après la mise en place du socle (août et septembre
2026), le développement a été interrompu pendant deux mois, puis repris de façon intensive à partir du
18 novembre, avec l'appui des agents d'IA, pour tenir l'échéance du dépôt.

*Tableau 12 : Planning prévu et réalisé*

| Phase | Prévu | Réalisé (d'après l'historique Git) |
|---|---|---|
| Analyse des besoins et conception | 30 juillet au 20 août 2026 | Avant le premier commit du 19 août 2026 |
| Socle backend Spring Boot | 20 août au 25 septembre 2026 | 19 août au 14 septembre 2026 |
| Application web React et connexion à l'API | 25 au 30 septembre 2026 | 14 au 17 septembre 2026 |
| Fonctionnalités, audit de sécurité, CI/CD | 30 septembre au 15 octobre 2026 | 18 au 30 novembre 2026 (demandes de fusion n° 1 à 12) |
| Rédaction du mémoire | 1er au 7 décembre 2026 | 26 novembre au 7 décembre 2026 |
| Mise en service et évolutions de l'interface | Non prévue initialement sur Railway (VPS prévu, voir chapitre 8) | 16 au 22 décembre 2026 (demandes de fusion n° 14 à 19) |
| Dépôt final et soutenance | Dépôt le 11 décembre 2026 ; soutenances du 16 au 28 décembre 2026 | Version corrigée après la prélecture du 20 décembre 2026 |

### 3.3.4 Jalons du projet

L'historique Git permet de reconstituer les principaux jalons du projet.

*Tableau 13 : Jalons du projet issus de l'historique Git*

| Date | Jalon | Contenu |
|---|---|---|
| 19 août 2026 | Initialisation | Création du dépôt et premier socle du backend Spring Boot |
| 14 septembre 2026 | Interface web | Intégration de l'application web React |
| 17 septembre 2026 | Services et contact | Connexion du web au backend, pages Services et Contact |
| 18 novembre 2026 | Assistance par l'IA | Mise en place des agents Claude Code (`developpeur`, `deployeur`, `redacteur-memoire`) |
| 19 novembre 2026 | Qualité et sécurité | Audit de sécurité et corrections, pipeline CI/CD obligatoire avant fusion (demandes n° 1 à 3) |
| 19 novembre 2026 | Dossier des utilisateurs | Photo de profil pour tous, pièce d'identité recto et verso (demandes n° 4 et 5) |
| 20 novembre 2026 | Administration | Menu d'actions, filtres par période du tableau de bord (demandes n° 6 et 7) |
| 26 novembre 2026 | Mémoire | Première version complète du mémoire (demandes n° 8 et 9) |
| 26 novembre 2026 | Super administrateur | Rôle `SUPER_ADMIN`, périmètre des administrateurs, historique des actions, réservation par l'administration (demande n° 10) |
| 30 novembre 2026 | Sécurité des sessions et interface | Déconnexion après inactivité, blocage des connexions, onglets de gestion des comptes (demande n° 11) |
| 30 novembre 2026 | Validation des emails | Refus des adresses sans extension de domaine (demande n° 12) |
| 17 décembre 2026 | Mise en service | Configuration Railway, correction du proxy Nginx après redéploiement (demandes n° 14 et 15) |
| 17 au 22 décembre 2026 | Contenu et interface | Contenu du site modifiable par le super administrateur, nouvelle page d'accueil (demandes n° 16 à 19) |

### 3.3.5 Flux de travail Git

Le flux de travail suit les principes du *GitHub Flow* :

1. une branche est créée depuis `main` pour chaque fonctionnalité (`feat/…`), correction (`fix/…`),
   tâche technique (`ci/…`, `chore/…`) ou documentation (`docs/…`) ;
2. les commits suivent une convention de nommage (`feat:`, `fix:`, `test:`, `ci:`, `docs:`, `chore:`) ;
3. une demande de fusion est ouverte vers `main` ;
4. le pipeline d'intégration continue s'exécute ; la règle de protection de la branche `main` interdit la
   fusion tant que le contrôle `CI OK` n'est pas vert ;
5. la branche est fusionnée, ce qui déclenche la publication des images Docker et le redéploiement sur Railway.

### 3.3.6 Gestion des risques

*Tableau 14 : Risques du projet et mesures adoptées*

| Risque | Impact | Mesure adoptée |
|---|---|---|
| Fuite de données personnelles (pièces d'identité) | Élevé | Stockage privé, accès restreint, tests dédiés |
| Régression lors d'une évolution | Moyen | Tests automatisés et tests de fumée obligatoires avant fusion |
| Fusion de code défectueux | Élevé | Protection de la branche `main` et pipeline CI ; incident réel traité (voir chapitre 7) |
| Code produit par l'IA incorrect ou non maîtrisé | Élevé | Revue humaine de chaque diff, tests exigés, CI obligatoire, fusion réservée à l'étudiant (section 3.5) |
| Perte de données | Élevé | Volumes persistants et procédure de sauvegarde (chapitre 8) |
| Dépassement de délai | Moyen | Livraison par petits incréments fonctionnels |

## 3.4 Outils de gestion de projet

*Tableau 15 : Outils de gestion et de collaboration*

| Outil | Usage |
|---|---|
| Git | Gestion de versions |
| GitHub | Hébergement du dépôt, demandes de fusion, protection de branche, suivi des fonctionnalités livrées |
| GitHub Actions | Intégration et livraison continues |
| Visual Studio Code | Environnement de développement |
| Claude Code (agents `developpeur`, `deployeur`, `redacteur-memoire`) | Assistance au développement, aux tests, à l'audit de sécurité, au déploiement et à la rédaction, sous la supervision de l'étudiant (section 3.5) |
| Railway | Hébergement de la plateforme en ligne (chapitre 8) |

## 3.5 Usage de l'intelligence artificielle et pipeline agentique

### 3.5.1 Outil et périmètre

L'assistant utilisé est **Claude Code**, l'outil de développement en ligne de commande d'Anthropic, utilisé dans
Visual Studio Code. Il a été employé du 18 novembre au 22 décembre 2026, sur toutes les parties du projet : code
backend et web, tests, audit de sécurité, configuration Docker et CI/CD, déploiement, schémas et texte du
mémoire. Il travaille sur le poste de l'étudiant : il lit les fichiers du dépôt, propose et applique des
modifications et lance des commandes (tests, compilation), dans les limites fixées par les règles ci-dessous. La
déclaration d'usage de l'IA figure en annexe 6 et le journal daté des principaux usages en annexe 7.

### 3.5.2 Les agents et leurs droits

Trois agents spécialisés sont définis dans le dépôt (dossier `.claude/agents/`). Chacun a un rôle, des
instructions et une liste d'outils autorisés. Des règles communes, écrites dans le fichier `CLAUDE.md` à la racine
du dépôt, s'appliquent à tous.

*Tableau 16 : Agents du pipeline agentique*

| Agent | Rôle et instructions | Outils accordés | Garde-fous propres |
|---|---|---|---|
| `developpeur` | Implémenter une fonctionnalité ou corriger un bug : lire le code, expliquer le changement, l'implémenter selon les couches du projet, écrire les tests, les exécuter jusqu'au vert, résumer | Lecture, écriture, modification de fichiers, terminal, recherche | Contrôle des rôles dans chaque contrôleur ; pièces d'identité jamais exposées ; aucun secret committé ; jamais de push sur `main` |
| `deployeur` | Docker, CI/CD et préparation du déploiement : améliorer les fichiers existants, documenter les variables dans `.env.example` | Lecture, écriture, modification de fichiers, terminal, recherche | Aucun déploiement, aucun push et aucune commande touchant la production sans confirmation explicite ; ne jamais lire les fichiers `.env` |
| `redacteur-memoire` | Rédiger le mémoire en s'appuyant uniquement sur le code réel ; marquer `[À COMPLÉTER]` ce que seul l'étudiant peut fournir | Lecture, écriture, modification de fichiers, recherche (pas de terminal) | Ne jamais inventer une fonctionnalité ; données personnelles laissées à l'étudiant |

Règles communes (`CLAUDE.md`) : ne jamais pousser sur `main` ni déployer sans validation explicite de l'étudiant ;
ne jamais lire, modifier ni afficher les fichiers de secrets ; lancer les tests et l'analyse statique avant de
déclarer une tâche terminée ; un commit par fonctionnalité. En complément, la configuration locale de
l'assistant interdit la lecture et la modification des fichiers `.env`.

### 3.5.3 Garde-fous et points de validation humaine

Les productions de l'assistant ne peuvent atteindre la branche principale qu'en franchissant trois barrières,
dont deux sont humaines :

1. **Revue de l'étudiant sur son poste.** Chaque modification est relue sous forme de différences et essayée
   dans l'application avant d'être poussée. Une modification jugée insatisfaisante est renvoyée à l'agent.
2. **Pipeline d'intégration continue.** La règle de protection de `main` exige le contrôle `CI OK` : tests du
   backend, analyse et compilation du web, démarrage de la pile Docker et tests de fumée.
3. **Fusion par l'étudiant.** Toutes les demandes de fusion (n° 1 à 19) ont été fusionnées depuis le compte
   GitHub de l'étudiant ; l'assistant n'a jamais fusionné ni poussé sur `main`. Sur Railway, l'option *Wait for
   CI* empêche le redéploiement tant que la CI n'est pas verte.

![Pipeline agentique : cycle d'une fonctionnalité](figures/figure-01-pipeline-agentique.png)

*Figure 1 : Pipeline agentique, cycle d'une fonctionnalité de la demande au site en ligne*

### 3.5.4 Trace d'un cycle complet

Le cycle de la fonctionnalité « contenu du site modifiable par le super administrateur » illustre ce pipeline.
Les horaires sont en temps universel (UTC) et proviennent de GitHub.

*Tableau 17 : Trace du cycle de la demande de fusion n° 18*

| Date et heure (UTC) | Étape | Acteur | Trace |
|---|---|---|---|
| 17 décembre 2026, 16 h 13 | API de contenu modifiable du site, avec tests | Agent `developpeur`, à la demande de l'étudiant | Commit `04c29f4` |
| 17 décembre 2026, 16 h 21 | Éditeur du contenu dans le tableau de bord du super administrateur | Agent `developpeur` | Commit `4be1d0c` |
| 17 décembre 2026, 16 h 30 à 16 h 47 | Sous-menu par page, onglets par section, sous-menu repliable | Agent `developpeur`, après trois demandes de correction de l'étudiant faites en essayant l'interface | Commits `39ed551`, `7366095`, `5963458` |
| 21 décembre 2026, 9 h 57 | Ouverture de la demande de fusion n° 18 | Étudiant | Demande de fusion n° 18 |
| 21 décembre 2026 | Pipeline d'intégration continue | GitHub Actions | Backend, web, pile Docker et tests de fumée : succès ; `CI OK` : succès |
| 21 décembre 2026, 15 h 54 | Fusion sur `main` | Étudiant | Fusion par le compte de l'étudiant |
| 21 décembre 2026, 15 h 54 à 15 h 59 | Workflow Deploy : CI complète puis publication des images | GitHub Actions | Exécution n° 50839447356 : succès |
| 21 décembre 2026 | Reconstruction et redéploiement | Railway (après la CI) | Site https://jaakha.up.railway.app mis à jour |

Les trois corrections du 17 décembre montrent la place de la revue humaine : c'est l'étudiant qui, en essayant
l'interface, a demandé que chaque page du site ait son sous-menu, que les sections soient présentées en onglets,
puis que le sous-menu puisse se replier. De la même façon, sur les demandes de fusion suivantes, il a fait
recentrer des icônes et des étapes mal alignées avant de fusionner.

### 3.5.5 Contrôles et appropriation

L'étudiant a vérifié les productions de l'assistant de quatre façons : la relecture des différences avant chaque
commit, l'essai de chaque fonctionnalité dans le navigateur, l'exigence de tests automatisés (125 tests au
22 décembre 2026, chapitre 7) et la CI obligatoire. Les choix structurants restent les siens : le besoin, les
quatre rôles, le jeton de session opaque plutôt qu'un JWT, le stockage privé des pièces d'identité, l'hébergement
et le modèle économique. L'assistant a en revanche produit la plus grande partie du code écrit après le
18 novembre 2026 et une large part du texte de ce mémoire ; la déclaration de l'annexe 6 le précise. Cet usage
est déclaré dans un souci de transparence, conformément au cadre défini par l'équipe pédagogique.

## Conclusion du chapitre

Le projet a été piloté de manière itérative, chaque évolution étant livrée par une branche dédiée et
contrôlée par un pipeline automatisé. L'assistance par des agents d'IA, importante à partir du 18 novembre 2026,
a été encadrée par des règles écrites, une revue humaine systématique, une intégration continue obligatoire et
une fusion réservée à l'étudiant. Le chapitre suivant présente la conception de la solution.
