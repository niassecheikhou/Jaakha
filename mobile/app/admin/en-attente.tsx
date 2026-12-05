import { Stack } from 'expo-router'
import { AccountProfileCard } from '@/components/account-profile'
import { LogoutButton } from '@/components/navigation'
import { Notice, Screen } from '@/components/ui'

// Administrateur pas encore valide : il complete son dossier ; le tableau de bord s'affiche
// automatiquement des que le super administrateur valide le compte (suivi dans admin/_layout).
export default function AdminPendingScreen() {
  return (
    <Screen>
      <Stack.Screen options={{ headerRight: () => <LogoutButton /> }} />
      <Notice
        tone="warning"
        title="Compte administrateur en attente de validation"
        message="Renseigne ta pièce d'identité (recto et verso), ton adresse et ta localisation. Dès que le super administrateur aura validé ton compte, ton tableau de bord s'affichera automatiquement."
      />
      <AccountProfileCard />
    </Screen>
  )
}
