import type { Availability } from './availability'
import type { Gender } from './gender'
import type { ProviderStatus } from './provider-status'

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
