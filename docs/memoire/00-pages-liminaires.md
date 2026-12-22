# Pages liminaires

---

## Page de garde

> Mise en page : une page seule, centrée, sur le modèle officiel de l'École Supérieure 221 (E221) (double bordure bordeaux, comme toutes les pages du mémoire).
> La page de garde du document Word est construite par `build-docx.js` à partir de ces informations.

**REPUBLIQUE DU SENEGAL**

[Drapeau du Sénégal]

*Un Peuple – Un But – Une Foi*

**Ministère de l'Enseignement Supérieur, de la Recherche et de l'Innovation**

**Direction Générale de l'Enseignement Supérieur**

**École Supérieure 221 (E221)**

![Logo de l'E221](assets/logo-ecole-221.png)

**Mémoire de fin de cycle pour l'obtention de la Licence en Génie Logiciel**

> **Thème :** Conception et réalisation d'une plateforme web de mise en relation sécurisée entre employeurs
> et prestataires de services domestiques (JAANKHA)

| Présenté et soutenu par : | Sous la direction de : |
|---|---|
| M. Cheikhou NIASSE | M. Birane Baila WANE |

**Année académique 2025-2026**

---

## Remerciements

> Maximum une page.

Avant toute chose, je rends grâce à Allah, Le Tout-Puissant, pour m'avoir accordé la santé, la force, la patience et la persévérance nécessaires à la réalisation de ce travail. Je Lui exprime toute ma gratitude pour m'avoir guidé et accompagné tout au long de ce parcours.

J'adresse mes sincères remerciements à mon encadreur, Monsieur Wane, pour sa disponibilité, ses orientations, ses conseils avisés et son accompagnement tout au long de l'élaboration de ce mémoire. Son encadrement et ses observations ont contribué à l'amélioration de la qualité de ce travail.

Je tiens également à exprimer ma reconnaissance à l'ensemble du corps enseignant et du personnel administratif de l'École Supérieure 221 (E221), pour la qualité de l'enseignement dispensé, leur engagement et les connaissances transmises tout au long de ma formation.

Mes remerciements les plus sincères vont également à Monsieur Baye Niass, pour ses encouragements, son soutien moral et ses précieux conseils, qui ont constitué une véritable source de motivation tout au long de mon parcours.

J'exprime par ailleurs ma gratitude à toute l'équipe de Simplon Solutions, pour leur disponibilité, leurs conseils constructifs et les différents retours formulés dans le cadre de la conception et du développement du projet JAANKHA. Leurs contributions, leurs observations et leur partage d'expérience ont été particulièrement précieux dans l'évolution de ce projet.

Enfin, je remercie toutes les personnes qui, de près ou de loin, ont contribué à la réalisation de ce mémoire, que ce soit par leur soutien, leurs encouragements, leurs conseils ou leur collaboration.

À toutes et à tous, j'adresse mes sincères remerciements et témoigne ma profonde reconnaissance.

---

## Dédicace

> Maximum une page, texte personnel.

Je dédie ce mémoire, tout d’abord, à mes chers parents, pour leur amour inconditionnel, leurs nombreux sacrifices, leurs encouragements et leur soutien indéfectible tout au long de mon parcours. Leur présence et leurs valeurs ont toujours été une source de motivation et de persévérance.

Je le dédie également à ma famille, à mes proches et à toutes les personnes qui, de près ou de loin, m’ont encouragé à croire en mes capacités, à poursuivre mes ambitions et à ne jamais renoncer à mes rêves, malgré les difficultés rencontrées.

Enfin, j’adresse une dédicace particulière à Monsieur Diafar Gueye, chef de projet à Simplon Africa, pour ses précieux conseils, sa compréhension et son accompagnement. Je lui témoigne toute ma reconnaissance pour m’avoir constamment encouragé à poursuivre mes études et pour m’avoir accordé une dérogation me permettant de quitter le travail à 17 h au lieu de 18 h, afin de pouvoir assister à mes cours. Ce geste, qui témoigne de son soutien à mon évolution personnelle et professionnelle, a grandement contribué à la poursuite de mon parcours académique.

À toutes ces personnes, j’exprime ma profonde gratitude.

---

## Préambule

> Maximum une page.

L'École Supérieure 221 (E221) est un établissement d'enseignement supérieur sénégalais placé sous la
tutelle du Ministère de l'Enseignement Supérieur, de la Recherche et de l'Innovation. Elle forme aux métiers
du numérique à travers plusieurs spécialisations, parmi lesquelles le Génie Logiciel, les Réseaux et Systèmes
et la filière Concepteur et Développeur de Solutions Digitales. Sa mission est de préparer des diplômés
directement opérationnels, capables de concevoir, de réaliser et de maintenir des solutions informatiques
répondant aux besoins réels des organisations et de la société.

Pour atteindre cet objectif, la formation associe les enseignements théoriques à une pédagogie orientée
projet. Le cycle de Licence s'achève par un travail de fin d'études qui comprend trois volets : un **mémoire**,
un **prototype** fonctionnel et une **présentation orale** devant un jury. Le mémoire doit démontrer la
capacité de l'étudiant à formuler une problématique claire, à mobiliser les connaissances acquises, à suivre
une méthodologie rigoureuse et à produire une analyse personnelle, en couvrant l'ensemble du cycle de
développement d'un logiciel : analyse, conception, réalisation, tests et déploiement.

C'est dans ce cadre que s'inscrit le présent mémoire, réalisé au titre de l'année académique 2025-2026 pour
l'obtention de la Licence en Génie Logiciel. Il présente **JAANKHA**, une plateforme web de mise en relation
sécurisée entre employeurs et prestataires de services domestiques. Ce projet n'a pas été commandé par une
entreprise : il répond à un besoin observé par l'auteur dans son environnement quotidien, et il a été mené
parallèlement à une activité professionnelle.

Au-delà de l'exigence académique, ce travail a constitué une mise en situation professionnelle complète :
conduire un projet de bout en bout, faire des choix techniques argumentés, livrer un logiciel testé et
mis en ligne, puis en rendre compte par écrit. À partir du 18 novembre 2026, ce travail a été mené avec
l'appui d'un assistant de programmation fondé sur l'intelligence artificielle ; cet usage, ses limites et la
part qui revient à l'étudiant sont déclarés dans le mémoire (section 3.5 et annexes 6 et 7). Il marque ainsi l'aboutissement de notre formation et une
étape importante dans notre préparation au monde professionnel.

---

## Liste des tableaux

> Les numéros de page seront générés automatiquement à la mise en page.

| N° | Titre | Chapitre |
|---|---|---|
| Tableau 1 | Fiche d'identité du projet JAANKHA | 1 |
| Tableau 2 | Comparaison des solutions existantes | 1 |
| Tableau 3 | Données sensibles et règles de collecte, d'accès et de conservation | 1 |
| Tableau 4 | Manques constatés et réponses attendues de la plateforme | 2 |
| Tableau 5 | Acteurs du système et leurs responsabilités | 2 |
| Tableau 6 | Origine des besoins | 2 |
| Tableau 7 | Besoins fonctionnels | 2 |
| Tableau 8 | Besoins non fonctionnels | 2 |
| Tableau 9 | Comparaison des méthodes de gestion de projet | 3 |
| Tableau 10 | Répartition des rôles entre l'étudiant et l'assistant | 3 |
| Tableau 11 | Échanges avec l'encadreur | 3 |
| Tableau 12 | Planning prévu et réalisé | 3 |
| Tableau 13 | Jalons du projet issus de l'historique Git | 3 |
| Tableau 14 | Risques du projet et mesures adoptées | 3 |
| Tableau 15 | Outils de gestion et de collaboration | 3 |
| Tableau 16 | Agents du pipeline agentique | 3 |
| Tableau 17 | Trace du cycle de la demande de fusion n° 18 | 3 |
| Tableau 18 | Dictionnaire du modèle logique de données | 4 |
| Tableau 19 | Points d'accès de l'API REST | 4 |
| Tableau 20 | Choix technologiques et justifications | 4 |
| Tableau 21 | Ressources matérielles et logicielles | 5 |
| Tableau 22 | Valorisation de la charge de travail (indicative) | 5 |
| Tableau 23 | Offres d'hébergement comparées | 5 |
| Tableau 24 | Frais de mise en production (12 mois) | 5 |
| Tableau 25 | Budget prévisionnel global | 5 |
| Tableau 26 | Environnement de développement | 6 |
| Tableau 27 | Mesures de sécurité implémentées | 6 |
| Tableau 28 | Tests automatisés du backend | 7 |
| Tableau 29 | Couverture du code backend par les tests (JaCoCo, 22 décembre 2026) | 7 |
| Tableau 30 | Vérifications des tests de fumée | 7 |
| Tableau 31 | Validation par besoin et par règle de gestion | 7 |
| Tableau 32 | Anomalies détectées et corrections apportées | 7 |
| Tableau 33 | Variables d'environnement de la solution | 8 |
| Tableau 34 | Vérifications de la mise en service (22 décembre 2026, 10 h 35 UTC) | 8 |
| Tableau 35 | Exécutions du workflow Deploy après fusion sur main | 8 |
| Tableau 36 | Procédure de sauvegarde et de restauration | 8 |
| Tableau 37 | Contenu du modèle d'import CSV | Annexe 5 |
| Tableau 38 | Journal d'usage de l'assistant de programmation | Annexe 7 |
| Tableau 39 | Rapport d'exécution de la suite de tests du backend | Annexe 8 |
| Tableau 40 | Fiches de démonstration manuelle | Annexe 9 |

---

## Liste des figures et illustrations

| N° | Titre | Chapitre |
|---|---|---|
| Figure 1 | Pipeline agentique, cycle d'une fonctionnalité de la demande au site en ligne | 3 |
| Figure 2 | Diagramme de contexte | 4 |
| Figure 3 | Diagramme de cas d'utilisation | 4 |
| Figure 4 | Diagramme de classes | 4 |
| Figure 5 | Diagramme de séquence — inscription et connexion | 4 |
| Figure 6 | Diagramme de séquence — dépôt de la pièce d'identité (recto et verso) | 4 |
| Figure 7 | Diagramme de séquence — réservation et changement de statut | 4 |
| Figure 8 | Diagramme d'états d'une réservation | 4 |
| Figure 9 | Modèle conceptuel de données | 4 |
| Figure 10 | Architecture logicielle en couches | 4 |
| Figure 11 | Page d'accueil | 6 |
| Figure 12 | Formulaire d'inscription | 6 |
| Figure 13 | Dossier prestataire (photo de profil et pièce d'identité) | 6 |
| Figure 14 | Recherche de prestataires | 6 |
| Figure 15 | Tableau de bord administrateur avec filtre par période | 6 |
| Figure 16 | Gestion des réservations et menu d'actions | 6 |
| Figure 17 | Gestion des comptes par onglets | 6 |
| Figure 18 | Compte administrateur en attente de validation | 6 |
| Figure 19 | Réservation créée par un administrateur | 6 |
| Figure 20 | Historique des actions | 6 |
| Figure 21 | Blocage du compte après trois mots de passe incorrects | 6 |
| Figure 22 | Pipeline d'intégration continue | 7 |
| Figure 23 | Architecture de déploiement sur Railway | 8 |
| Figure 24 | Page d'accueil en ligne sur https://jaakha.up.railway.app (capture du 22 décembre 2026, 10 h 42 UTC) | 8 |
| Figure 25 | Page de connexion | Annexe 1 |
| Figure 26 | Demande de réinitialisation du mot de passe | Annexe 1 |
| Figure 27 | Détail d'un prestataire et avis | Annexe 1 |
| Figure 28 | Espace employeur | Annexe 1 |
| Figure 29 | Espace prestataire et notifications | Annexe 1 |
| Figure 30 | Fiche d'un compte avec la pièce d'identité | Annexe 1 |
| Figure 31 | Création de comptes et import CSV | Annexe 1 |
| Figure 32 | Profils prestataires à vérifier | Annexe 1 |
| Figure 33 | Messages de contact | Annexe 1 |
| Figure 34 | Affichage mobile (accueil et recherche) | Annexe 1 |

---

## Sigles et abréviations

| Sigle | Signification |
|---|---|
| API | Application Programming Interface (interface de programmation) |
| BCrypt | Algorithme de hachage de mots de passe à coût adaptatif |
| CD | Continuous Delivery / Deployment (livraison ou déploiement continu) |
| CDP | Commission de protection des Données Personnelles (Sénégal) |
| CI | Continuous Integration (intégration continue) |
| CNI | Carte Nationale d'Identité |
| CORS | Cross-Origin Resource Sharing |
| CSV | Comma-Separated Values |
| DTO | Data Transfer Object (objet de transfert de données) |
| FCFA | Franc de la Communauté Financière Africaine |
| GHCR | GitHub Container Registry |
| H2 | Base de données relationnelle écrite en Java, utilisée en local et pour les tests |
| HTTP(S) | HyperText Transfer Protocol (Secure) |
| IA | Intelligence artificielle |
| JaCoCo | Java Code Coverage (outil de mesure de la couverture du code par les tests) |
| JDBC | Java Database Connectivity |
| JPA | Jakarta Persistence API |
| JSON | JavaScript Object Notation |
| MCD | Modèle Conceptuel de Données |
| MLD | Modèle Logique de Données |
| MVC | Modèle-Vue-Contrôleur |
| PaaS | Platform as a Service (plateforme d'hébergement d'applications) |
| PR | Pull Request (demande de fusion) |
| REST | Representational State Transfer |
| SHA-256 | Secure Hash Algorithm, empreinte de 256 bits |
| SMTP | Simple Mail Transfer Protocol |
| SPA | Single Page Application (application monopage) |
| SQL | Structured Query Language |
| SSH | Secure Shell (connexion chiffrée à un serveur distant) |
| TLS | Transport Layer Security (chiffrement des échanges HTTPS) |
| UML | Unified Modeling Language |
| URL | Uniform Resource Locator |
| UUID | Universally Unique Identifier |
| VPS | Virtual Private Server (serveur privé virtuel) |
---

## Résumé

Au Sénégal, le recrutement de personnel domestique (ménage, garde d'enfants, cuisine) repose
essentiellement sur le bouche-à-oreille et des intermédiaires informels. Ce mode de mise en relation
laisse les deux parties sans garanties : l'employeur ne peut pas vérifier l'identité ni le sérieux de la
personne qu'il fait entrer chez lui, et le prestataire ne dispose d'aucun cadre clair ni d'historique pour
valoriser son travail. Ce mémoire répond à la question suivante : **comment une plateforme numérique
peut-elle instaurer la confiance et la sécurité dans la mise en relation entre employeurs et prestataires de
services domestiques ?**

Pour y répondre, nous avons conçu et réalisé **JAANKHA**, une plateforme web composée d'une API REST
développée avec Spring Boot (Java 21), d'une interface React en TypeScript et d'une base de données
PostgreSQL, le tout conteneurisé avec Docker. La démarche, pilotée selon une méthode agile, a suivi les phases
du cycle de développement : analyse des besoins, conception UML, réalisation, tests et déploiement, avec des
livraisons par branches de fonctionnalités et un pipeline d'intégration continue qui bloque toute fusion
tant que les tests ne sont pas au vert.

La confiance est construite par des mécanismes concrets : vérification des dossiers par un administrateur
(photo, pièce d'identité recto et verso, informations du tuteur pour les prestataires), stockage privé des
pièces d'identité, cycle de vie contrôlé des réservations, avis réservés aux missions terminées, et contrôle
des rôles à chaque requête. Un super administrateur crée et supervise les administrateurs, qui ne gèrent chacun
que leurs propres comptes, et un historique trace les actions ; les sessions inactives sont fermées et les
comptes bloqués après trois mots de passe incorrects. La solution est validée par 125 tests automatisés (71,6 % des lignes
du backend couvertes) et des tests de fumée exécutés sur la pile complète à chaque demande de fusion. Elle est en
ligne sur Railway (https://jaakha.up.railway.app) depuis le 17 décembre 2026, en attendant l'achat d'un serveur
privé virtuel. Le développement a été mené, à partir du 18 novembre 2026, avec un assistant de programmation
fondé sur l'intelligence artificielle, dont l'usage est déclaré et tracé. Plusieurs limites restent à lever,
notamment dans le parcours de réservation (validation de l'employeur, actions du prestataire) et la mise en
conformité avec la loi sénégalaise sur les données personnelles.

**Mots clés :** mise en relation, services domestiques, confiance numérique, vérification d'identité,
application web.

---

## Abstract

In Senegal, hiring domestic workers (cleaning, childcare, cooking) relies mostly on word of mouth and
informal intermediaries. This leaves both parties without guarantees: employers cannot verify the identity
or reliability of the person entering their home, and workers have no clear framework or track record to
showcase their work. This thesis addresses the following question: **how can a digital platform build trust
and security in matching employers with domestic service providers?**

To answer it, we designed and built **JAANKHA**, a web platform made of a REST API developed with Spring
Boot (Java 21), a React user interface written in TypeScript and a PostgreSQL database, all containerised
with Docker. The work, managed with an agile method, followed the phases of the
development life cycle: requirements analysis, UML design, implementation, testing and deployment, with
deliveries through feature branches and a continuous integration pipeline that blocks any merge until the
tests pass.

Trust is built through concrete mechanisms: profile verification by an administrator (photo, front and back
of the national identity card, guardian details for providers), private storage of identity documents, a
controlled booking life cycle, reviews restricted to completed missions, and role checks on every request.
A super administrator creates and supervises administrators, each of whom manages only their own accounts, and
an activity log records user actions; idle sessions are closed and accounts are locked after three wrong
passwords. The solution is validated by 125 automated tests (71.6% of backend lines covered) and by smoke tests run
against the full stack on every pull request. It has been online on Railway (https://jaakha.up.railway.app) since
17 December 2026, pending the purchase of a virtual private server. From 18 November 2026, development was carried
out with an AI-based coding assistant, whose use is declared and traced. Several limitations remain, notably in
the booking flow (employer validation, provider actions) and in compliance with Senegal's personal data
protection law.

**Keywords:** matchmaking platform, domestic services, digital trust, identity verification, web application.
