# Conclusion générale

## Résumé du projet et de son déroulement

Ce mémoire est parti d'un constat : la mise en relation entre employeurs et prestataires de services
domestiques repose sur des circuits informels qui n'offrent aucune garantie de confiance ni de sécurité.
Nous avons cherché à répondre à la question suivante : **comment une plateforme numérique peut-elle
instaurer cette confiance ?**

La réponse apportée, JAANKHA, combine plusieurs mécanismes : un dossier vérifié par un administrateur avant
toute visibilité publique (photo, pièce d'identité recto et verso, coordonnées d'un tuteur pour les
prestataires), un stockage privé des documents sensibles, un cycle de vie des réservations imposé par le
serveur, des avis réservés aux missions réellement terminées et un contrôle des rôles à chaque requête. La gestion
est déléguée à des administrateurs vérifiés, dont le périmètre est limité et les actions historisées, sous la
responsabilité d'un super administrateur.

Le projet a suivi l'ensemble du cycle de développement : analyse des besoins (chapitre 2), pilotage itératif
(chapitre 3), conception UML et modélisation des données (chapitre 4), estimation des coûts (chapitre 5),
réalisation d'une API Spring Boot et d'une interface React (chapitre 6), tests automatisés et audit de
sécurité (chapitre 7), puis conteneurisation et chaîne d'intégration et de livraison continues
(chapitre 8). Chaque évolution a été livrée sur une branche dédiée et fusionnée uniquement après le passage
complet du pipeline de tests. Au 22 décembre 2026, les 125 tests du backend passent et la plateforme est
**en ligne sur Railway**, à l'adresse https://jaakha.up.railway.app, en attendant l'achat du VPS prévu.

Depuis le 18 novembre 2026, le développement a été mené avec un assistant de programmation (Claude Code),
organisé en pipeline agentique (section 3.5). L'assistant a produit l'essentiel du code et des tests à
partir de demandes formulées par l'étudiant ; l'étudiant a défini les besoins et les règles, relu et testé
chaque proposition, et décidé seul de chaque fusion. Cet usage est déclaré en annexe 6 et retracé en
annexe 7.

## Apports techniques

Ce projet, mené individuellement avec l'appui déclaré d'un assistant de programmation, m'a permis d'acquérir
ou de consolider les compétences suivantes :

- conception d'une API REST sécurisée avec Spring Boot et organisation du code en couches ;
- développement d'une application monopage en React et TypeScript strict ;
- modélisation UML et modélisation des données ;
- sécurisation d'une application (authentification, contrôle des rôles, protection des données
  personnelles, audit de sécurité) ;
- tests unitaires, tests d'intégration et tests de fumée ;
- conteneurisation avec Docker et mise en place d'un pipeline CI/CD avec GitHub Actions ;
- travail collaboratif avec Git : branches, demandes de fusion, protection de branche ;
- pilotage d'un assistant de programmation : formulation des demandes, règles de projet, revue critique
  du code produit et vérification par les tests ;
- mise en ligne d'une application conteneurisée sur une plateforme d'hébergement (Railway).

## Atouts du projet

Au-delà des compétences techniques, JAANKHA constitue un projet complet, de l'analyse au déploiement, qui
répond à un problème réel et peut être présenté en entretien professionnel. Il m'a confronté à des incidents
concrets — une fusion défectueuse, des droits d'accès aux volumes Docker, des failles de sécurité — et à leur
résolution méthodique : reproduire, comprendre la cause, corriger, puis ajouter un test qui empêche le
problème de revenir. Enfin, le modèle économique prévu (chapitre 5) ouvre la voie à une exploitation réelle
de la plateforme.

## Limites

Plusieurs limites, identifiées au cours de l'audit et de la pré-lecture, restent à lever (détail en
section 6.5) :

- la réservation faite par l'employeur ne comporte pas encore de date, d'adresse ni de durée choisies (seule celle
  créée par l'administration les demande) ;
- les disponibilités des prestataires ne sont pas enregistrées ;
- l'espace prestataire ne permet pas encore d'accepter, démarrer ou terminer une mission depuis l'interface ;
- un employeur dont le dossier n'est pas validé peut réserver ;
- les comptes créés par inscription libre ne sont rattachés à aucun administrateur ;
- le blocage des connexions porte sur le compte et non sur l'adresse IP ;
- les mots de passe acceptent 6 caractères, le modèle d'import CSV contient une colonne de mot de passe et le
  message de connexion révèle l'existence d'un compte ;
- les formalités de protection des données (déclaration à la CDP, politique de confidentialité, durée de
  conservation, suppression du compte à la demande) ne sont pas réalisées ;
- les règles RG02 et RG05 n'ont pas de test automatisé dédié, l'interface web n'a pas de tests automatisés,
  et l'employeur n'est pas notifié quand le prestataire change lui-même le statut d'une réservation ;
- l'hébergement actuel est transitoire et les sauvegardes chiffrées, dont la procédure a été testée, n'y sont
  pas encore planifiées ;
- les clés étrangères ne sont pas déclarées comme contraintes en base ;
- l'application mobile n'en est qu'au stade de squelette.

## Perspectives d'évolution et travaux futurs

**À court terme :**

- formulaire de réservation complet pour l'employeur et gestion des disponibilités ;
- rattachement des comptes existants à un administrateur et archivage de l'historique ;
- actions du prestataire dans son espace (accepter, démarrer, terminer) et notifications associées ;
- réservation réservée aux employeurs dont le dossier est validé ;
- mots de passe d'au moins 8 caractères, activation des comptes importés par lien email au lieu d'un mot
  de passe dans le fichier CSV, message de connexion identique dans tous les cas ;
- tests dédiés aux règles RG02 et RG05, et premiers tests de l'interface web ;
- mise en conformité avec la loi n° 2008-12 : déclaration à la CDP, politique de confidentialité, purge des
  pièces d'identité à la clôture du compte, suppression du compte à la demande ;
- planification des sauvegardes quotidiennes chiffrées sur l'hébergement en ligne, et notification des deux
  parties à chaque changement de statut ;
- limitation des connexions par adresse IP et des envois d'emails ;
- contraintes de clés étrangères et migrations de schéma versionnées (Flyway est déjà présent dans le
  projet).

**À moyen terme :**

- application mobile Expo connectée à la même API, pour les prestataires qui utilisent surtout un téléphone ;
- paiement en ligne de l'abonnement via les solutions de paiement mobile utilisées au Sénégal, et gestion de
  la période gratuite de 6 mois, prérequis au modèle économique prévu (chapitre 5) ;
- contrat de prestation généré automatiquement à partir de la réservation ;
- vérification automatisée des pièces d'identité ;
- migration de Railway vers le VPS LWS à partir des images publiées sur GHCR, avec un nom de domaine propre,
  une supervision et des sauvegardes automatisées.

JAANKHA constitue ainsi une base solide et sécurisée, sur laquelle ces évolutions peuvent être construites
sans remettre en cause l'architecture.
