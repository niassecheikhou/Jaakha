import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { router } from 'expo-router'
import { useState } from 'react'
import { BookingCard, bookingFilterOptions, sortBookings, type BookingFilter } from '@/components/bookings'
import { confirmAction } from '@/components/confirm'
import { useToast } from '@/components/toast'
import { Button, ChoiceChips, EmptyState, ErrorBanner, Loading, Screen } from '@/components/ui'
import { bookingsApi, getApiError } from '@/lib/api'
import { bookingReference } from '@/lib/format'
import { employerCanCancel } from '@/lib/rules'
import type { Booking } from '@/lib/types'

const FILTERS: BookingFilter[] = ['ALL', 'REQUESTED', 'ACCEPTED', 'IN_PROGRESS', 'DONE', 'CANCELLED']

export default function EmployerBookingsScreen() {
  const toast = useToast()
  const queryClient = useQueryClient()
  const [filter, setFilter] = useState<BookingFilter>('ALL')
  const query = useQuery({ queryKey: ['bookings', 'me'], queryFn: bookingsApi.mine, refetchInterval: 30_000 })
  const cancel = useMutation({
    mutationFn: (booking: Booking) => bookingsApi.updateStatus(booking.id, 'CANCELLED'),
    onSuccess: (_, booking) => {
      toast.success('Réservation annulée', `${bookingReference(booking.id)} a été annulée.`)
      void queryClient.invalidateQueries({ queryKey: ['bookings', 'me'] })
    },
    onError: (error) => toast.error('Annulation impossible', getApiError(error).message),
  })
  const bookings = sortBookings(query.data ?? [])
  const shown = filter === 'ALL' ? bookings : bookings.filter((booking) => booking.status === filter)

  return (
    <Screen refreshing={query.isRefetching} onRefresh={() => void query.refetch()}>
      <ChoiceChips<BookingFilter> value={filter} onChange={setFilter} options={bookingFilterOptions(bookings, FILTERS)} />
      {query.isLoading && <Loading message="Chargement des réservations..." />}
      {query.isError && <ErrorBanner message={getApiError(query.error).message} />}
      {query.isSuccess && shown.length === 0 && (
        <EmptyState icon="event-busy" message={bookings.length === 0 ? "Aucune réservation pour l'instant. Choisis un prestataire dans l'onglet Prestataires." : 'Aucune réservation avec ce statut.'} />
      )}
      {shown.map((booking) => (
        <BookingCard
          key={booking.id}
          booking={booking}
          counterpart={booking.providerName}
          onPress={() => router.push({ pathname: '/reservation/[id]', params: { id: booking.id } })}
        >
          {employerCanCancel(booking.status) && (
            <Button
              label="Annuler"
              icon="close"
              variant="secondary"
              compact
              loading={cancel.isPending && cancel.variables?.id === booking.id}
              onPress={() => confirmAction(
                'Annuler la réservation',
                `Confirmes-tu l'annulation de ${bookingReference(booking.id)} avec ${booking.providerName} ?`,
                'Annuler la réservation',
                () => cancel.mutate(booking),
              )}
            />
          )}
          {booking.status === 'DONE' && (
            <Button
              label="Donner un avis"
              icon="star-outline"
              variant="secondary"
              compact
              onPress={() => router.push({ pathname: '/reservation/[id]', params: { id: booking.id } })}
            />
          )}
        </BookingCard>
      ))}
    </Screen>
  )
}
