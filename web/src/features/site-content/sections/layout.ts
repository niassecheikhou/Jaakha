import type { SectionDefinition } from '../site-content-types'

export type LayoutContent = {
  header: { contactPrompt: string; contactLabel: string }
  footer: { tagline: string; copyright: string; country: string; city: string }
}

export const layoutSection: SectionDefinition<LayoutContent> = {
  label: 'En-tete et pied de page',
  description: 'Textes communs a toutes les pages.',
  previewPath: '/',
  defaults: {
    header: { contactPrompt: 'Une question ?', contactLabel: 'Contactez-nous' },
    footer: {
      tagline: 'Votre partenaire pour des services a domicile fiables au Senegal.',
      copyright: '© 2026 Jaankha. Tous droits reserves.',
      country: 'SN\u00a0 Senegal',
      city: 'DKR\u00a0 Dakar',
    },
  },
  fields: [
    {
      kind: 'group',
      key: 'header',
      label: 'En-tete',
      fields: [
        { kind: 'text', key: 'contactPrompt', label: 'Bloc contact : question' },
        { kind: 'text', key: 'contactLabel', label: 'Bloc contact : lien' },
      ],
    },
    {
      kind: 'group',
      key: 'footer',
      label: 'Pied de page',
      fields: [
        { kind: 'text', key: 'tagline', label: 'Phrase de presentation', multiline: true },
        { kind: 'text', key: 'copyright', label: 'Mention de copyright' },
        { kind: 'text', key: 'country', label: 'Pays' },
        { kind: 'text', key: 'city', label: 'Ville' },
      ],
    },
  ],
}
