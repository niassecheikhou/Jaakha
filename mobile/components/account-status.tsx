import { useAuth } from '@/lib/auth'
import { Notice } from './ui'

// Compte employeur ou prestataire pas encore valide par l'administration.
export function PendingValidationNotice() {
  const { user } = useAuth()
  if (!user || user.active) {
    return null
  }
  return (
    <Notice
      tone="warning"
      title="Validation en attente"
      message="Complète ton dossier (photo, pièce d'identité recto et verso, zone). L'administration pourra ensuite valider ton compte."
    />
  )
}
