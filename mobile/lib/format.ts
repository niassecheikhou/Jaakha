import type { AuditAction, BookingStatus, DayOfWeek, Gender, ProviderStatus, Role } from './types'

const statusLabels: Record<BookingStatus | ProviderStatus, string> = {
  REQUESTED: 'Demandée',
  ACCEPTED: 'Acceptée',
  IN_PROGRESS: 'En cours',
  DONE: 'Terminée',
  CANCELLED: 'Annulée',
  PENDING: 'En attente',
  APPROVED: 'Validé',
  REJECTED: 'Rejeté',
}

const dayLabels: Record<DayOfWeek, string> = {
  MONDAY: 'Lundi',
  TUESDAY: 'Mardi',
  WEDNESDAY: 'Mercredi',
  THURSDAY: 'Jeudi',
  FRIDAY: 'Vendredi',
  SATURDAY: 'Samedi',
  SUNDAY: 'Dimanche',
}

const roleLabels: Record<Role, string> = {
  EMPLOYEUR: 'Employeur',
  PRESTATAIRE: 'Prestataire',
  ADMIN: 'Administrateur',
  SUPER_ADMIN: 'Super administrateur',
}

export const auditActionLabels: Record<AuditAction, string> = {
  CONNEXION: 'Connexion',
  INSCRIPTION: 'Inscription',
  CONNEXION_ECHOUEE: 'Connexion échouée',
  COMPTE_VERROUILLE: 'Compte verrouillé',
  DECONNEXION: 'Déconnexion',
  COMPTE_CREE: 'Compte créé',
  COMPTE_VALIDE: 'Compte validé',
  COMPTE_INVALIDE: 'Compte invalidé',
  COMPTE_ARCHIVE: 'Compte archivé',
  COMPTE_RESTAURE: 'Compte restauré',
  PROFIL_MIS_A_JOUR: 'Profil mis à jour',
  PHOTO_PROFIL_MODIFIEE: 'Photo de profil modifiée',
  PIECE_IDENTITE_DEPOSEE: "Pièce d'identité déposée",
  PROFIL_PRESTATAIRE_MIS_A_JOUR: 'Profil prestataire mis à jour',
  PROFIL_PRESTATAIRE_STATUT: 'Statut du profil prestataire',
  RESERVATION_CREEE: 'Réservation créée',
  RESERVATION_STATUT: 'Statut de réservation',
  AVIS_PUBLIE: 'Avis publié',
}

// Les montants sont formates a la main : Intl n'est pas complet sur tous les moteurs JavaScript mobiles.
export function formatPrice(value: number | null | undefined) {
  const amount = Math.round(Number(value ?? 0))
  return `${amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} FCFA`
}

export function formatStatus(status: BookingStatus | ProviderStatus) {
  return statusLabels[status] ?? status
}

export function formatDay(day: DayOfWeek) {
  return dayLabels[day] ?? day
}

export function formatGender(gender: Gender | null | undefined) {
  return gender === 'FEMME' ? 'Femme' : gender === 'HOMME' ? 'Homme' : null
}

export function formatRole(role: Role) {
  return roleLabels[role] ?? role
}

const months = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']

// "2026-12-05" -> "5 décembre 2026" (date locale, sans decalage de fuseau).
export function formatDate(value: string | null | undefined) {
  if (!value) {
    return 'Non renseignée'
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  if (!match) {
    return value
  }
  return `${Number(match[3])} ${months[Number(match[2]) - 1]} ${match[1]}`
}

// Horodatage ISO -> "5 décembre 2026 à 14h05" (heure locale du telephone).
export function formatDateTime(value: string | null | undefined) {
  if (!value) {
    return ''
  }
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return value
  }
  const pad = (part: number) => String(part).padStart(2, '0')
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()} à ${pad(date.getHours())}h${pad(date.getMinutes())}`
}

export function formatTime(value: string | null | undefined) {
  return value ? value.slice(0, 5).replace(':', 'h') : ''
}

export function bookingReference(id: string) {
  return `#BK-${id.replace(/-/g, '').slice(0, 5).toUpperCase()}`
}

export function initials(fullName: string) {
  return fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
}
