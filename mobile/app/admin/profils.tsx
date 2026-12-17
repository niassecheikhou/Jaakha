import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { router } from 'expo-router'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { confirmAction } from '@/components/confirm'
import { Avatar } from '@/components/media'
import { useToast } from '@/components/toast'
import { Button, Card, ChoiceChips, EmptyState, ErrorBanner, Loading, Muted, Row, Screen, StatusBadge } from '@/components/ui'
import { colors, spacing } from '@/constants/theme'
import { adminApi, getApiError } from '@/lib/api'
import { formatPrice } from '@/lib/format'
import type { ProviderProfile, ProviderStatus } from '@/lib/types'

type Filter = 'ALL' | ProviderStatus

// Profils publics des prestataires : l'administration les valide avant qu'ils soient visibles.
export default function AdminProviderProfilesScreen() {
  const toast = useToast()
  const queryClient = useQueryClient()
  const [filter, setFilter] = useState<Filter>('PENDING')
  const query = useQuery({ queryKey: ['admin', 'providers'], queryFn: () => adminApi.providers() })
  const mutation = useMutation({
    mutationFn: ({ provider, status }: { provider: ProviderProfile; status: ProviderStatus }) => adminApi.updateProviderStatus(provider.id, status),
    onSuccess: (_, { provider, status }) => {
      toast.success(status === 'APPROVED' ? 'Profil validé' : 'Profil rejeté', `Le profil de ${provider.fullName} a été ${status === 'APPROVED' ? 'validé' : 'rejeté'}.`)
      void queryClient.invalidateQueries({ queryKey: ['admin', 'providers'] })
      void queryClient.invalidateQueries({ queryKey: ['providers'] })
    },
    onError: (error) => toast.error('Mise à jour impossible', getApiError(error).message),
  })
  const providers = query.data ?? []
  const shown = filter === 'ALL' ? providers : providers.filter((provider) => provider.status === filter)
  const count = (status: ProviderStatus) => providers.filter((provider) => provider.status === status).length

  return (
    <Screen refreshing={query.isRefetching} onRefresh={() => void query.refetch()}>
      <ChoiceChips<Filter>
        value={filter}
        onChange={setFilter}
        options={[
          { value: 'PENDING', label: 'En attente', count: count('PENDING') },
          { value: 'APPROVED', label: 'Validés', count: count('APPROVED') },
          { value: 'REJECTED', label: 'Rejetés', count: count('REJECTED') },
          { value: 'ALL', label: 'Tous', count: providers.length },
        ]}
      />
      {query.isLoading && <Loading />}
      {query.isError && <ErrorBanner message={getApiError(query.error).message} />}
      {query.isSuccess && shown.length === 0 && <EmptyState icon="verified-user" message="Aucun profil dans cette liste." />}
      {shown.map((provider) => {
        const busy = mutation.isPending && mutation.variables?.provider.id === provider.id
        return (
          <Card key={provider.id}>
            <View style={styles.header}>
              <Avatar name={provider.fullName} photoUrl={provider.photoUrl} size={52} />
              <View style={styles.headerText}>
                <Text style={styles.name}>{provider.fullName}</Text>
                <Muted>{provider.zone} · {formatPrice(provider.monthlyRate)} / mois · {provider.experienceYears} an(s)</Muted>
              </View>
              <StatusBadge status={provider.status} />
            </View>
            <Muted>{provider.bio || 'Bio non renseignée.'}</Muted>
            {provider.skills.length > 0 && <Text style={styles.skills}>{provider.skills.join(' · ')}</Text>}
            <Row>
              <Button
                label="Voir le dossier"
                icon="badge"
                variant="secondary"
                compact
                onPress={() => router.push({ pathname: '/admin/compte/[id]', params: { id: provider.userId } })}
              />
              {provider.status !== 'APPROVED' && (
                <Button label="Valider" icon="check" compact loading={busy} disabled={mutation.isPending} onPress={() => mutation.mutate({ provider, status: 'APPROVED' })} />
              )}
              {provider.status !== 'REJECTED' && (
                <Button
                  label="Rejeter"
                  icon="close"
                  variant="danger"
                  compact
                  disabled={mutation.isPending}
                  onPress={() => confirmAction('Rejeter le profil', `Le profil de ${provider.fullName} ne sera plus visible par les employeurs.`, 'Rejeter', () => mutation.mutate({ provider, status: 'REJECTED' }))}
                />
              )}
            </Row>
          </Card>
        )
      })}
    </Screen>
  )
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  headerText: { flex: 1, gap: 2 },
  name: { fontSize: 16, fontWeight: '700', color: colors.text },
  skills: { fontSize: 13, color: colors.primaryDark },
})
