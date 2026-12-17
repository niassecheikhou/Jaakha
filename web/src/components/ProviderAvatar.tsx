import femaleAvatar from '../assets/avatars/avatar-femme.png'
import maleAvatar from '../assets/avatars/avatar-homme.png'
import neutralAvatar from '../assets/avatars/avatar-neutre.png'
import type { Gender } from '../types/api'

const avatars: Record<Gender | 'NEUTRE', string> = {
  FEMME: femaleAvatar,
  HOMME: maleAvatar,
  NEUTRE: neutralAvatar,
}

// Avatar d'un prestataire sur les pages publiques : illustration de femme ou d'homme selon le sexe
// declare (neutre s'il n'est pas renseigne). La photo reelle n'est jamais affichee publiquement.
export function ProviderAvatar({
  name,
  gender,
  size = 48,
  className = '',
}: {
  name: string
  gender?: Gender | null
  size?: number
  className?: string
}) {
  return (
    <img
      className={`provider-avatar ${className}`.trim()}
      src={avatars[gender ?? 'NEUTRE']}
      alt={`Avatar de ${name}`}
      width={size}
      height={size}
    />
  )
}
