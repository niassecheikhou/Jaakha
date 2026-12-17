import type { SectionDefinition, StatItem, TitledText } from '../site-content-types'

export type AboutContent = {
  hero: { title: string; highlight: string; body: string }
  stats: StatItem[]
  mission: {
    pill: string
    title: string
    body: string
    items: TitledText[]
    cardCode: string
    cardTitle: string
    cardBody: string
  }
  values: { title: string; body: string; items: (TitledText & { icon: string })[] }
  journey: { title: string; body: string; items: (TitledText & { year: string })[] }
  cta: { title: string; body: string; primaryCta: string; secondaryCta: string }
}

export const aboutSection: SectionDefinition<AboutContent> = {
  label: 'Page A propos',
  description: 'Presentation, chiffres cles, missions, valeurs, parcours et appel a l action.',
  previewPath: '/about',
  defaults: {
    hero: {
      title: 'Des services fiables',
      highlight: ' pour Dakar',
      body: 'Jaankha est une plateforme locale qui connecte les familles, employeurs et prestataires de services a domicile. Notre mission est de rendre la recherche, la reservation et le suivi plus simples, plus transparents et plus humains.',
    },
    stats: [
      { value: '500+', label: 'Prestataires vises' },
      { value: '14', label: 'Zones de Dakar' },
      { value: '1', label: 'Ville couverte' },
      { value: '4,8/5', label: 'Objectif qualite' },
    ],
    mission: {
      pill: 'Nos missions',
      title: 'Organiser les services a domicile a Dakar',
      body: 'Nous croyons que chaque famille merite de trouver une aide fiable sans perdre du temps, et que chaque prestataire serieux merite une meilleure visibilite. Jaankha rassemble les profils, les demandes et les avis dans un parcours simple.',
      items: [
        { title: 'Acces simple', body: 'Aider les familles dakaroises a trouver rapidement des prestataires fiables.' },
        { title: 'Suivi clair', body: "Permettre a chaque demande de reservation d'avoir un statut lisible." },
        { title: 'Profils verifies', body: 'Donner plus de confiance grace a la validation des comptes et des dossiers.' },
      ],
      cardCode: 'DKR',
      cardTitle: 'Dakar uniquement',
      cardBody: 'Plateforme locale',
    },
    values: {
      title: 'Nos valeurs',
      body: 'Les principes qui guident chaque reservation sur Jaankha.',
      items: [
        { icon: 'CO', title: 'Confiance', body: 'Des profils controles, des avis rattaches aux missions et des statuts transparents.' },
        { icon: 'DK', title: 'Proximite', body: 'Une plateforme pensee pour les besoins concrets des quartiers de Dakar.' },
        { icon: 'CL', title: 'Clarite', body: 'Des informations simples pour choisir, reserver et suivre chaque prestation.' },
        { icon: 'DI', title: 'Dignite', body: 'Valoriser le travail local et donner plus de visibilite aux prestataires.' },
      ],
    },
    journey: {
      title: 'Notre parcours',
      body: 'L evolution de Jaankha, ancree a Dakar.',
      items: [
        {
          year: '2024',
          title: 'Naissance de l idee',
          body: 'Jaankha part d un besoin local: rendre les services a domicile plus fiables a Dakar.',
        },
        {
          year: '2025',
          title: 'Construction du reseau',
          body: 'Structuration des profils prestataires, des reservations et du processus de validation.',
        },
        {
          year: '2026',
          title: 'Plateforme a Dakar',
          body: 'Lancement d une experience web pour connecter employeurs et prestataires dans Dakar.',
        },
      ],
    },
    cta: {
      title: 'Pret a trouver un prestataire de confiance ?',
      body: 'Explorez les profils disponibles a Dakar et envoyez votre demande en quelques clics.',
      primaryCta: 'Trouver un prestataire',
      secondaryCta: 'Creer mon compte',
    },
  },
  fields: [
    {
      kind: 'group',
      key: 'hero',
      label: 'Presentation',
      fields: [
        { kind: 'text', key: 'title', label: 'Titre' },
        { kind: 'text', key: 'highlight', label: 'Suite du titre (en couleur)' },
        { kind: 'text', key: 'body', label: 'Texte', multiline: true },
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
      key: 'mission',
      label: 'Section « Nos missions »',
      fields: [
        { kind: 'text', key: 'pill', label: 'Etiquette' },
        { kind: 'text', key: 'title', label: 'Titre' },
        { kind: 'text', key: 'body', label: 'Texte', multiline: true },
        {
          kind: 'list',
          key: 'items',
          label: 'Missions',
          itemLabel: 'Mission',
          fields: [
            { kind: 'text', key: 'title', label: 'Titre' },
            { kind: 'text', key: 'body', label: 'Texte', multiline: true },
          ],
        },
        { kind: 'text', key: 'cardCode', label: 'Carte flottante : pastille' },
        { kind: 'text', key: 'cardTitle', label: 'Carte flottante : titre' },
        { kind: 'text', key: 'cardBody', label: 'Carte flottante : texte' },
      ],
    },
    {
      kind: 'group',
      key: 'values',
      label: 'Section « Nos valeurs »',
      fields: [
        { kind: 'text', key: 'title', label: 'Titre' },
        { kind: 'text', key: 'body', label: 'Texte' },
        {
          kind: 'list',
          key: 'items',
          label: 'Valeurs',
          itemLabel: 'Valeur',
          fields: [
            { kind: 'text', key: 'icon', label: 'Pastille (2 a 4 caracteres)' },
            { kind: 'text', key: 'title', label: 'Titre' },
            { kind: 'text', key: 'body', label: 'Texte', multiline: true },
          ],
        },
      ],
    },
    {
      kind: 'group',
      key: 'journey',
      label: 'Section « Notre parcours »',
      fields: [
        { kind: 'text', key: 'title', label: 'Titre' },
        { kind: 'text', key: 'body', label: 'Texte' },
        {
          kind: 'list',
          key: 'items',
          label: 'Etapes du parcours',
          itemLabel: 'Etape',
          fields: [
            { kind: 'text', key: 'year', label: 'Annee' },
            { kind: 'text', key: 'title', label: 'Titre' },
            { kind: 'text', key: 'body', label: 'Texte', multiline: true },
          ],
        },
      ],
    },
    {
      kind: 'group',
      key: 'cta',
      label: "Appel a l'action (bas de page)",
      fields: [
        { kind: 'text', key: 'title', label: 'Titre' },
        { kind: 'text', key: 'body', label: 'Texte', multiline: true },
        { kind: 'text', key: 'primaryCta', label: 'Bouton 1 (vers les prestataires)' },
        { kind: 'text', key: 'secondaryCta', label: "Bouton 2 (vers l'inscription)" },
      ],
    },
  ],
}
