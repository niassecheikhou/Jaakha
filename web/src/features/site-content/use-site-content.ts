import { useQuery } from '@tanstack/react-query'
import { siteContentApi } from '../../services/api'
import { mergeWithDefaults } from './site-content-merge'
import { siteSections, type SiteContentMap, type SiteSectionKey } from './site-content-registry'

export const SITE_CONTENT_QUERY_KEY = ['site-content'] as const

/** Contenu enregistre de toutes les sections (une seule requete partagee par toutes les pages). */
export function useStoredSiteContent() {
  return useQuery({
    queryKey: SITE_CONTENT_QUERY_KEY,
    queryFn: siteContentApi.findAll,
    staleTime: 60_000,
  })
}

/**
 * Contenu d'une section pret a afficher : textes enregistres par le super administrateur,
 * completes par les textes par defaut. Pendant le chargement ou si l'API est injoignable,
 * la page s'affiche directement avec les textes par defaut.
 */
export function useSiteContent<K extends SiteSectionKey>(section: K): SiteContentMap[K] {
  const { data } = useStoredSiteContent()
  return mergeWithDefaults(siteSections[section].defaults, data?.[section])
}
