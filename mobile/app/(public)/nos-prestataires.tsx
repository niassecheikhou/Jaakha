import { useQueryClient } from '@tanstack/react-query'
import { router } from 'expo-router'
import { useState } from 'react'
import { ProviderSearch } from '@/components/providers'
import { Button, Muted, Screen } from '@/components/ui'

// Recherche publique : les profils valides sont consultables sans compte.
export default function PublicProvidersScreen() {
  const queryClient = useQueryClient()
  const [refreshing, setRefreshing] = useState(false)

  async function refresh() {
    setRefreshing(true)
    await queryClient.invalidateQueries({ queryKey: ['providers'] })
    setRefreshing(false)
  }

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <Muted>Consulte les profils vérifiés. Pour réserver, connecte-toi avec un compte employeur.</Muted>
      <Button label="Se connecter pour réserver" variant="secondary" icon="login" compact onPress={() => router.push('/connexion')} />
      <ProviderSearch />
    </Screen>
  )
}
