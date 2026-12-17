import MaterialIcons from '@expo/vector-icons/MaterialIcons'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { confirmAction } from '@/components/confirm'
import { useToast } from '@/components/toast'
import { Button, Card, ErrorBanner, InfoRow, Loading, Muted, Notice, Screen, SectionTitle, StatusBadge, TextField } from '@/components/ui'
import { bookingsApi, emptyError, getApiError, reviewsApi } from '@/lib/api'
import { bookingReference, formatDate, formatDateTime, formatTime } from '@/lib/format'
import { employerCanCancel } from '@/lib/rules'

// Detail d'une reservation de l'employeur : annulation et avis une fois la mission terminee.
export default function BookingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const toast = useToast()
  const queryClient = useQueryClient()
  const query = useQuery({ queryKey: ['bookings', 'me'], queryFn: bookingsApi.mine })
  const booking = query.data?.find((item) => item.id === id)
  const cancel = useMutation({
    mutationFn: () => bookingsApi.updateStatus(id, 'CANCELLED'),
    onSuccess: () => {
      toast.success('Réservation annulée', `${bookingReference(id)} a été annulée.`)
      void queryClient.invalidateQueries({ queryKey: ['bookings', 'me'] })
    },
    onError: (error) => toast.error('Annulation impossible', getApiError(error).message),
  })

  if (query.isLoading) {
    return <Screen><Loading /></Screen>
  }
  if (!booking) {
    return <Screen><ErrorBanner message={query.isError ? getApiError(query.error).message : 'Réservation introuvable.'} /></Screen>
  }

  return (
    <Screen refreshing={query.isRefetching} onRefresh={() => void query.refetch()}>
      <Card>
        <Muted>{bookingReference(booking.id)}</Muted>
        <SectionTitle>{booking.providerName}</SectionTitle>
        <StatusBadge status={booking.status} />
        <InfoRow label="Date" value={`${formatDate(booking.serviceDate)} à ${formatTime(booking.startTime)}`} />
        <InfoRow label="Durée" value={`${booking.durationHours} h`} />
        <InfoRow label="Adresse" value={booking.address} />
        <InfoRow label="Instructions" value={booking.instructions || 'Aucune instruction.'} />
        <InfoRow label="Demandée le" value={formatDateTime(booking.createdAt)} />
      </Card>
      <Button
        label="Voir le profil du prestataire"
        icon="person-outline"
        variant="secondary"
        onPress={() => router.push({ pathname: '/prestataires/[id]', params: { id: booking.providerId } })}
      />
      {employerCanCancel(booking.status) && (
        <Button
          label="Annuler la réservation"
          icon="close"
          variant="danger"
          loading={cancel.isPending}
          onPress={() => confirmAction('Annuler la réservation', `Confirmes-tu l'annulation avec ${booking.providerName} ?`, 'Annuler la réservation', () => cancel.mutate())}
        />
      )}
      {booking.status === 'DONE' && <ReviewForm bookingId={booking.id} providerId={booking.providerId} />}
    </Screen>
  )
}

// Avis sur une mission terminee (un seul avis par reservation, controle par le backend).
function ReviewForm({ bookingId, providerId }: { bookingId: string; providerId: string }) {
  const toast = useToast()
  const queryClient = useQueryClient()
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [error, setError] = useState(emptyError)
  const [sent, setSent] = useState(false)
  const mutation = useMutation({
    mutationFn: () => reviewsApi.create({ bookingId, rating, comment: comment.trim() }),
    onSuccess: () => {
      setSent(true)
      setError(emptyError)
      toast.success('Avis publié', 'Merci, ton avis aide les autres employeurs.')
      void queryClient.invalidateQueries({ queryKey: ['providers', 'reviews', providerId] })
      void queryClient.invalidateQueries({ queryKey: ['providers', 'detail', providerId] })
    },
    onError: (caught) => setError(getApiError(caught)),
  })

  if (sent) {
    return <Notice tone="success" title="Avis publié" message="Merci pour ton retour." />
  }

  return (
    <Card>
      <SectionTitle>Ton avis sur la mission</SectionTitle>
      <ErrorBanner message={error.message} fields={error.fields} />
      <View style={styles.stars} accessibilityRole="adjustable" accessibilityLabel={`Note : ${rating} sur 5`}>
        {[1, 2, 3, 4, 5].map((value) => (
          <Pressable key={value} accessibilityLabel={`${value} sur 5`} hitSlop={6} onPress={() => setRating(value)}>
            <MaterialIcons name={value <= rating ? 'star' : 'star-border'} size={36} color="#F5A524" />
          </Pressable>
        ))}
      </View>
      <TextField label="Commentaire (facultatif)" value={comment} onChangeText={setComment} multiline maxLength={1000} />
      <Button label="Publier l'avis" icon="send" loading={mutation.isPending} onPress={() => mutation.mutate()} />
    </Card>
  )
}

const styles = StyleSheet.create({
  stars: { flexDirection: 'row', gap: 4, justifyContent: 'center', paddingVertical: 4 },
})
