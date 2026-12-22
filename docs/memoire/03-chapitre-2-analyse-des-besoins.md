# Chapitre 2 : Analyse du besoin et spécifications fonctionnelles et non fonctionnelles

*(Phase 1 du cycle de développement : analyse)*

Ce chapitre identifie le problème à résoudre, analyse les besoins de chaque type d'utilisateur, puis en
déduit les objectifs fonctionnels et non fonctionnels de la plateforme.

## 2.1 Identification du problème

Le problème peut être formulé ainsi : **les employeurs et les prestataires de services domestiques n'ont
pas de moyen fiable de se trouver, de se vérifier mutuellement et de suivre leurs engagements.** Ce problème
se décompose en quatre manques :

*Tableau 4 : Manques constatés et réponses attendues de la plateforme*

| Manque | Conséquence | Réponse attendue de la plateforme |
|---|---|---|
| Vérification d'identité | Risque de recruter une personne inconnue | Dossier avec photo et pièce d'identité recto/verso, validé par un administrateur |
| Encadrement des missions | Engagements flous, litiges | Réservations avec un cycle de vie contrôlé et des notifications |
| Réputation | Pas de moyen d'évaluer un prestataire | Avis et notes réservés aux missions terminées |
| Protection des données | Pièces d'identité exposées | Stockage privé et accès restreint au titulaire et à l'administration |

## 2.2 Analyse des besoins des utilisateurs

### 2.2.1 Les acteurs

*Tableau 5 : Acteurs du système et leurs responsabilités*

| Acteur | Description | Responsabilités principales |
|---|---|---|
| Visiteur | Personne non connectée | Consulter les pages publiques, rechercher des prestataires validés, envoyer un message de contact, créer un compte |
| Employeur | Famille ou particulier qui recrute | Compléter son dossier, réserver un prestataire, suivre et annuler ses réservations, noter une mission terminée |
| Prestataire | Personne proposant des services domestiques | Compléter son dossier (compétences, tarif, tuteur, pièce d'identité), consulter les demandes reçues |
| Administrateur | Gestionnaire d'un portefeuille de comptes | Compléter son propre dossier, créer et valider des comptes employeurs et prestataires, valider leurs profils, réserver pour un employeur et piloter les réservations de son périmètre |
| Super administrateur | Responsable de la plateforme | Toutes les actions d'un administrateur sur l'ensemble de la plateforme ; créer, valider et gérer les comptes administrateurs ; consulter l'historique des actions et les messages de contact |
| Service de messagerie (acteur externe) | Serveur SMTP | Envoyer les emails de bienvenue, de réinitialisation de mot de passe et d'accusé de réception |

Les rôles sont au nombre de quatre dans le système : `EMPLOYEUR`, `PRESTATAIRE`, `ADMIN` et `SUPER_ADMIN`. Le
visiteur n'a pas de rôle : il correspond à un utilisateur non authentifié.

### 2.2.2 Besoins par acteur

**L'employeur** a besoin de trouver rapidement un prestataire adapté (par zone, compétence et tarif
maximal), d'avoir l'assurance que ce prestataire a été vérifié, de suivre ses demandes et de pouvoir
laisser un avis une fois la mission terminée.

**Le prestataire** a besoin de présenter son profil (photo, présentation, compétences, expérience, tarif
mensuel), de prouver son identité et d'être informé des demandes qui lui sont adressées.

**L'administrateur** a besoin d'une vue d'ensemble de l'activité des comptes qu'il a créés, d'outils pour
contrôler leurs dossiers (consulter la photo et la pièce d'identité recto et verso), de valider ou d'invalider
ces comptes, de réserver pour un employeur et de faire avancer les réservations.

**Le super administrateur** a besoin de déléguer la gestion à des administrateurs dont il a vérifié l'identité,
de garder une vue sur toute la plateforme, de savoir qui a fait quoi et de traiter les messages reçus.

### 2.2.3 Origine des besoins

Aucune enquête formelle (questionnaire ou série d'entretiens structurés) n'a été menée auprès d'employeurs ou de
prestataires. Les besoins ci-dessous sont donc présentés comme des **hypothèses de conception**, construites à
partir de quatre sources, et non comme le résultat d'une étude de terrain. Leur validation auprès d'utilisateurs
réels fait partie des perspectives.

*Tableau 6 : Origine des besoins*

| Source | Nature | Besoins concernés |
|---|---|---|
| Observation de l'auteur | Recrutements de personnel domestique dans son entourage, sans vérification ni trace écrite | Vérification d'identité (BF05, RG01), encadrement des réservations (BF09, BF10), tuteur (BF06) |
| Étude des solutions existantes | Comparaison du tableau 2 (chapitre 1) | Avis liés à une mission terminée (BF11, RG05), validation avant publication (BF15, RG02) |
| Cadre juridique | Loi n° 2008-12, Code du travail 2026 (section 2.5 du chapitre 1) | Stockage privé des pièces d'identité (BNF03), âge minimum et conservation (RG12 à RG15) |
| Retours de l'équipe de Simplon Solutions | Échanges sur la conception du projet | Conseils sur la conception et le développement (voir remerciements) ; ils ont conforté les besoins existants sans être consignés séparément |
| Essais de l'application | Utilisation des versions successives par l'auteur | Pièce d'identité en deux faces (BF05), photo pour tous (BF04), filtres par période (BF16) |

## 2.3 Objectifs fonctionnels

*Tableau 7 : Besoins fonctionnels*

| Réf. | Module | Fonctionnalité | Acteur(s) |
|---|---|---|---|
| BF01 | Authentification | Créer un compte employeur ou prestataire | Visiteur |
| BF02 | Authentification | Se connecter par email ou numéro de téléphone | Tous |
| BF03 | Authentification | Réinitialiser son mot de passe par un lien envoyé par email | Tous |
| BF04 | Dossier | Déposer une photo de profil | Tous les utilisateurs connectés |
| BF05 | Dossier | Déposer la pièce d'identité recto et verso, ensemble ou séparément | Employeur, prestataire |
| BF06 | Dossier | Renseigner la zone ; pour le prestataire : présentation, tarif mensuel, expérience, compétences et tuteur | Employeur, prestataire |
| BF07 | Recherche | Rechercher des prestataires validés par zone, compétence et tarif maximal | Visiteur, employeur |
| BF08 | Recherche | Consulter le détail d'un prestataire et ses avis | Visiteur, employeur |
| BF09 | Réservation | Réserver un prestataire validé | Employeur |
| BF10 | Réservation | Faire avancer une réservation (accepter, démarrer, terminer) ou l'annuler, selon son rôle | Employeur, prestataire, administration |
| BF11 | Avis | Noter (1 à 5) et commenter une mission terminée, une seule fois | Employeur |
| BF12 | Notifications | Être notifié des nouvelles demandes et des changements de statut | Tous les utilisateurs connectés |
| BF13 | Administration | Créer des comptes employeurs et prestataires, un par un ou par import d'un fichier CSV | Administration |
| BF14 | Administration | Valider ou invalider un compte, l'archiver ou le restaurer | Administration (dans son périmètre) |
| BF15 | Administration | Valider ou rejeter un profil prestataire | Administration (dans son périmètre) |
| BF16 | Administration | Consulter les indicateurs, filtrés par mois, trimestre, semestre ou année | Administration (dans son périmètre) |
| BF17 | Contact | Envoyer un message de contact, que le super administrateur peut consulter et exporter en CSV ou Excel | Visiteur, super administrateur |
| BF18 | Administration | Créer, valider, invalider et archiver les comptes administrateurs | Super administrateur |
| BF19 | Dossier | Déposer sa pièce d'identité recto et verso, son adresse et sa localisation avant validation | Administrateur |
| BF20 | Réservation | Créer une réservation détaillée (date, heure, durée, adresse) pour un employeur et la valider immédiatement | Administration (dans son périmètre) |
| BF21 | Administration | Consulter l'historique des actions, filtré par jour, semaine, mois, trimestre, semestre, année, utilisateur, rôle et action | Super administrateur |
| BF22 | Authentification | Se déconnecter, en fermant la session côté serveur | Tous les utilisateurs connectés |

Dans ce tableau, *administration* désigne à la fois l'administrateur et le super administrateur. Le périmètre d'un
administrateur se limite aux comptes qu'il a créés ; celui du super administrateur couvre toute la plateforme.

## 2.4 Objectifs non fonctionnels

*Tableau 8 : Besoins non fonctionnels*

| Réf. | Catégorie | Exigence |
|---|---|---|
| BNF01 | Sécurité | Les mots de passe sont hachés (BCrypt) et doivent contenir au moins 6 caractères, dont une majuscule, une minuscule, un chiffre et un caractère spécial |
| BNF02 | Sécurité | Chaque route protégée vérifie l'authentification et le rôle de l'utilisateur |
| BNF03 | Sécurité / confidentialité | Les pièces d'identité sont stockées hors du dossier public et ne sont lisibles que par leur titulaire et l'administration |
| BNF04 | Sécurité | Les entrées sont validées côté serveur (formats d'email et de téléphone sénégalais, tailles, types de fichiers) |
| BNF05 | Fiabilité | Le cycle de vie d'une réservation est garanti par le serveur : aucun statut ne peut être sauté ni rouvert |
| BNF06 | Fiabilité | Chaque modification est vérifiée par des tests automatisés avant d'être fusionnée |
| BNF07 | Ergonomie | Interface en français, utilisable sur ordinateur et sur mobile, avec des messages d'erreur explicites |
| BNF08 | Performance | Les fichiers déposés sont limités à 5 Mo et aux formats JPG, PNG et WEBP |
| BNF09 | Portabilité | La solution complète se lance avec une seule commande (`docker compose up --build`) |
| BNF10 | Maintenabilité | Le code est organisé en couches (présentation, application, infrastructure, domaine) et typé (TypeScript strict côté web) |
| BNF11 | Sécurité | Une session sans action pendant 30 minutes est fermée ; un compte est bloqué 30 minutes après 3 mots de passe incorrects (valeurs configurables) |
| BNF12 | Traçabilité | Les actions importantes (connexions, comptes, dossiers, réservations, avis) sont historisées avec leur auteur et leur date |
| BNF13 | Ergonomie | La validation d'un administrateur et les changements de dossier apparaissent sans recharger la page |

## 2.5 Règles de gestion

Les règles suivantes, issues de l'analyse, sont appliquées par le serveur :

- **RG01** — Un compte nouvellement inscrit n'est pas validé : l'administrateur ne peut le valider que si le
  dossier est complet (nom, téléphone, photo, recto et verso de la pièce d'identité, zone ; et pour un
  prestataire : présentation, tarif strictement positif, compétences, nom et téléphone du tuteur).
- **RG02** — Un prestataire n'apparaît dans la recherche publique que si son profil est validé
  (`APPROVED`) **et** si son compte est actif et non archivé.
- **RG03** — Une réservation suit le cycle *Demandée → Acceptée → En cours → Terminée* ; elle peut être
  annulée tant qu'elle n'est pas terminée. *Terminée* et *Annulée* sont définitives.
- **RG04** — Un employeur ne peut qu'annuler sa réservation, et seulement avant le début de la mission. Un
  prestataire peut accepter, démarrer et terminer une mission, mais pas l'annuler.
- **RG05** — Un avis ne peut être déposé que par l'employeur de la réservation, sur une réservation
  terminée, et une seule fois.
- **RG06** — Un compte super administrateur ne peut être ni invalidé ni archivé. Un compte administrateur ne peut
  être créé que par un super administrateur, et n'est géré que par celui qui l'a créé.
- **RG07** — Un compte administrateur n'est pas validé à sa création : il faut d'abord la pièce d'identité recto et
  verso, l'adresse et la localisation. Tant qu'il n'est pas validé, il n'a accès à aucune action d'administration.
- **RG08** — Un administrateur ne voit et ne gère que les employeurs et prestataires qu'il a créés, leurs profils et
  leurs réservations. Les messages de contact et l'historique sont réservés au super administrateur.
- **RG09** — Une réservation créée par l'administration concerne un employeur de son périmètre dont le compte est
  validé, et un prestataire validé et visible. Elle peut être acceptée dès sa création.
- **RG10** — Après 3 mots de passe incorrects consécutifs, le compte est bloqué 30 minutes, même avec le bon mot de
  passe. Une connexion réussie ou une réinitialisation du mot de passe remet le compteur à zéro.
- **RG11** — Une session sans action de l'utilisateur pendant 30 minutes est fermée. Les rafraîchissements
  automatiques de l'interface ne comptent pas comme une action.

Les règles suivantes découlent du cadre juridique (section 2.5 du chapitre 1). Elles ne sont pas encore toutes
appliquées par le code : leur état est précisé pour chacune.

- **RG12** — Un prestataire doit avoir au moins 16 ans, âge minimum d'admission à l'emploi fixé par le Code du
  travail de 2026. *État : vérifié manuellement par l'administrateur sur la pièce d'identité lors de la validation ;
  aucune date de naissance n'est enregistrée et aucun contrôle automatique n'existe.*
- **RG13** — Le tuteur (nom complet et téléphone) est la personne de référence du prestataire ; pour un prestataire
  mineur, il doit être son représentant légal. *État : la saisie du tuteur est obligatoire pour valider un
  prestataire (RG01) ; sa qualité de représentant légal n'est pas vérifiée.*
- **RG14** — Les pièces d'identité ne sont conservées que pendant la durée d'utilisation du compte et sont
  supprimées à sa clôture. *État : non appliqué ; l'archivage d'un compte conserve ses fichiers.*
- **RG15** — Chaque utilisateur peut consulter et rectifier ses données, et demander la suppression de son compte et
  de ses fichiers. *État : consultation et rectification appliquées ; la suppression passe par l'archivage, qui ne
  supprime pas les données.*

## Conclusion du chapitre

L'analyse a permis d'identifier cinq acteurs humains, un acteur externe (la messagerie), vingt-deux besoins
fonctionnels, treize exigences non fonctionnelles et quinze règles de gestion, dont quatre issues du cadre
juridique et encore partiellement appliquées. Ces éléments constituent le cahier
des charges à partir duquel la solution est pilotée (chapitre 3) puis conçue (chapitre 4).
