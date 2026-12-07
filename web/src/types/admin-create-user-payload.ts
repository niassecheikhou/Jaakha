import type { Gender } from './gender'
import type { CreatableRole } from './role'

export type AdminCreateUserPayload = {
  fullName: string
  email: string
  phone: string
  password: string
  role: CreatableRole
  // Facultatif a la creation par l'administration.
  gender?: Gender
}
