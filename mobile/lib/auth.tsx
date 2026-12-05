import { useQueryClient } from '@tanstack/react-query'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AppState } from 'react-native'
import { authApi } from './api'
import { IDLE_TIMEOUT_MS } from './config'
import {
  clearSession,
  getLastActivity,
  getToken,
  loadStoredSession,
  markActivity,
  saveSession,
  saveUser,
  setUnauthorizedHandler,
} from './session'
import type { LoginPayload, RegisterPayload, User } from './types'

type AuthContextValue = {
  // false tant que la session enregistree sur le telephone n'a pas ete relue.
  ready: boolean
  user: User | null
  // Message affiche sur l'ecran de connexion apres une deconnexion automatique.
  notice: string | null
  login: (payload: LoginPayload) => Promise<User>
  register: (payload: RegisterPayload) => Promise<User>
  logout: () => Promise<void>
  refreshUser: (user: User) => void
  clearNotice: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

const CHECK_INTERVAL_MS = 15 * 1000
// Sans requete, une activite locale (saisie d'un long formulaire) est signalee au serveur
// toutes les 5 minutes pour que la session ne soit pas consideree inactive.
const HEARTBEAT_INTERVAL_MS = 5 * 60 * 1000
const IDLE_MESSAGE = "Tu as ete deconnecte apres 30 minutes d'inactivite. Connecte-toi a nouveau."

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [ready, setReady] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const expiring = useRef(false)

  const endSession = useCallback(async (message: string | null, callServer: boolean) => {
    if (callServer && getToken()) {
      await authApi.logout()
    }
    await clearSession()
    queryClient.clear()
    setUser(null)
    setNotice(message)
  }, [queryClient])

  // Au demarrage : relit la session du telephone puis le compte cote serveur (role et statut a jour).
  useEffect(() => {
    let cancelled = false
    void (async () => {
      const stored = await loadStoredSession()
      if (cancelled) {
        return
      }
      if (stored) {
        setUser(stored.user)
        markActivity()
        authApi.me()
          .then((freshUser) => {
            if (!cancelled && getToken()) {
              setUser(freshUser)
              void saveUser(freshUser)
            }
          })
          .catch(() => undefined)
      }
      setReady(true)
    })()
    return () => {
      cancelled = true
    }
  }, [])

  // Session refusee par le serveur (expiree, inactive ou supprimee) : retour a la connexion.
  useEffect(() => {
    setUnauthorizedHandler((message) => {
      if (expiring.current || !getToken()) {
        return
      }
      expiring.current = true
      void endSession(message || 'Ta session a expire. Connecte-toi a nouveau.', false).finally(() => {
        expiring.current = false
      })
    })
    return () => setUnauthorizedHandler(null)
  }, [endSession])

  // Deconnexion apres 30 minutes sans action, y compris quand l'application revient au premier plan.
  useEffect(() => {
    if (!user) {
      return
    }
    let lastHeartbeat = Date.now()
    function check() {
      const now = Date.now()
      const idleFor = now - getLastActivity()
      if (idleFor >= IDLE_TIMEOUT_MS) {
        void endSession(IDLE_MESSAGE, true)
        return
      }
      if (idleFor < CHECK_INTERVAL_MS * 2 && now - lastHeartbeat >= HEARTBEAT_INTERVAL_MS) {
        lastHeartbeat = now
        void authApi.me().catch(() => undefined)
      }
    }
    const interval = setInterval(check, CHECK_INTERVAL_MS)
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        check()
      }
    })
    return () => {
      clearInterval(interval)
      subscription.remove()
    }
  }, [endSession, user])

  const login = useCallback(async (payload: LoginPayload) => {
    const response = await authApi.login(payload)
    await saveSession(response.token, response.user)
    markActivity()
    setNotice(null)
    setUser(response.user)
    return response.user
  }, [])

  const register = useCallback(async (payload: RegisterPayload) => {
    const response = await authApi.register(payload)
    await saveSession(response.token, response.user)
    markActivity()
    setNotice(null)
    setUser(response.user)
    return response.user
  }, [])

  const logout = useCallback(() => endSession(null, true), [endSession])

  const refreshUser = useCallback((freshUser: User) => {
    if (getToken()) {
      setUser(freshUser)
      void saveUser(freshUser)
    }
  }, [])

  const clearNotice = useCallback(() => setNotice(null), [])

  const value = useMemo(
    () => ({ ready, user, notice, login, register, logout, refreshUser, clearNotice }),
    [clearNotice, login, logout, notice, ready, refreshUser, register, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth doit etre utilise dans AuthProvider.')
  }
  return context
}
