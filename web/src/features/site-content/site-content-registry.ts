import { aboutSection, type AboutContent } from './sections/about'
import { contactSection, type ContactContent } from './sections/contact'
import { homeSection, type HomeContent } from './sections/home'
import { layoutSection, type LayoutContent } from './sections/layout'
import { servicesSection, type ServicesContent } from './sections/services'
import type { SectionDefinition } from './site-content-types'

/** Contenu de chaque section editable, indexe par la cle utilisee par l'API (SiteSection cote backend). */
export type SiteContentMap = {
  home: HomeContent
  about: AboutContent
  services: ServicesContent
  contact: ContactContent
  layout: LayoutContent
}

export type SiteSectionKey = keyof SiteContentMap

/**
 * Registre des sections : pour rendre une nouvelle section editable, on ajoute son fichier dans
 * sections/ et une ligne ici (et sa cle dans SiteSection cote backend). L'editeur et le hook de
 * lecture n'ont pas a etre modifies.
 */
export const siteSections: { [K in SiteSectionKey]: SectionDefinition<SiteContentMap[K]> } = {
  home: homeSection,
  about: aboutSection,
  services: servicesSection,
  contact: contactSection,
  layout: layoutSection,
}

export const siteSectionKeys = Object.keys(siteSections) as SiteSectionKey[]

export function isSiteSectionKey(value: string): value is SiteSectionKey {
  return Object.hasOwn(siteSections, value)
}
