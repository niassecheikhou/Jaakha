// Types echanges avec l'API JAANKHA (memes contrats que web/src/types).

export type Role = 'EMPLOYEUR' | 'PRESTATAIRE' | 'ADMIN' | 'SUPER_ADMIN'
// Roles d'un compte cree par inscription.
export type UserRole = 'EMPLOYEUR' | 'PRESTATAIRE'
// Roles qu'un compte d'administration peut attribuer (ADMIN reserve au super administrateur).
export type CreatableRole = UserRole | 'ADMIN'

// Sexe declare du compte : choisit l'avatar affiche sur les pages publiques.
export type Gender = 'FEMME' | 'HOMME'

export type BookingStatus = 'REQUESTED' | 'ACCEPTED' | 'IN_PROGRESS' | 'DONE' | 'CANCELLED'
export type ProviderStatus = 'PENDING' | 'APPROVED' | 'REJECTED'
export type DayOfWeek = 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY'

export type ApiError = {
  status: number
  message: string
  fields?: Record<string, string>
}

export type User = {
  id: string
  fullName: string
  email: string | null
  phone: string | null
  role: Role
  emailVerified: boolean
  active: boolean
  archived: boolean
  photoUrl: string | null
  identityPhotoUrl: string | null
  identityPhotoBackUrl: string | null
  bio: string | null
  zone: string | null
  monthlyRate: number | null
  experienceYears: number
  skills: string[]
  guardianFullName: string | null
  guardianPhone: string | null
  createdAt: string | null
  address: string | null
  gender: Gender | null
}

export type AuthResponse = {
  token: string
  user: User
}

export type LoginPayload = {
  identifier: string
  password: string
}

export type RegisterPayload = {
  fullName: string
  email: string
  phone: string
  password: string
  role: UserRole
  gender: Gender
}

export type MessageResponse = {
  message: string
}

export type Availability = {
  id?: string
  dayOfWeek: DayOfWeek
  startTime: string
  endTime: string
}

export type ProviderProfile = {
  id: string
  userId: string
  fullName: string
  photoUrl: string | null
  bio: string | null
  zone: string
  monthlyRate: number
  experienceYears: number
  skills: string[]
  status: ProviderStatus
  averageRating: number
  reviewCount: number
  availability: Availability[]
  // Pages publiques : photo non diffusee (null), avatar choisi selon le sexe.
  gender: Gender | null
}

export type ProviderProfilePayload = {
  bio: string
  zone: string
  monthlyRate: number
  experienceYears: number
  skills: string[]
  availability: Availability[]
}

export type AccountProfile = {
  id: string
  userId: string
  photoUrl: string | null
  identityPhotoUrl: string | null
  identityPhotoBackUrl: string | null
  bio: string | null
  zone: string | null
  monthlyRate: number | null
  experienceYears: number
  skills: string[]
  guardianFullName: string | null
  guardianPhone: string | null
  address: string | null
}

export type AccountProfilePayload = {
  bio: string
  zone: string
  monthlyRate: number | null
  experienceYears: number
  skills: string[]
  guardianFullName: string
  guardianPhone: string
  // Optionnelle : absente, l'adresse deja enregistree est conservee.
  address?: string
  // Optionnel : absent, le sexe deja enregistre est conserve.
  gender?: Gender
}

export type PhotoUploadResponse = {
  photoUrl: string
}

export type IdentitySide = 'front' | 'back'

export type IdentityPhotosResponse = {
  identityPhotoUrl: string | null
  identityPhotoBackUrl: string | null
}

export type Booking = {
  id: string
  status: BookingStatus
  serviceDate: string
  startTime: string
  durationHours: number
  address: string
  instructions: string | null
  employerId: string
  employerName: string
  providerId: string
  providerName: string
  createdAt: string
}

export type AdminBookingPayload = {
  employerId: string
  providerId: string
  // Date (AAAA-MM-JJ) et heure de debut (HH:mm).
  serviceDate: string
  startTime: string
  durationHours: number
  address: string
  instructions: string
  // true : la reservation est acceptee des sa creation.
  validate: boolean
}

export type AdminCreateUserPayload = {
  fullName: string
  email: string
  phone: string
  password: string
  role: CreatableRole
  // Facultatif a la creation par l'administration.
  gender?: Gender
}

export type Review = {
  id: string
  rating: number
  comment: string | null
  employerId: string
  employerName: string
  createdAt: string
}

export type ReviewPayload = {
  bookingId: string
  rating: number
  comment: string
}

export type Notification = {
  id: string
  type: string
  title: string
  message: string
  bookingId: string | null
  userId: string | null
  read: boolean
  createdAt: string
}

export type ContactMessagePayload = {
  name: string
  email: string
  phone?: string
  company?: string
  message: string
}

export type ContactMessage = {
  id: string
  name: string
  email: string
  phone?: string | null
  company?: string | null
  message: string
  createdAt: string
}

export type AuditAction =
  | 'CONNEXION'
  | 'INSCRIPTION'
  | 'CONNEXION_ECHOUEE'
  | 'COMPTE_VERROUILLE'
  | 'DECONNEXION'
  | 'COMPTE_CREE'
  | 'COMPTE_VALIDE'
  | 'COMPTE_INVALIDE'
  | 'COMPTE_ARCHIVE'
  | 'COMPTE_RESTAURE'
  | 'PROFIL_MIS_A_JOUR'
  | 'PHOTO_PROFIL_MODIFIEE'
  | 'PIECE_IDENTITE_DEPOSEE'
  | 'PROFIL_PRESTATAIRE_MIS_A_JOUR'
  | 'PROFIL_PRESTATAIRE_STATUT'
  | 'RESERVATION_CREEE'
  | 'RESERVATION_STATUT'
  | 'AVIS_PUBLIE'

export type AuditLog = {
  id: string
  actorId: string | null
  actorName: string | null
  actorRole: Role | null
  action: AuditAction
  targetType: string | null
  targetId: string | null
  targetLabel: string | null
  details: string | null
  createdAt: string
}

// Filtres de l'historique (tous optionnels). Periode : [from, to[ en ISO-8601.
export type AuditLogFilters = {
  from?: string
  to?: string
  actorId?: string
  actorRole?: Role
  action?: AuditAction
}
