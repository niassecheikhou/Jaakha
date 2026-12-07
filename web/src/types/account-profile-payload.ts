import type { Gender } from './gender'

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
