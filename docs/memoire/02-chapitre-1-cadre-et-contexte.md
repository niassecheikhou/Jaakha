# Partie 1 — Cadres organisationnel et méthodologique

# Chapitre 1 : Cadre du projet et contexte d'étude

Ce chapitre situe le projet JAANKHA dans son environnement : le cadre académique dans lequel il a été
mené, puis le contexte métier des services domestiques et les enjeux qu'il soulève.

## Section 1 : Cadre du projet

### 1.1 Cadre académique

JAANKHA est le projet de fin de cycle de la Licence en Génie Logiciel. Il a été conduit au sein de
l'École Supérieure 221 (E221), au titre de l'année académique 2025-2026, sous l'encadrement de M. Birane Baila
Wane. Le projet n'a pas été réalisé pour le compte d'une entreprise : il part d'un besoin constaté par l'auteur
dans son environnement quotidien, que le chapitre 2 traduit en hypothèses de conception (section 2.2.3).

### 1.2 Mission du projet

La mission que nous nous sommes fixée est de **concevoir, développer, tester et déployer une plateforme web
qui sécurise la mise en relation entre employeurs et prestataires de services domestiques**. Concrètement,
cette mission se décline en quatre engagements :

- Offrir aux employeurs un moyen de trouver des prestataires dont le dossier a été vérifié ;
- Offrir aux prestataires une vitrine professionnelle (profil, compétences, tarif, avis) ;
- Donner à l'administration de la plateforme les outils pour contrôler les dossiers et suivre l'activité ;
- Protéger les données personnelles manipulées, en particulier les pièces d'identité.

Le projet a été porté individuellement par **Cheikhou Niasse**, qui en a défini le besoin, fait les choix,
relu et validé chaque livraison. À partir du 18 novembre 2026, il a été assisté par des agents d'intelligence
artificielle (Claude Code) pour une part importante du code, des tests, de l'audit de sécurité, du déploiement
et de la rédaction. Cet usage, ses limites et les contrôles effectués sont décrits à la section 3.5 et déclarés
en annexe 6.

### 1.3 Fiche d'identité du projet

*Tableau 1 : Fiche d'identité du projet JAANKHA*

| Élément | Description |
|---|---|
| Nom du projet | JAANKHA |
| Type de solution | Plateforme web de mise en relation (application monopage et API REST) |
| Domaine | Services à la personne — services domestiques |
| Zone ciblée | Dakar et sa région (numéros de téléphone sénégalais imposés : +221 70, 71, 76, 77, 78) |
| Auteur | Cheikhou Niasse, sous l'encadrement de M. Birane Baila Wane (École Supérieure 221, 2025-2026) |
| Utilisateurs | Employeurs (familles), prestataires de services domestiques, administrateurs et super administrateur de la plateforme |
| Technologies principales | Spring Boot 4.1 (Java 21), React 19 avec TypeScript, PostgreSQL 17, Docker |
| Période de réalisation | Du 19 août 2026 (premier commit) au 22 décembre 2026 (dernière fusion sur la branche principale, demande de fusion n° 19) |
| Dépôt de code | GitHub (dépôt `Jaakha`), avec intégration continue sur chaque demande de fusion |
| Mise en service | https://jaakha.up.railway.app, hébergée sur Railway avec des données fictives (chapitre 8) |

## Section 2 : Contexte d'étude

### 2.1 Le domaine des services domestiques

Les services domestiques regroupent les tâches réalisées au domicile d'un particulier : entretien du
logement, garde d'enfants, préparation des repas, repassage. La plateforme JAANKHA les présente sous forme
de compétences libres saisies par les prestataires (par exemple « ménage », « cuisine », « garde enfant »),
ce qui permet de couvrir la diversité des profils sans figer une liste fermée.

Le travail domestique est un sujet de société au Sénégal : en 2026, une inspectrice du travail rappelait que
les travailleuses domestiques relèvent du Code du travail et ne sont pas hors du droit (AllAfrica, 2026a), et des
députés se sont inquiétés publiquement de la précarité de ces travailleurs (AllAfrica, 2026b). Aucune statistique
officielle récente sur le nombre de travailleurs domestiques à Dakar n'a été trouvée lors de cette étude : ce
mémoire n'avance donc aucun chiffre de marché.

Ce secteur présente trois particularités qui orientent la conception de la solution :

1. **La relation se déroule au domicile de l'employeur.** L'employeur confie l'accès à son logement et parfois
   ses enfants : la vérification de l'identité du prestataire est donc primordiale.
2. **Les prestataires sont souvent jeunes et parfois mineurs ou primo-employés.** C'est pourquoi la
   plateforme demande, pour chaque prestataire, les coordonnées d'un **tuteur** (nom complet et téléphone),
   qui servent de personne de référence.
3. **La rémunération est généralement mensuelle.** Le tarif des prestataires est donc exprimé en francs
   CFA par mois.

### 2.2 Situation actuelle et limites

Aujourd'hui, la mise en relation repose principalement sur des circuits informels : recommandation d'un
proche ou d'un voisin, intermédiaire de quartier, annonce diffusée de bouche-à-oreille. La famille recrute
souvent sur la seule base de la confiance accordée à la personne qui recommande, sans document vérifié ni
trace écrite de l'engagement.

Les limites de ce fonctionnement peuvent être résumées ainsi :

- **Absence de vérification :** l'identité du prestataire n'est pas contrôlée de façon systématique.
- **Absence de traçabilité :** les engagements (date, mission, statut) ne sont consignés nulle part.
- **Absence de réputation partagée :** l'expérience d'un employeur avec un prestataire n'est pas transmise
  aux suivants, sauf par le bouche-à-oreille.
- **Asymétrie d'information :** le prestataire, lui non plus, ne dispose d'aucune information fiable sur
  l'employeur.

### 2.3 Solutions existantes

Une recherche documentaire menée le 22 décembre 2026 a permis d'identifier des solutions réelles, sénégalaises
et ivoiriennes. Elles sont comparées ci-dessous sur les quatre manques que la plateforme doit combler
(tableau 4 du chapitre 2). Les informations proviennent des sites des éditeurs ou de la presse : les méthodes de
vérification annoncées n'ont pas pu être contrôlées de façon indépendante.

*Tableau 2 : Comparaison des solutions existantes*

| Solution (pays) | Type | Vérification d'identité | Suivi des engagements | Avis | Limites au regard de JAANKHA |
|---|---|---|---|---|---|
| Groupes de réseaux sociaux et de messagerie (Sénégal) | Bouche-à-oreille numérique | Aucune | Aucun | Non vérifiables | Aucune garantie, aucune trace |
| GoAfrica et Expat-Dakar (Sénégal) | Sites d'annonces d'emploi généralistes | Aucune annoncée | Aucun | Non | Annonces ponctuelles, sans profil ni historique (GoAfrica, 2026 ; Expat-Dakar, 2026) |
| Agences de placement, par exemple Takhaw (Sénégal) | Intermédiaire humain | Présélection par l'agence | Hors ligne | Non | Coût pour les familles, peu de traçabilité numérique (GoAfrica, 2026) |
| Whooti (Sénégal) | Application mobile de mise en relation | Profils annoncés comme vérifiés | Messagerie, géolocalisation | Annoncés | Application mobile uniquement ; fonctionnement de la vérification non public (Whooti, 2026 ; AITN, 2026) |
| eNounou (Côte d'Ivoire) | Plateforme web de personnel de maison | Chaque profil validé avant publication (annoncé) | Non précisé | Non précisé | Marché ivoirien (eNounou, 2026) |
| Barra (Côte d'Ivoire) | Application de mise en relation | Profils annoncés comme contrôlés | Non précisé | Non précisé | Marché ivoirien, Android seulement à la date de consultation (Barra, 2026) |

Ces solutions confirment que le besoin est réel et que la vérification des profils est l'argument central du
secteur. JAANKHA s'en distingue par trois choix : une vérification documentée (pièce d'identité recto et verso,
tuteur, validation tracée par un administrateur identifié), un cycle de réservation imposé par le serveur avec
historique, et des avis liés à une mission réellement terminée. Elle reste en revanche, à ce stade, un prototype
sans utilisateurs réels, quand Whooti, eNounou ou Barra sont des services en exploitation.

### 2.4 Enjeux du projet

**Pour les employeurs**, l'enjeu est de recruter en confiance : n'accéder qu'à des prestataires dont le
dossier a été vérifié, consulter leurs compétences, leur tarif et les avis laissés par d'autres employeurs,
et suivre l'état de chaque réservation.

**Pour les prestataires**, l'enjeu est de valoriser leur travail : disposer d'un profil public, être visibles
d'un plus grand nombre d'employeurs une fois leur dossier validé, et bâtir une réputation à partir des avis
reçus sur des missions réellement terminées.

**Pour l'administration de la plateforme**, l'enjeu est de garantir la qualité du service : contrôler chaque
dossier avant sa publication, superviser les réservations et disposer d'indicateurs de suivi de l'activité.

**Pour le domaine des services domestiques**, le projet propose une première réponse numérique à un secteur
peu outillé, en plaçant la confiance et la protection des données au centre de la conception.

### 2.5 Cadre juridique

La plateforme collecte des données sensibles (pièces d'identité, adresses, photos, coordonnées d'un tuteur) et
met en relation des personnes pour un travail rémunéré au domicile d'un particulier. Deux cadres s'appliquent.

**Protection des données personnelles.** Au Sénégal, la protection des données relève de la loi n° 2008-12 du
25 janvier 2008 sur la protection des données à caractère personnel et de son décret d'application n° 2008-721
du 30 juin 2008 (République du Sénégal, 2008a ; 2008b). Leur respect est contrôlé par la Commission de
protection des Données Personnelles (CDP), autorité administrative indépendante qui reçoit les déclarations et
les plaintes et peut prononcer des sanctions. Le principe est la **déclaration préalable** du traitement auprès
de la CDP avant sa mise en œuvre, certains traitements relevant d'une autorisation. À la date du 22 décembre 2026,
aucune loi ne remplace ce texte, dont la réforme est annoncée mais non adoptée (Quralys, 2026). La CDP
relève parmi les manquements fréquents des entreprises l'absence de durée de conservation des données et de
procédure pour l'exercice des droits des personnes (AllAfrica, 2026c) : ce sont précisément deux points à
traiter dans JAANKHA.

**Travail domestique et âge minimum.** Le Code du travail a été refondu par la loi n° 2026-18 du 3 septembre 2026
portant Code du travail, publiée au Journal officiel n° 7931 du 17 septembre 2026, qui abroge la loi n° 97-17 du
1er décembre 1997 (République du Sénégal, 2026). Selon les synthèses publiées, le nouveau code relève l'âge
minimum d'admission à l'emploi de 15 à 16 ans, des travaux légers pouvant être autorisés par arrêté entre 13 et
15 ans (Vie publique Sénégal, 2026). Les travailleurs domestiques relèvent du Code du travail (AllAfrica, 2026a).
Les dispositions propres au contrat de travail domestique n'ont pas pu être vérifiées dans le texte officiel
dans le cadre de ce mémoire : elles devront être confirmées auprès de l'inspection du travail avant toute
exploitation réelle.

**Conséquences pour la plateforme.** Ces textes conduisent aux règles suivantes, reprises comme règles de
gestion RG12 à RG15 au chapitre 2. Le tableau indique honnêtement ce qui est déjà appliqué par le code et ce qui
reste à faire.

*Tableau 3 : Données sensibles et règles de collecte, d'accès et de conservation*

| Catégorie de données | Collecte | Accès | Conservation | État dans la version actuelle |
|---|---|---|---|---|
| Pièce d'identité (recto, verso) | Déposée par le titulaire, pour la validation du compte | Titulaire et administration de son périmètre, par des routes protégées | Tant que le compte est actif ; à supprimer à la clôture du compte | Collecte et accès appliqués ; aucune durée de conservation ni suppression automatique |
| Photo de profil | Déposée par le titulaire | Publique pour un prestataire validé | Tant que le compte est actif | Appliqué ; suppression à la clôture non outillée |
| Adresse, zone, téléphone | Saisis par le titulaire | Titulaire et administration ; zone publique pour un prestataire | Tant que le compte est actif | Appliqué |
| Tuteur (nom, téléphone) | Obligatoire pour un prestataire | Titulaire et administration | Tant que le compte est actif | Appliqué |
| Âge du prestataire | Lu sur la pièce d'identité lors de la validation | Administration | Non stocké | Contrôle manuel par l'administrateur ; aucune date de naissance enregistrée ni contrôle automatique |
| Historique des actions | Automatique | Super administrateur | Sans limite à ce jour | Purge et archivage à définir |

**Formalités.** La plateforme n'a été mise en service qu'avec des données fictives (chapitre 8). Avant toute
ouverture à de vrais utilisateurs, le traitement devra être déclaré à la CDP, une politique de confidentialité
et des conditions d'utilisation devront être publiées, et le consentement explicite des utilisateurs recueilli à
l'inscription. Ces formalités ne sont pas réalisées : elles figurent dans les limites du projet.

## Conclusion du chapitre

Ce chapitre a présenté le cadre académique du projet, la mission du projet et le contexte des services
domestiques. Il en ressort que le besoin principal n'est pas seulement de mettre en relation, mais de mettre
en relation **en confiance**, dans le respect du cadre légal sénégalais de protection des données et du travail. Le chapitre suivant traduit ce besoin en spécifications fonctionnelles et non
fonctionnelles.
