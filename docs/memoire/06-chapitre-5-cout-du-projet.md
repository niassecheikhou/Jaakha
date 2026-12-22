# Chapitre 5 : Coût du projet

Ce chapitre estime les ressources nécessaires à la conception, au développement et à la mise en ligne de
JAANKHA, puis présente le modèle économique prévu pour financer son exploitation. Les montants sont exprimés
en francs CFA (FCFA). Les prix en devises sont convertis aux taux suivants :

- euro : parité fixe, 1 € = 655,957 FCFA ;
- dollar américain : cours de référence de la BCEAO du 18 décembre 2026, 1 USD = 612,81 FCFA (BCEAO, 2026).

Les coûts sont distingués en deux catégories : les **coûts de réalisation**, engagés une fois pendant le
projet, et les **coûts d'exploitation**, qui reviennent chaque année tant que la plateforme est en ligne.

## 5.1 Ressources matérielles et logicielles

*Tableau 21 : Ressources matérielles et logicielles*

| Poste | Détail | Coût (FCFA) |
|---|---|---|
| Ordinateur de développement | Matériel personnel déjà disponible, sans achat spécifique | 0 |
| Connexion Internet | Abonnement personnel déjà existant | 0 |
| Java 21, Spring Boot, Maven | Logiciels libres | 0 |
| React, Vite, TypeScript, Node.js | Logiciels libres | 0 |
| PostgreSQL, H2 | Logiciels libres | 0 |
| Docker Desktop | Gratuit pour un usage personnel et éducatif | 0 |
| Visual Studio Code | Gratuit | 0 |
| Git et GitHub (dépôt public, Actions, registre d'images) | Offre gratuite | 0 |
| Assistant de programmation (Claude Code, section 3.5) | Abonnement Claude Pro : 23,60 $ par mois pendant 2 mois (novembre et décembre 2026), soit 47,20 $ | 28 925 |
| **Sous-total** | | **28 925** |

La pile technique repose sur des logiciels libres ou gratuits : elle n'entraîne aucun coût de licence. Le seul
poste payant de la réalisation est l'abonnement à l'assistant de programmation, utilisé du 18 novembre au
22 décembre 2026.

## 5.2 Ressources humaines

Le projet a été réalisé individuellement, dans un cadre académique : la main-d'œuvre n'a pas été rémunérée
et n'est donc pas comptée dans les dépenses. Pour donner un ordre de grandeur de la valeur produite, le
tableau suivant **valorise** néanmoins la charge de travail. Ce montant est **indicatif** : il n'est pas
décaissé et n'entre ni dans le budget global ni dans le seuil de rentabilité.

*Tableau 22 : Valorisation de la charge de travail (indicative)*

| Profil | Activités | Charge (jours) | Taux journalier (FCFA) | Valeur (FCFA) |
|---|---|---|---|---|
| Cheikhou Niasse, porteur du projet | Analyse, conception, pilotage de l'assistant, revue et tests, déploiement, rédaction | 90 | 12 000 | 1 080 000 |

La charge retenue est de 90 jours de travail effectif, soirées et fins de semaine comprises. L'historique du dépôt compte 13 journées de commits entre le
19 août et le 18 décembre 2026 (Tableau 12), auxquelles s'ajoutent les journées d'analyse, de lecture des
résultats, de rédaction et de préparation de la soutenance, qui ne laissent pas de trace dans Git. Le taux de
12 000 FCFA par jour est une hypothèse de l'auteur pour un profil de développeur débutant ; il n'est pas tiré
d'une grille publiée. La valeur obtenue, 1 080 000 FCFA, n'est pas décaissée.

## 5.3 Frais de mise en production

### 5.3.1 Hébergement : offre actuelle et offre cible

L'achat d'un serveur privé virtuel (VPS) était prévu, mais il n'a pas pu être réalisé à la date du dépôt. La
plateforme est donc mise en ligne sur **Railway**, une plateforme d'hébergement de conteneurs (PaaS), à
l'adresse **https://jaakha.up.railway.app** (chapitre 8). Le VPS reste l'**offre cible** pour la suite.

*Tableau 23 : Offres d'hébergement comparées*

| Critère | Railway, offre Free | Railway, offre Hobby | VPS M de LWS (cible) |
|---|---|---|---|
| Statut pour JAANKHA | Possible pour une démonstration | Offre adaptée à la mise en ligne actuelle | Prévu, non acheté |
| Prix | 0 $, avec un crédit d'usage limité | 5 $ par mois, dont 5 $ d'usage inclus | 4,99 € HT, soit 5,99 € TTC par mois (tarif promotionnel) |
| Coût annuel (FCFA) | 0 | 5 × 12 × 612,81 ≈ **36 770** (si l'usage reste dans les 5 $ inclus) | 5,99 × 12 × 655,957 ≈ **47 150** |
| Contraintes | Services mis en veille, ressources réduites | Usage au-delà de 5 $ facturé en plus | Administration système à la charge de l'équipe (mises à jour, pare-feu, sauvegardes) |
| Certificat HTTPS | Fourni | Fourni | Let's Encrypt, gratuit |
| Source | Railway (2026) | Railway (2026) | LWS (2026), prix relevé en novembre 2026 |

Le calcul retient l'offre Hobby : l'offre Free met les services en veille et limite les ressources, ce qui ne
convient pas à une plateforme accessible en permanence.

**Pourquoi Railway en attendant le VPS ?** Railway construit et lance les conteneurs directement à partir du
dépôt GitHub, après la réussite de l'intégration continue. Il fournit le certificat HTTPS et un sous-domaine
`up.railway.app` sans achat de nom de domaine. La mise en ligne a ainsi été possible sans investissement
initial ni administration de serveur. En contrepartie, la facturation dépend de l'usage réel (mémoire,
processeur, stockage) : le coût mensuel doit être surveillé dans le tableau de bord de Railway.

### 5.3.2 Autres frais de mise en production

*Tableau 24 : Frais de mise en production (12 mois)*

| Poste | Choix | Coût annuel (FCFA) |
|---|---|---|
| Hébergement | Railway, offre Hobby (5 $ par mois, usage inclus) | 36 770 |
| Nom de domaine | Sous-domaine `jaakha.up.railway.app` fourni par Railway ; un domaine propre (par exemple en `.sn`) est une évolution | 0 |
| Certificat HTTPS | Fourni par Railway | 0 |
| Envoi des emails | Service SMTP gratuit, par exemple l'offre gratuite de Brevo, limitée à 300 emails par jour (Brevo, 2026) | 0 |
| Sauvegardes hors site | Copie chiffrée de la base et des fichiers sur un support personnel externe (chapitre 8) | 0 |
| **Sous-total** | | **36 770** |

Le volume d'emails de la plateforme (bienvenue, réinitialisation du mot de passe, accusés de réception)
reste très inférieur à 300 par jour au lancement. Un nom de domaine propre et un stockage de sauvegarde
payant deviendront nécessaires avec la croissance ; leur prix devra alors être relevé à une date précise.

## 5.4 Budget global

*Tableau 25 : Budget prévisionnel global*

| Poste | Nature | Montant (FCFA) |
|---|---|---|
| Ressources matérielles et logicielles (hors assistant) | Réalisation | 0 |
| Assistant de programmation | Réalisation | 28 925 |
| Ressources humaines | Réalisation (valorisée à part, Tableau 22) | 0 |
| Mise en production, 12 mois (Railway Hobby) | Exploitation | 36 770 |
| Imprévus (10 % de l'exploitation) | Exploitation | 3 677 |
| **Total de la première année d'exploitation** | | **40 447** |
| **Total général** | | **69 372** |

Le choix de technologies libres et d'une plateforme d'hébergement gérée réduit le budget à l'essentiel :
les seules dépenses effectives sont l'hébergement et l'abonnement à l'assistant de programmation.

## 5.5 Modèle économique et rentabilité

Pour financer l'exploitation de la plateforme, le modèle économique suivant est prévu :

- **Phase de lancement (6 premiers mois) :** l'inscription et l'utilisation sont **gratuites** pour tous, afin
  d'attirer les premiers employeurs et prestataires et de constituer une base de profils vérifiés.
- **Après 6 mois :** l'accès devient **payant, par un abonnement annuel de 2 000 FCFA par utilisateur**
  (employeurs et prestataires). Les comptes administrateurs ne sont pas concernés.

**Seuil de rentabilité de l'exploitation.** Le coût d'exploitation de la première année, 40 447 FCFA, est
couvert par :

> 40 447 FCFA ÷ 2 000 FCFA ≈ 20,2, soit **21 abonnements annuels**.

Si l'on souhaite aussi amortir le coût de l'assistant de programmation, le seuil devient
69 372 ÷ 2 000 ≈ 34,7, soit 35 abonnements annuels.

**Analyse de sensibilité : l'hébergement.** Trois situations sont comparées, imprévus de 10 % compris :

| Hébergement | Coût annuel (FCFA) | Avec imprévus (FCFA) | Seuil (abonnements) |
|---|---|---|---|
| Railway Hobby, usage inclus | 36 770 | 40 447 | 21 |
| VPS M de LWS, tarif promotionnel | 47 150 | 51 865 | 26 |
| VPS M de LWS, renouvelé au tarif plein (23,99 € TTC par mois) | 188 840 | 207 724 | 104 |

Ces seuils restent atteignables pour une plateforme de mise en relation à l'échelle de Dakar. Ils montrent
toutefois que le passage au VPS doit être anticipé : si le tarif promotionnel n'est pas reconduit, le coût
d'hébergement est multiplié par quatre. La conteneurisation permet de changer d'hébergeur sans modifier
l'application.

**Hypothèse de revenus (illustration).** Avec 100 abonnés, les revenus annuels atteignent
100 × 2 000 = 200 000 FCFA, soit environ cinq fois le coût d'exploitation actuel.

**Prérequis technique.** La version actuelle de la plateforme ne gère pas encore le paiement en ligne ni la
période d'essai. Leur mise en œuvre (paiement mobile, blocage de l'accès à l'expiration de la période
gratuite, exemption des administrateurs) figure parmi les perspectives d'évolution (conclusion générale).

## Conclusion du chapitre

Hors abonnement à l'assistant de programmation, l'exploitation de JAANKHA coûte environ 40 000 FCFA la
première année sur Railway, avec un seuil de rentabilité de 21 abonnements annuels. Ce seuil passe à
26 abonnements avec le VPS cible au tarif promotionnel, et à environ 104 si ce VPS est renouvelé au tarif
plein. En ajoutant l'abonnement à l'assistant de programmation (28 925 FCFA), le budget total atteint
69 372 FCFA, couvert par 35 abonnements. La valeur du travail fourni, estimée à part (1 080 000 FCFA), n'entre
pas dans ces calculs.
La partie suivante présente la mise en œuvre de la solution.
