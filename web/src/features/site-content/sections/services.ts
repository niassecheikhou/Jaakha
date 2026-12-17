import type { SectionDefinition, TitledText } from '../site-content-types'

export type ServiceOffer = TitledText & { code: string; actionLabel: string; href: string }

export type ServicesContent = {
  hero: { eyebrow: string; title: string; body: string; primaryCta: string; secondaryCta: string }
  offers: { eyebrow: string; title: string; body: string; items: ServiceOffer[] }
  values: { eyebrow: string; title: string; items: TitledText[] }
  mission: { eyebrow: string; title: string; items: string[] }
  vision: { eyebrow: string; title: string; body: string }
}

export const servicesSection: SectionDefinition<ServicesContent> = {
  label: 'Page Nos services',
  description: 'Presentation, offres, valeurs, mission et vision.',
  previewPath: '/services',
  defaults: {
    hero: {
      eyebrow: 'Nos services',
      title: 'Des prestations propres, claires et faciles a reserver',
      body: 'Jaankha accompagne les employeurs, les femmes de menage et les espaces professionnels avec des offres simples: missions journalieres, suivi mensuel, nettoyage specialise et services d entretien.',
      primaryCta: 'Reserver un prestataire',
      secondaryCta: 'Creer un compte',
    },
    offers: {
      eyebrow: 'Offres',
      title: 'Une offre pour chaque besoin',
      body: 'Du domicile aux espaces professionnels, Jaankha organise la demande et le suivi.',
      items: [
        {
          code: 'JOB',
          title: "Offres d'emplois aux femmes de menage",
          body: 'Jaankha aide les femmes de menage a gagner en visibilite, recevoir des demandes et construire une reputation local.',
          actionLabel: 'Creer un profil',
          href: '/register',
        },
        {
          code: 'DOM',
          title: 'Reservation journaliere ou mensuelle',
          body: 'Les employeurs peuvent reserver une femme de menage selon leur besoin: intervention ponctuelle, suivi regulier ou accompagnement mensuel.',
          actionLabel: 'Voir les prestataires',
          href: '/providers',
        },
        {
          code: 'BUR',
          title: 'Nettoyage de bureaux et surfaces commerciales',
          body: 'Des prestations adaptees aux espaces professionnels, commerces, agences et bureaux qui ont besoin de proprete constante.',
          actionLabel: 'Reference service',
          href: '#',
        },
        {
          code: 'IMM',
          title: "Nettoyage des parties communes d'immeuble",
          body: 'Organisation de prestations pour halls, escaliers, couloirs, paliers et zones partagees dans les immeubles.',
          actionLabel: 'Reference service',
          href: '#',
        },
        {
          code: '4D',
          title: 'Desinsectisation - Desinfection - Deratisation - Dereptilisation',
          body: 'Des services specialises pour assainir les lieux, proteger les occupants et traiter les nuisibles de maniere encadree.',
          actionLabel: 'Reference service',
          href: '#',
        },
      ],
    },
    values: {
      eyebrow: 'Valeurs',
      title: 'Ce qui guide nos services',
      items: [
        { title: 'Confiance', body: 'Des profils lisibles, des comptes verifies et des statuts clairs pour rassurer chaque employeur.' },
        { title: 'Dignite', body: 'Valoriser les femmes de menage et les prestataires en donnant plus de visibilite a leur travail.' },
        { title: 'Regularite', body: 'Faciliter les missions recurrentes, les reservations mensuelles et le suivi dans la duree.' },
        {
          title: 'Proximite',
          body: 'Mettre en avant des services adaptes aux besoins quotidiens des familles, immeubles et entreprises a Dakar.',
        },
      ],
    },
    mission: {
      eyebrow: 'Mission',
      title: 'Structurer les services de menage et d entretien',
      items: [
        'Connecter les employeurs a des prestataires fiables pour les besoins domestiques et professionnels.',
        'Creer des opportunites de travail visibles et structurees pour les femmes de menage.',
        'Simplifier la reservation, le suivi et la validation des prestations.',
      ],
    },
    vision: {
      eyebrow: 'Vision',
      title: 'Devenir la reference locale des services fiables',
      body: 'Notre vision est de rendre les services de menage, de nettoyage et d assainissement plus accessibles, mieux organises et plus respectueux du travail des prestataires.',
    },
  },
  fields: [
    {
      kind: 'group',
      key: 'hero',
      label: 'Presentation',
      fields: [
        { kind: 'text', key: 'eyebrow', label: 'Sur-titre' },
        { kind: 'text', key: 'title', label: 'Titre' },
        { kind: 'text', key: 'body', label: 'Texte', multiline: true },
        { kind: 'text', key: 'primaryCta', label: 'Bouton 1 (vers les prestataires)' },
        { kind: 'text', key: 'secondaryCta', label: "Bouton 2 (vers l'inscription)" },
      ],
    },
    {
      kind: 'group',
      key: 'offers',
      label: 'Section « Offres »',
      fields: [
        { kind: 'text', key: 'eyebrow', label: 'Sur-titre' },
        { kind: 'text', key: 'title', label: 'Titre' },
        { kind: 'text', key: 'body', label: 'Texte', multiline: true },
        {
          kind: 'list',
          key: 'items',
          label: 'Offres',
          itemLabel: 'Offre',
          fields: [
            { kind: 'text', key: 'code', label: 'Pastille (2 a 4 caracteres)' },
            { kind: 'text', key: 'title', label: 'Titre' },
            { kind: 'text', key: 'body', label: 'Texte', multiline: true },
            { kind: 'text', key: 'actionLabel', label: 'Texte du lien' },
            {
              kind: 'text',
              key: 'href',
              label: 'Destination du lien',
              hint: 'Page du site (/providers, /register...), adresse https://..., ou # pour aucun lien.',
            },
          ],
        },
      ],
    },
    {
      kind: 'group',
      key: 'values',
      label: 'Section « Valeurs »',
      fields: [
        { kind: 'text', key: 'eyebrow', label: 'Sur-titre' },
        { kind: 'text', key: 'title', label: 'Titre' },
        {
          kind: 'list',
          key: 'items',
          label: 'Valeurs',
          itemLabel: 'Valeur',
          fields: [
            { kind: 'text', key: 'title', label: 'Titre' },
            { kind: 'text', key: 'body', label: 'Texte', multiline: true },
          ],
        },
      ],
    },
    {
      kind: 'group',
      key: 'mission',
      label: 'Section « Mission »',
      fields: [
        { kind: 'text', key: 'eyebrow', label: 'Sur-titre' },
        { kind: 'text', key: 'title', label: 'Titre' },
        { kind: 'textList', key: 'items', label: 'Points de la mission', itemLabel: 'Point', multiline: true },
      ],
    },
    {
      kind: 'group',
      key: 'vision',
      label: 'Section « Vision »',
      fields: [
        { kind: 'text', key: 'eyebrow', label: 'Sur-titre' },
        { kind: 'text', key: 'title', label: 'Titre' },
        { kind: 'text', key: 'body', label: 'Texte', multiline: true },
      ],
    },
  ],
}
