import { useEffect } from 'react'
import { authApi } from '../../services/api'
import { getLastActivity, IDLE_TIMEOUT_MS, markActivity, SESSION_EXPIRED_EVENT } from '../../utils/activity'

const ACTIVITY_EVENTS = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart', 'wheel'] as const
const CHECK_INTERVAL_MS = 15 * 1000
// Sans requete, une activite locale (ex. saisie d'un long formulaire) est signalee au serveur
// toutes les 5 minutes pour que la session ne soit pas consideree inactive.
const HEARTBEAT_INTERVAL_MS = 5 * 60 * 1000

// Deconnexion automatique apres 30 minutes sans aucune action, et deconnexion quand le serveur
// signale une session expiree. onExpire recoit le message a afficher sur la page de connexion.
export function useIdleLogout(enabled: boolean, onExpire: (message: string) => void) {
  useEffect(() => {
    if (!enabled) {
      return
    }
    markActivity()
    let lastMark = 0
    let lastHeartbeat = Date.now()

    function handleActivity() {
      const now = Date.now()
      // Ecriture limitee a une fois par seconde (mousemove est tres frequent).
      if (now - lastMark > 1000) {
        lastMark = now
        markActivity(now)
      }
    }

    const interval = window.setInterval(() => {
      const now = Date.now()
      const idleFor = now - getLastActivity()
      if (idleFor >= IDLE_TIMEOUT_MS) {
        onExpire('Tu as ete deconnecte apres 30 minutes d\'inactivite. Connecte-toi a nouveau.')
        return
      }
      if (idleFor < CHECK_INTERVAL_MS * 2 && now - lastHeartbeat >= HEARTBEAT_INTERVAL_MS) {
        lastHeartbeat = now
        void authApi.me().catch(() => undefined)
      }
    }, CHECK_INTERVAL_MS)

    function handleExpired(event: Event) {
      const message = (event as CustomEvent<string>).detail
      onExpire(message || 'Ta session a expire. Connecte-toi a nouveau.')
    }

    ACTIVITY_EVENTS.forEach((name) => window.addEventListener(name, handleActivity, { passive: true }))
    window.addEventListener(SESSION_EXPIRED_EVENT, handleExpired)
    return () => {
      window.clearInterval(interval)
      ACTIVITY_EVENTS.forEach((name) => window.removeEventListener(name, handleActivity))
      window.removeEventListener(SESSION_EXPIRED_EVENT, handleExpired)
    }
  }, [enabled, onExpire])
}
