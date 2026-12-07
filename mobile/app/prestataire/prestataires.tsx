import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { ProviderSearch } from '@/components/providers'
import { Muted, Screen } from '@/components/ui'

// Annuaire des prestataires verifies, consultable aussi depuis l'espace prestataire.
export default function ProviderDirectoryScreen() {
  const queryClient = useQueryClient()
  const [refreshing, setRefreshing] = useState(false)

  async function refresh() {
    setRefreshing(true)
    await queryClient.invalidateQueries({ queryKey: ['providers'] })
    setRefreshing(false)
  }

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <Muted>Consulte les profils vérifiés de la plateforme.</Muted>
      <ProviderSearch />
    </Screen>
  )
}
