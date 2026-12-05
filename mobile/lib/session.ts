import * as SecureStore from 'expo-secure-store'
import { Platform } from 'react-native'
import { BACKGROUND_THRESHOLD_MS } from './config'
import type { User } from './types'

// Session de l'application : le jeton est garde en memoire pour les requetes et persiste
// dans le stockage chiffre du telephone (Keychain / Keystore). Sur le web, localStorage.

const TOKEN_KEY = 'jaankha.auth.token'
const USER_KEY = 'jaankha.auth.user'

let currentToken: string | null = null
let lastActivity = Date.now()

async function readItem(key: string) {
  if (Platform.OS === 'web') {
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  }
  return SecureStore.getItemAsync(key)
}

async function writeItem(key: string, value: string) {
  if (Platform.OS === 'web') {
    try {
      localStorage.setItem(key, value)
    } catch {
      // Stockage indisponible : la session reste en memoire.
    }
    return
  }
  await SecureStore.setItemAsync(key, value)
}

async function deleteItem(key: string) {
  if (Platform.OS === 'web') {
    try {
      localStorage.removeItem(key)
    } catch {
      // Stockage indisponible.
    }
    return
  }
  await SecureStore.deleteItemAsync(key)
}

export function getToken() {
  return currentToken
}

export async function loadStoredSession() {
  try {
    const [token, rawUser] = await Promise.all([readItem(TOKEN_KEY), readItem(USER_KEY)])
    if (!token || !rawUser) {
      return null
    }
    currentToken = token
    return { token, user: JSON.parse(rawUser) as User }
  } catch {
    await clearSession()
    return null
  }
}

export async function saveSession(token: string, user: User) {
  currentToken = token
  await Promise.all([writeItem(TOKEN_KEY, token), writeItem(USER_KEY, JSON.stringify(user))])
}

export async function saveUser(user: User) {
  await writeItem(USER_KEY, JSON.stringify(user))
}

export async function clearSession() {
  currentToken = null
  await Promise.all([deleteItem(TOKEN_KEY), deleteItem(USER_KEY)])
}

// Suivi de l'activite (toucher, saisie) pour la deconnexion apres 30 minutes d'inactivite.
export function markActivity(now = Date.now()) {
  lastActivity = now
}

export function getLastActivity() {
  return lastActivity
}

export function isBackgroundRequest(now = Date.now()) {
  return now - lastActivity > BACKGROUND_THRESHOLD_MS
}

// Appele quand le serveur refuse la session (401) : enregistre par AuthProvider.
let unauthorizedHandler: ((message?: string) => void) | null = null

export function setUnauthorizedHandler(handler: ((message?: string) => void) | null) {
  unauthorizedHandler = handler
}

export function notifyUnauthorized(message?: string) {
  unauthorizedHandler?.(message)
}
