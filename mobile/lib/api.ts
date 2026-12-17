import axios, { AxiosError } from 'axios'
import { API_BASE_URL } from './config'
import type { PickedImage } from './image-picker'
import { getToken, isBackgroundRequest, notifyUnauthorized } from './session'
import type {
  AccountProfile,
  AccountProfilePayload,
  AdminBookingPayload,
  AdminCreateUserPayload,
  ApiError,
  AuditLog,
  AuditLogFilters,
  AuthResponse,
  Booking,
  BookingStatus,
  ContactMessage,
  ContactMessagePayload,
  IdentityPhotosResponse,
  IdentitySide,
  LoginPayload,
  MessageResponse,
  Notification,
  PhotoUploadResponse,
  ProviderProfile,
  ProviderProfilePayload,
  ProviderStatus,
  RegisterPayload,
  Review,
  ReviewPayload,
  User,
} from './types'

// Formulaires d'authentification : un 401 y signifie "identifiants refuses", pas "session expiree".
const AUTH_FORM_URL = /\/auth\/(login|register|logout|forgot-password|reset-password)$/

export const api = axios.create({ baseURL: API_BASE_URL, timeout: 20_000 })

function authHeaders(): Record<string, string> {
  const token = getToken()
  if (!token) {
    return {}
  }
  const headers: Record<string, string> = { Authorization: `Bearer ${token}` }
  // Sans interaction recente, la requete est un rafraichissement automatique : elle ne doit pas
  // prolonger la session (deconnexion apres 30 minutes d'inactivite).
  if (isBackgroundRequest()) {
    headers['X-Background-Refresh'] = 'true'
  }
  return headers
}

api.interceptors.request.use((config) => {
  Object.entries(authHeaders()).forEach(([name, value]) => config.headers.set(name, value))
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiError>) => {
    const hadSession = Boolean(error.config?.headers?.Authorization)
    if (error.response?.status === 401 && hadSession && !AUTH_FORM_URL.test(error.config?.url ?? '')) {
      notifyUnauthorized(error.response.data?.message)
    }
    return Promise.reject(error)
  },
)

export type FormErrorState = {
  message: string
  fields: Record<string, string>
}

export const emptyError: FormErrorState = { message: '', fields: {} }

// Erreur HTTP levee par les envois de fichiers (fetch) : meme forme que les erreurs axios.
export class UploadError extends Error {
  constructor(public status: number, message: string, public fields: Record<string, string> = {}) {
    super(message)
  }
}

const fallbackMessages: Record<number, string> = {
  400: 'La requete est invalide. Verifie les champs envoyes.',
  401: 'Ta session a expire. Connecte-toi puis reessaie.',
  403: "Cette action n'est pas autorisee pour ton compte.",
  404: 'Element introuvable.',
  413: 'Le fichier est trop lourd. Choisis une image plus petite.',
  415: 'Le format du fichier est refuse. Utilise une image JPG, PNG ou WEBP.',
  429: 'Trop de tentatives. Patiente quelques minutes puis reessaie.',
  500: 'Erreur du serveur. Reessaie dans un instant.',
}

export function getApiError(error: unknown): FormErrorState {
  if (error instanceof UploadError) {
    return { message: error.message, fields: error.fields }
  }
  if (axios.isAxiosError<ApiError>(error)) {
    if (!error.response) {
      return {
        message: `Impossible de joindre le serveur JAANKHA (${API_BASE_URL}). Verifie ta connexion internet.`,
        fields: {},
      }
    }
    const status = error.response.status
    const data = error.response.data as (ApiError & { detail?: string; title?: string }) | undefined
    const message = data?.message || data?.detail || data?.title
    return {
      message: message || fallbackMessages[status] || `Erreur ${status}. Reessaie plus tard.`,
      fields: data?.fields ?? {},
    }
  }
  return { message: 'Une erreur inattendue est survenue.', fields: {} }
}

// Envoi multipart avec fetch : plus fiable qu'axios pour les fichiers sous React Native.
async function uploadForm<T>(path: string, form: FormData): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { method: 'POST', headers: authHeaders(), body: form })
  } catch {
    throw new UploadError(0, `Impossible de joindre le serveur JAANKHA (${API_BASE_URL}). Verifie ta connexion internet.`)
  }
  const data = (await response.json().catch(() => null)) as (T & Partial<ApiError>) | null
  if (!response.ok) {
    if (response.status === 401) {
      notifyUnauthorized(data?.message)
    }
    throw new UploadError(
      response.status,
      data?.message || fallbackMessages[response.status] || `Erreur ${response.status}.`,
      data?.fields ?? {},
    )
  }
  return data as T
}

function appendImage(form: FormData, field: string, image: PickedImage) {
  if (image.file) {
    // Navigateur : le selecteur fournit un vrai fichier.
    form.append(field, image.file, image.name)
    return
  }
  // React Native : objet { uri, name, type } lu par le moteur reseau natif.
  form.append(field, { uri: image.uri, name: image.name, type: image.mimeType } as unknown as Blob)
}

export const authApi = {
  async login(payload: LoginPayload) {
    const { data } = await api.post<AuthResponse>('/auth/login', payload)
    return data
  },
  async register(payload: RegisterPayload) {
    const { data } = await api.post<AuthResponse>('/auth/register', payload)
    return data
  },
  async me() {
    const { data } = await api.get<User>('/auth/me')
    return data
  },
  async logout() {
    try {
      await api.post('/auth/logout')
    } catch {
      // Session deja expiree ou serveur injoignable : la session locale est effacee de toute facon.
    }
  },
  async forgotPassword(identifier: string) {
    const { data } = await api.post<MessageResponse>('/auth/forgot-password', { identifier })
    return data
  },
  async resetPassword(token: string, password: string) {
    const { data } = await api.post<MessageResponse>('/auth/reset-password', { token, password })
    return data
  },
}

export const providersApi = {
  async search(params: Record<string, string>) {
    const { data } = await api.get<ProviderProfile[]>('/providers', { params })
    return data
  },
  async detail(id: string) {
    const { data } = await api.get<ProviderProfile>(`/providers/${id}`)
    return data
  },
  async mine() {
    const { data } = await api.get<ProviderProfile>('/providers/me')
    return data
  },
  async saveMine(payload: ProviderProfilePayload) {
    const { data } = await api.put<ProviderProfile>('/providers/me', payload)
    return data
  },
  async reviews(id: string) {
    const { data } = await api.get<Review[]>(`/providers/${id}/reviews`)
    return data
  },
}

export const accountApi = {
  async mine() {
    const { data } = await api.get<AccountProfile>('/account/me')
    return data
  },
  async save(payload: AccountProfilePayload) {
    const { data } = await api.put<AccountProfile>('/account/me', payload)
    return data
  },
  async uploadPhoto(image: PickedImage) {
    const form = new FormData()
    appendImage(form, 'file', image)
    return uploadForm<PhotoUploadResponse>('/account/me/photo', form)
  },
  // Recto et/ou verso de la piece d'identite en une seule requete.
  async uploadIdentityPhotos(images: Partial<Record<IdentitySide, PickedImage>>) {
    const form = new FormData()
    if (images.front) {
      appendImage(form, 'front', images.front)
    }
    if (images.back) {
      appendImage(form, 'back', images.back)
    }
    return uploadForm<IdentityPhotosResponse>('/account/me/identity-photos', form)
  },
}

export const bookingsApi = {
  async create(providerId: string) {
    const { data } = await api.post<Booking>('/bookings', { providerId })
    return data
  },
  async mine() {
    const { data } = await api.get<Booking[]>('/bookings/me')
    return data
  },
  async updateStatus(id: string, status: BookingStatus) {
    const { data } = await api.patch<Booking>(`/bookings/${id}/status`, { status })
    return data
  },
}

export const reviewsApi = {
  async create(payload: ReviewPayload) {
    const { data } = await api.post<Review>('/reviews', payload)
    return data
  },
}

export const contactApi = {
  async create(payload: ContactMessagePayload) {
    const { data } = await api.post<ContactMessage>('/contact/messages', payload)
    return data
  },
}

export const notificationsApi = {
  async list() {
    const { data } = await api.get<Notification[]>('/notifications')
    return data
  },
  async markRead(id: string) {
    const { data } = await api.patch<Notification>(`/notifications/${id}/read`)
    return data
  },
}

export const adminApi = {
  async users() {
    const { data } = await api.get<User[]>('/admin/users')
    return data
  },
  async createUser(payload: AdminCreateUserPayload) {
    const { data } = await api.post<User>('/admin/users', payload)
    return data
  },
  async providers(status?: ProviderStatus) {
    const { data } = await api.get<ProviderProfile[]>('/admin/providers', { params: status ? { status } : undefined })
    return data
  },
  async bookings(status?: BookingStatus) {
    const { data } = await api.get<Booking[]>('/admin/bookings', { params: status ? { status } : undefined })
    return data
  },
  async createBooking(payload: AdminBookingPayload) {
    const { data } = await api.post<Booking>('/admin/bookings', payload)
    return data
  },
  async auditLogs(filters: AuditLogFilters) {
    const { data } = await api.get<AuditLog[]>('/admin/audit-logs', { params: filters })
    return data
  },
  async contactMessages() {
    const { data } = await api.get<ContactMessage[]>('/admin/contact-messages')
    return data
  },
  async updateProviderStatus(id: string, status: ProviderStatus) {
    const { data } = await api.patch<ProviderProfile>(`/admin/providers/${id}/status`, { status })
    return data
  },
  async updateUserActive(id: string, active: boolean) {
    const { data } = await api.patch<User>(`/admin/users/${id}/active`, { active })
    return data
  },
  async updateUserArchived(id: string, archived: boolean) {
    const { data } = await api.patch<User>(`/admin/users/${id}/archive`, { archived })
    return data
  },
  async updateBookingStatus(id: string, status: BookingStatus) {
    const { data } = await api.patch<Booking>(`/admin/bookings/${id}/status`, { status })
    return data
  },
}
