import type { BookingStatus, ProviderProfile, Role, User } from './types'

// Regles metier partagees avec le web et le backend (ValidationPatterns.java, BookingStatusPolicy.java).

export const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/
export const PHONE_REGEX = /^\+221(70|71|76|77|78)[0-9]{7}$/
export const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{6,}$/

export const EMAIL_HINT = "L'email doit etre valide, par exemple nom@gmail.com."
export const PHONE_HINT = 'Telephone senegalais : +221 suivi de 70, 71, 76, 77 ou 78 puis 7 chiffres.'
export const PASSWORD_HINT = 'Au moins 6 caracteres, une majuscule, une minuscule, un chiffre et un caractere special.'

// Compte d'administration : administrateur ou super administrateur.
export function isAdministrationRole(role: Role | null | undefined) {
  return role === 'ADMIN' || role === 'SUPER_ADMIN'
}

export function isSuperAdminRole(role: Role | null | undefined) {
  return role === 'SUPER_ADMIN'
}

// Cycle d'une reservation : REQUESTED -> ACCEPTED -> IN_PROGRESS -> DONE (annulation avant la fin).
const NEXT_STEP: Partial<Record<BookingStatus, { target: BookingStatus; label: string }>> = {
  REQUESTED: { target: 'ACCEPTED', label: 'Accepter' },
  ACCEPTED: { target: 'IN_PROGRESS', label: 'Démarrer la mission' },
  IN_PROGRESS: { target: 'DONE', label: 'Terminer la mission' },
}

// Etape suivante proposee au prestataire et a l'administration.
export function nextBookingStep(status: BookingStatus) {
  return NEXT_STEP[status] ?? null
}

// L'employeur peut annuler avant le debut de la mission.
export function employerCanCancel(status: BookingStatus) {
  return status === 'REQUESTED' || status === 'ACCEPTED'
}

// L'administration peut annuler tant que la mission n'est pas terminee.
export function adminCanCancel(status: BookingStatus) {
  return status !== 'DONE' && status !== 'CANCELLED'
}

// Dossier complet (meme regle que web/src/features/admin/admin-utils.ts).
export function isProfileComplete(user: User) {
  const hasCommonProfile = Boolean(
    user.photoUrl && user.identityPhotoUrl && user.identityPhotoBackUrl && user.fullName && user.phone && user.zone,
  )
  if (user.role === 'ADMIN') {
    return Boolean(user.fullName && user.phone && user.identityPhotoUrl && user.identityPhotoBackUrl && user.address && user.zone)
  }
  if (user.role === 'EMPLOYEUR') {
    return hasCommonProfile
  }
  // Le sexe n'entre pas dans le calcul : les comptes crees avant ce champ ne l'ont pas encore renseigne.
  return Boolean(
    hasCommonProfile
      && user.bio
      && user.monthlyRate
      && user.monthlyRate > 0
      && user.skills.length > 0
      && user.guardianFullName
      && user.guardianPhone,
  )
}

// Comptes en attente : employeurs/prestataires non valides et profils publics en attente.
export function countPendingApprovals(users: User[], providers: ProviderProfile[]) {
  const pendingUserIds = new Set(
    users
      .filter((user) => (user.role === 'EMPLOYEUR' || user.role === 'PRESTATAIRE') && !user.active && !user.archived)
      .map((user) => user.id),
  )
  const pendingProfiles = providers.filter((provider) => provider.status === 'PENDING' && !pendingUserIds.has(provider.userId))
  return pendingUserIds.size + pendingProfiles.length
}

// Un super administrateur est toujours protege ; un administrateur n'est gere que par le super administrateur.
export function isProtectedAccount(user: User, actorRole: Role | null | undefined) {
  return user.role === 'SUPER_ADMIN' || (user.role === 'ADMIN' && !isSuperAdminRole(actorRole))
}

export function todayIso() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}
