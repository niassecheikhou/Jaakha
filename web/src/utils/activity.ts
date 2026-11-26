// Suivi de l'activite de l'utilisateur (souris, clavier, toucher, defilement), partage entre les
// onglets via localStorage. Sert a la deconnexion automatique apres une periode d'inactivite.

// Duree d'inactivite avant deconnexion (identique au backend : app.auth.idle-timeout-minutes).
export const IDLE_TIMEOUT_MS = 30 * 60 * 1000

// Au-dela de cette duree sans interaction, une requete est consideree comme un rafraichissement
// automatique : elle ne prolonge pas la session cote serveur.
export const BACKGROUND_THRESHOLD_MS = 60 * 1000

const ACTIVITY_KEY = 'jaankha.auth.lastActivity'
const NOTICE_KEY = 'jaankha.auth.notice'

let memoryLastActivity = Date.now()

export function markActivity(now = Date.now()) {
  memoryLastActivity = now
  try {
    localStorage.setItem(ACTIVITY_KEY, String(now))
  } catch {
    // Stockage indisponible : la valeur en memoire suffit pour cet onglet.
  }
}

export function getLastActivity() {
  try {
    const stored = Number(localStorage.getItem(ACTIVITY_KEY))
    if (Number.isFinite(stored) && stored > memoryLastActivity) {
      return stored
    }
  } catch {
    // Stockage indisponible.
  }
  return memoryLastActivity
}

export function isBackgroundRequest(now = Date.now()) {
  return now - getLastActivity() > BACKGROUND_THRESHOLD_MS
}

// Message affiche sur la page de connexion apres une deconnexion automatique.
export function setAuthNotice(message: string) {
  try {
    sessionStorage.setItem(NOTICE_KEY, message)
  } catch {
    // Stockage indisponible : le message n'est simplement pas affiche.
  }
}

export function takeAuthNotice() {
  try {
    const message = sessionStorage.getItem(NOTICE_KEY)
    sessionStorage.removeItem(NOTICE_KEY)
    return message
  } catch {
    return null
  }
}

// Evenement emis quand le serveur signale une session expiree (401 sur une requete authentifiee).
export const SESSION_EXPIRED_EVENT = 'jaankha:session-expired'
