import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { PendingValidationNotice } from '@/components/account-status'
import { ProviderSearch } from '@/components/providers'
import { Muted, Screen, Title } from '@/components/ui'
import { useAuth } from '@/lib/auth'

export default function EmployerHomeScreen() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [refreshing, setRefreshing] = useState(false)

  async function refresh() {
    setRefreshing(true)
    await queryClient.invalidateQueries({ queryKey: ['providers'] })
    setRefreshing(false)
  }

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <Title>Bonjour {user?.fullName.split(' ')[0]}</Title>
      <Muted>Trouve un prestataire vérifié pour le ménage, la cuisine ou la garde d&apos;enfants.</Muted>
      <PendingValidationNotice />
      <ProviderSearch />
    </Screen>
  )
}
