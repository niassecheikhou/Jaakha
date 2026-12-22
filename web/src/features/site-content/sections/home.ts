import type { SectionDefinition, StatItem, TitledText } from '../site-content-types'

export type HomeContent = {
  banner: {
    eyebrow: string
    titleStrong: string
    titleLine1: string
    titleLine2: string
    checks: string[]
    primaryCta: string
    providerCta: string
  }
  stats: StatItem[]
  services: {
    eyebrow: string
    title: string
    highlight: string
    body: string
    items: (TitledText & { kicker: string })[]
  }
  vision: { eyebrow: string; title: string; body: string }
  steps: { eyebrow: string; title: string; items: string[] }
  partners: { eyebrow: string; title: string; items: string[] }
  testimonials: {
    eyebrow: string
    title: string
    items: { quote: string; name: string; role: string }[]
  }
}

export const homeSection: SectionDefinition<HomeContent> = {
  label: "Page d'accueil",
  description: 'Banniere, chiffres cles, services, vision, etapes, partenaires et temoignages.',
  previewPath: '/',
  defaults: {
    banner: {
      eyebrow: 'Services a domicile a Dakar',
      titleStrong: 'Services',
      titleLine1: 'a domicile',
      titleLine2: 'de confiance',
      checks: [
        'Profils verifies par notre equipe',
        'Reservations suivies de bout en bout',
        'Avis laisses apres chaque mission',
      ],
      primaryCta: 'Trouver un prestataire',
      providerCta: 'Devenir prestataire',
    },
    stats: [
      { value: '80', label: 'Prestataires inscrits' },
      { value: '14', label: 'Zones couvertes a Dakar' },
      { value: '1K+', label: 'Reservations visees' },
      { value: '4.8/5', label: 'Objectif satisfaction' },
    ],
    services: {
      eyebrow: 'Nos services',
      title: 'Une plateforme complete',
      highlight: ' pour reserver sereinement',
      body: 'Une experience simple qui combine recherche, verification, reservation et avis pour faciliter les prestations du quotidien.',
      items: [
        {
          kicker: 'Identite controlee',
          title: 'Profils verifies',
          body: 'Chaque prestataire peut etre controle et valide avant d’apparaitre dans la recherche publique.',
        },
        {
          kicker: 'Suivi en temps reel',
          title: 'Reservation claire',
          body: 'Les demandes suivent un statut simple pour savoir exactement ou en est la prestation.',
        },
        {
          kicker: 'Pres de chez vous',
          title: 'Recherche locale',
          body: 'Filtrez par zone, tarif, disponibilite et competence pour trouver la bonne personne rapidement.',
        },
        {
          kicker: 'Note sur 5',
          title: 'Avis apres mission',
          body: 'Les notes sont rattachees aux prestations terminees pour garder des retours utiles et fiables.',
        },
      ],
    },
    vision: {
      eyebrow: 'Vision',
      title: 'Structurer le marche local des services a domicile',
      body: 'Notre ambition est de rendre les prestations locales plus accessibles, plus transparentes et plus dignes pour chaque acteur : l’employeur gagne du temps, le prestataire gagne en visibilite, et l’administrateur garde un cadre clair pour valider, moderer et accompagner.',
    },
    steps: {
      eyebrow: 'Comment ca marche',
      title: 'Un parcours en quatre etapes',
      items: [
        'Cherchez un prestataire selon votre zone et votre besoin.',
        'Consultez son profil, son tarif, ses disponibilites et ses avis.',
        'Envoyez une demande de reservation et suivez son statut.',
        'Notez la prestation une fois la mission terminee.',
      ],
    },
    partners: {
      eyebrow: 'Nos partenaires',
      title: 'Un reseau local qui grandit',
      items: ['Dakar Services', 'Teranga RH', 'Maison Pro', 'Djom App', 'Sunu Work', 'Baobab Care'],
    },
    testimonials: {
      eyebrow: 'Temoignages',
      title: 'Ce que les premiers utilisateurs recherchent',
      items: [
        {
          quote: 'J’ai pu trouver une aide fiable pour la maison sans passer par dix appels.',
          name: 'Aissatou',
          role: 'Employeure a Mermoz',
        },
        {
          quote: 'Le suivi des demandes rend les missions beaucoup plus simples a organiser.',
          name: 'Mamadou',
          role: 'Prestataire a Grand Yoff',
        },
        {
          quote: 'Les profils avec avis aident a choisir avec plus de confiance.',
          name: 'Fatou',
          role: 'Employeure a Plateau',
        },
      ],
    },
  },
  fields: [
    {
      kind: 'group',
      key: 'banner',
      label: 'Banniere',
      fields: [
        { kind: 'text', key: 'eyebrow', label: 'Sur-titre' },
        { kind: 'text', key: 'titleStrong', label: 'Titre (mot en gras)' },
        { kind: 'text', key: 'titleLine1', label: 'Titre (2e ligne)' },
        { kind: 'text', key: 'titleLine2', label: 'Titre (3e ligne)' },
        { kind: 'textList', key: 'checks', label: 'Points forts', itemLabel: 'Point fort' },
        { kind: 'text', key: 'primaryCta', label: 'Bouton principal' },
        { kind: 'text', key: 'providerCta', label: 'Bouton « Devenir prestataire »' },
      ],
    },
    {
      kind: 'list',
      key: 'stats',
      label: 'Chiffres cles',
      itemLabel: 'Chiffre',
      fields: [
        { kind: 'text', key: 'value', label: 'Valeur' },
        { kind: 'text', key: 'label', label: 'Libelle' },
      ],
    },
    {
      kind: 'group',
      key: 'services',
      label: 'Nos services',
      fields: [
        { kind: 'text', key: 'eyebrow', label: 'Sur-titre' },
        { kind: 'text', key: 'title', label: 'Titre' },
        { kind: 'text', key: 'highlight', label: 'Suite du titre (en couleur)' },
        { kind: 'text', key: 'body', label: 'Texte', multiline: true },
        {
          kind: 'list',
          key: 'items',
          label: 'Etapes',
          itemLabel: 'Etape',
          fields: [
            { kind: 'text', key: 'kicker', label: 'Sur-titre (affiche apres le numero)' },
            { kind: 'text', key: 'title', label: 'Titre' },
            { kind: 'text', key: 'body', label: 'Texte', multiline: true },
          ],
        },
      ],
    },
    {
      kind: 'group',
      key: 'vision',
      label: 'Vision',
      fields: [
        { kind: 'text', key: 'eyebrow', label: 'Sur-titre' },
        { kind: 'text', key: 'title', label: 'Titre' },
        { kind: 'text', key: 'body', label: 'Texte', multiline: true },
      ],
    },
    {
      kind: 'group',
      key: 'steps',
      label: 'Comment ca marche',
      fields: [
        { kind: 'text', key: 'eyebrow', label: 'Sur-titre' },
        { kind: 'text', key: 'title', label: 'Titre' },
        { kind: 'textList', key: 'items', label: 'Etapes', itemLabel: 'Etape', multiline: true },
      ],
    },
    {
      kind: 'group',
      key: 'partners',
      label: 'Partenaires',
      fields: [
        { kind: 'text', key: 'eyebrow', label: 'Sur-titre' },
        { kind: 'text', key: 'title', label: 'Titre' },
        { kind: 'textList', key: 'items', label: 'Partenaires', itemLabel: 'Partenaire' },
      ],
    },
    {
      kind: 'group',
      key: 'testimonials',
      label: 'Temoignages',
      fields: [
        { kind: 'text', key: 'eyebrow', label: 'Sur-titre' },
        { kind: 'text', key: 'title', label: 'Titre' },
        {
          kind: 'list',
          key: 'items',
          label: 'Temoignages',
          itemLabel: 'Temoignage',
          fields: [
            { kind: 'text', key: 'quote', label: 'Citation', multiline: true },
            { kind: 'text', key: 'name', label: 'Nom' },
            { kind: 'text', key: 'role', label: 'Role et quartier' },
          ],
        },
      ],
    },
  ],
}
