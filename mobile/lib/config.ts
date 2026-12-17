import Constants from 'expo-constants'
import { Platform } from 'react-native'

// Adresse de l'API (terminee par /api).
// 1. EXPO_PUBLIC_API_BASE_URL si elle est definie (voir .env.example) ;
// 2. sinon, en developpement, l'ordinateur qui sert l'application (Expo Go sur le meme Wi-Fi), port 8080 ;
// 3. sinon http://localhost:8080/api (navigateur ou simulateur iOS sur la meme machine).
function resolveApiBaseUrl() {
  const fromEnv = process.env.EXPO_PUBLIC_API_BASE_URL?.trim()
  if (fromEnv) {
    return fromEnv.replace(/\/+$/, '')
  }
  const hostUri = Constants.expoConfig?.hostUri
  const host = hostUri?.split(':')[0]
  if (host && Platform.OS !== 'web') {
    return `http://${host}:8080/api`
  }
  return 'http://localhost:8080/api'
}

export const API_BASE_URL = resolveApiBaseUrl()

// Origine de l'API (sans /api) : les chemins de fichiers renvoyes par le backend
// (/uploads/..., /api/account/me/identity-photo) sont resolus depuis cette origine.
export const API_ORIGIN = API_BASE_URL.replace(/\/api$/, '')

export function resolveMediaUrl(path: string | null | undefined) {
  if (!path) {
    return null
  }
  if (/^https?:\/\//i.test(path) || path.startsWith('file:') || path.startsWith('blob:') || path.startsWith('data:')) {
    return path
  }
  return `${API_ORIGIN}${path.startsWith('/') ? '' : '/'}${path}`
}

// Duree d'inactivite avant deconnexion (identique au backend : app.auth.idle-timeout-minutes).
export const IDLE_TIMEOUT_MS = 30 * 60 * 1000

// Au-dela de cette duree sans interaction, une requete est un rafraichissement automatique :
// elle est signalee au backend (X-Background-Refresh) et ne prolonge pas la session.
export const BACKGROUND_THRESHOLD_MS = 60 * 1000
