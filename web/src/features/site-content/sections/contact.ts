import type { SectionDefinition } from '../site-content-types'

type LabeledValue = { label: string; value: string }

export type ContactContent = {
  hero: { eyebrow: string; title: string; body: string }
  phone: LabeledValue
  email: LabeledValue
  address: LabeledValue
  form: { eyebrow: string; title: string }
}

export const contactSection: SectionDefinition<ContactContent> = {
  label: 'Page Contact',
  description: 'Presentation, coordonnees (telephone, email, adresse) et formulaire.',
  previewPath: '/contact',
  defaults: {
    hero: {
      eyebrow: 'Contact',
      title: 'Parlons de vos besoins de service',
      body: 'Une question, une demande de devis ou un besoin regulier ? Notre equipe vous accompagne pour trouver la bonne formule.',
    },
    phone: { label: 'Contactez-nous', value: '+221 765057312' },
    email: { label: 'Ecrivez-nous', value: 'niassecheikhou@gmail.com' },
    address: { label: 'Notre emplacement', value: 'Parcelles Assainies, Dakar, Senegal' },
    form: { eyebrow: 'Devis gratuit', title: 'Envoyez-nous un message' },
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
      ],
    },
    {
      kind: 'group',
      key: 'phone',
      label: 'Telephone',
      fields: [
        { kind: 'text', key: 'label', label: 'Libelle' },
        { kind: 'text', key: 'value', label: 'Numero', hint: 'Le lien d appel est cree automatiquement.' },
      ],
    },
    {
      kind: 'group',
      key: 'email',
      label: 'Email',
      fields: [
        { kind: 'text', key: 'label', label: 'Libelle' },
        { kind: 'text', key: 'value', label: 'Adresse email' },
      ],
    },
    {
      kind: 'group',
      key: 'address',
      label: 'Adresse',
      fields: [
        { kind: 'text', key: 'label', label: 'Libelle' },
        { kind: 'text', key: 'value', label: 'Adresse', hint: 'Utilisee aussi pour la carte de la page Contact.' },
      ],
    },
    {
      kind: 'group',
      key: 'form',
      label: 'Formulaire',
      fields: [
        { kind: 'text', key: 'eyebrow', label: 'Sur-titre' },
        { kind: 'text', key: 'title', label: 'Titre' },
      ],
    },
  ],
}
