import type { ContentObject, ContentValue } from './site-content-types'

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Modele vide d'un element de liste : memes champs que l'exemple, textes vides. */
export function blankLike(template: ContentValue): ContentValue {
  if (typeof template === 'string') return ''
  if (Array.isArray(template)) return []
  return Object.fromEntries(Object.entries(template).map(([key, value]) => [key, blankLike(value)]))
}

function mergeValue(fallback: ContentValue, stored: unknown): ContentValue {
  if (typeof fallback === 'string') {
    return typeof stored === 'string' ? stored : fallback
  }
  if (Array.isArray(fallback)) {
    if (!Array.isArray(stored)) return fallback
    const template = fallback[0]
    if (template === undefined) return fallback
    // Chaque element enregistre est complete par un modele vide (et non par les textes par defaut).
    return stored.map((item) => mergeValue(blankLike(template), item))
  }
  const source = isObject(stored) ? stored : {}
  const merged: ContentObject = {}
  for (const [key, value] of Object.entries(fallback)) {
    merged[key] = mergeValue(value, source[key])
  }
  return merged
}

/**
 * Contenu affiche = contenu enregistre, complete par les textes par defaut.
 * Seuls les champs connus sont repris et un champ manquant ou mal forme garde sa valeur par
 * defaut : une section enregistree avant l'ajout d'un champ reste donc toujours complete.
 */
export function mergeWithDefaults<T extends ContentObject>(defaults: T, stored: unknown): T {
  // Le resultat a exactement la forme de `defaults` (memes cles, memes types) : la conversion est sure.
  return mergeValue(defaults, stored) as T
}
