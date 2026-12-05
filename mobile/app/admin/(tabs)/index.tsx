import { useQuery, useQueryClient } from '@tanstack/react-query'
import { router } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import { AdminBookingCard, useAdminBookingStatus } from '@/components/admin-bookings'
import { sortBookings } from '@/components/bookings'
import { Button, EmptyState, ErrorBanner, ListLink, Loading, Muted, Row, Screen, SectionTitle, StatTile, Title, styles } from '@/components/ui'
import { adminApi, getApiError } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { formatRole } from '@/lib/format'
import { countPendingApprovals } from '@/lib/rules'

// Tableau de bord : chiffres cles, comptes et profils a verifier, dernieres reservations.
export default function AdminDashboardScreen() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [refreshing, setRefreshing] = useState(false)
  const usersQuery = useQuery({ queryKey: ['admin', 'users'], queryFn: adminApi.users, refetchInterval: 30_000 })
  const providersQuery = useQuery({ queryKey: ['admin', 'providers'], queryFn: () => adminApi.providers() })
  const bookingsQuery = useQuery({ queryKey: ['admin', 'bookings'], queryFn: () => adminApi.bookings(), refetchInterval: 30_000 })
  const statusMutation = useAdminBookingStatus()

  async function refresh() {
    setRefreshing(true)
    await queryClient.invalidateQueries({ queryKey: ['admin'] })
    setRefreshing(false)
  }

  const users = usersQuery.data ?? []
  const providers = providersQuery.data ?? []
  const bookings = sortBookings(bookingsQuery.data ?? [])
  const managed = users.filter((account) => account.role === 'EMPLOYEUR' || account.role === 'PRESTATAIRE')
  const pendingApprovals = countPendingApprovals(users, providers)
  const pendingProfiles = providers.filter((provider) => provider.status === 'PENDING').length
  const countStatus = (status: string) => bookings.filter((booking) => booking.status === status).length
  const loading = usersQuery.isLoading || bookingsQuery.isLoading
  const error = usersQuery.error ?? bookingsQuery.error ?? providersQuery.error

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <Title>Bonjour {user?.fullName.split(' ')[0]}</Title>
      <Muted>{user ? formatRole(user.role) : ''}</Muted>
      {error && <ErrorBanner message={getApiError(error).message} />}
      {loading ? (
        <Loading />
      ) : (
        <>
          <View style={[styles.row, { alignItems: 'stretch' }]}>
            <StatTile icon="people-outline" label="Employeurs et prestataires" value={managed.length} />
            <StatTile icon="pending-actions" label="Validations en attente" value={pendingApprovals} />
            <StatTile icon="event-note" label="Réservations" value={bookings.length} />
            <StatTile icon="hourglass-empty" label="Demandes à traiter" value={countStatus('REQUESTED')} />
            <StatTile icon="play-circle-outline" label="Missions en cours" value={countStatus('IN_PROGRESS')} />
            <StatTile icon="task-alt" label="Missions terminées" value={countStatus('DONE')} />
          </View>
          {pendingApprovals > 0 && (
            <ListLink icon="how-to-reg" label="Comptes à valider" detail={`${pendingApprovals} dossier(s) en attente`} onPress={() => router.push('/admin/comptes')} />
          )}
          {pendingProfiles > 0 && (
            <ListLink icon="verified-user" label="Profils prestataires à vérifier" detail={`${pendingProfiles} profil(s) en attente`} onPress={() => router.push('/admin/profils')} />
          )}
          <Row style={{ justifyContent: 'space-between' }}>
            <SectionTitle>Dernières réservations</SectionTitle>
            <Button label="Tout voir" variant="ghost" compact onPress={() => router.push('/admin/reservations')} />
          </Row>
          {bookings.length === 0 && <EmptyState icon="event-busy" message="Aucune réservation pour le moment." />}
          {bookings.slice(0, 5).map((booking) => <AdminBookingCard key={booking.id} booking={booking} mutation={statusMutation} />)}
        </>
      )}
    </Screen>
  )
}
