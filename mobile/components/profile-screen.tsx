import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { AccountProfileCard } from '@/components/account-profile'
import { PendingValidationNotice } from '@/components/account-status'
import { Screen } from '@/components/ui'

// Profil de l'employeur ou du prestataire connecte (dossier verifie par l'administration).
export function ProfileScreen() {
  const queryClient = useQueryClient()
  const [refreshing, setRefreshing] = useState(false)

  async function refresh() {
    setRefreshing(true)
    await queryClient.invalidateQueries({ queryKey: ['account', 'me'] })
    setRefreshing(false)
  }

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <PendingValidationNotice />
      <AccountProfileCard />
    </Screen>
  )
}
