import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { router, useLocalSearchParams } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'
import { PendingValidationNotice } from '@/components/account-status'
import { confirmAction } from '@/components/confirm'
import { ProviderAvatar } from '@/components/media'
import { Stars } from '@/components/providers'
import { useToast } from '@/components/toast'
import { Button, Card, EmptyState, ErrorBanner, InfoRow, Loading, Muted, Screen, SectionTitle, StatusBadge } from '@/components/ui'
import { colors, spacing } from '@/constants/theme'
import { bookingsApi, getApiError, providersApi } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { formatDateTime, formatDay, formatPrice, formatTime } from '@/lib/format'
import { isAdministrationRole } from '@/lib/rules'

// Fiche publique d'un prestataire : profil, disponibilites, avis et reservation (employeur).
export default function ProviderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { user } = useAuth()
  const toast = useToast()
  const queryClient = useQueryClient()
  const providerQuery = useQuery({ queryKey: ['providers', 'detail', id], queryFn: () => providersApi.detail(id), enabled: Boolean(id) })
  const reviewsQuery = useQuery({ queryKey: ['providers', 'reviews', id], queryFn: () => providersApi.reviews(id), enabled: Boolean(id) })
  const book = useMutation({
    mutationFn: () => bookingsApi.create(id),
    onSuccess: () => {
      toast.success('Réservation envoyée', 'Ta demande a été transmise au prestataire.')
      void queryClient.invalidateQueries({ queryKey: ['bookings', 'me'] })
      router.replace('/employeur/reservations')
    },
    onError: (error) => toast.error('Réservation impossible', getApiError(error).message),
  })

  if (providerQuery.isLoading) {
    return <Screen><Loading /></Screen>
  }
  if (providerQuery.isError || !providerQuery.data) {
    return <Screen><ErrorBanner message={getApiError(providerQuery.error).message} /></Screen>
  }
  const provider = providerQuery.data
  const reviews = reviewsQuery.data ?? []
  const isEmployer = user?.role === 'EMPLOYEUR'

  return (
    <Screen refreshing={providerQuery.isRefetching} onRefresh={() => {
      void providerQuery.refetch()
      void reviewsQuery.refetch()
    }}>
      <Card style={styles.header}>
        <ProviderAvatar name={provider.fullName} gender={provider.gender} size={96} />
        <Text style={styles.name}>{provider.fullName}</Text>
        <Stars rating={provider.averageRating || 0} count={provider.reviewCount} />
        <Text style={styles.price}>{formatPrice(provider.monthlyRate)} / mois</Text>
        {isAdministrationRole(user?.role) && <StatusBadge status={provider.status} />}
      </Card>
      {!user && (
        <Card>
          <Muted>Pour réserver ce prestataire, connecte-toi avec un compte employeur ou crée ton compte gratuitement.</Muted>
          <Button label="Se connecter pour réserver" icon="login" onPress={() => router.push('/connexion')} />
          <Button label="Créer un compte" variant="secondary" icon="person-add" onPress={() => router.push('/register')} />
        </Card>
      )}
      {isEmployer && (
        <>
          <PendingValidationNotice />
          <Button
            label="Réserver ce prestataire"
            icon="event-available"
            loading={book.isPending}
            onPress={() => confirmAction(
              'Réserver',
              `Envoyer une demande de réservation à ${provider.fullName} ?`,
              'Envoyer la demande',
              () => book.mutate(),
            )}
          />
        </>
      )}
      <Card>
        <SectionTitle>Profil</SectionTitle>
        <InfoRow label="Zone" value={provider.zone} />
        <InfoRow label="Expérience" value={`${provider.experienceYears} an(s)`} />
        <InfoRow label="Compétences" value={provider.skills.join(', ')} />
        <InfoRow label="Présentation" value={provider.bio} />
      </Card>
      {provider.availability.length > 0 && (
        <Card>
          <SectionTitle>Disponibilités</SectionTitle>
          {provider.availability.map((slot) => (
            <View key={`${slot.dayOfWeek}-${slot.startTime}`} style={styles.slot}>
              <Text style={styles.slotDay}>{formatDay(slot.dayOfWeek)}</Text>
              <Text style={styles.slotTime}>{formatTime(slot.startTime)} – {formatTime(slot.endTime)}</Text>
            </View>
          ))}
        </Card>
      )}
      <Card>
        <SectionTitle>Avis ({reviews.length})</SectionTitle>
        {reviewsQuery.isLoading && <Loading />}
        {reviewsQuery.isSuccess && reviews.length === 0 && <EmptyState icon="rate-review" message="Pas encore d'avis." />}
        {reviews.map((review) => (
          <View key={review.id} style={styles.review}>
            <View style={styles.reviewHeader}>
              <Text style={styles.reviewAuthor}>{review.employerName}</Text>
              <Stars rating={review.rating} />
            </View>
            {review.comment ? <Text style={styles.reviewComment}>{review.comment}</Text> : null}
            <Muted>{formatDateTime(review.createdAt)}</Muted>
          </View>
        ))}
      </Card>
    </Screen>
  )
}

const styles = StyleSheet.create({
  header: { alignItems: 'center' },
  name: { fontSize: 22, fontWeight: '700', color: colors.primaryDark, textAlign: 'center' },
  price: { fontSize: 17, fontWeight: '700', color: colors.primary },
  slot: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 2 },
  slotDay: { fontSize: 15, color: colors.text },
  slotTime: { fontSize: 15, color: colors.muted },
  review: { gap: 4, paddingVertical: spacing.sm, borderTopWidth: 1, borderTopColor: colors.line },
  reviewHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  reviewAuthor: { fontSize: 15, fontWeight: '600', color: colors.text, flex: 1 },
  reviewComment: { fontSize: 15, color: colors.text, lineHeight: 21 },
})
