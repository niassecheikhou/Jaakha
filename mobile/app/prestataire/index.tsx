import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { PendingValidationNotice } from '@/components/account-status'
import { BookingCard, bookingFilterOptions, sortBookings, type BookingFilter } from '@/components/bookings'
import { confirmAction } from '@/components/confirm'
import { useToast } from '@/components/toast'
import { Button, ChoiceChips, EmptyState, ErrorBanner, Loading, Muted, Screen } from '@/components/ui'
import { bookingsApi, getApiError } from '@/lib/api'
import { bookingReference, formatStatus } from '@/lib/format'
import { nextBookingStep } from '@/lib/rules'
import type { Booking, BookingStatus } from '@/lib/types'

const FILTERS: BookingFilter[] = ['ALL', 'REQUESTED', 'ACCEPTED', 'IN_PROGRESS', 'DONE', 'CANCELLED']

// Demandes recues par le prestataire : il accepte, demarre puis termine chaque mission.
export default function ProviderRequestsScreen() {
  const toast = useToast()
  const queryClient = useQueryClient()
  const [filter, setFilter] = useState<BookingFilter>('ALL')
  const query = useQuery({ queryKey: ['bookings', 'me'], queryFn: bookingsApi.mine, refetchInterval: 30_000 })
  const advance = useMutation({
    mutationFn: ({ booking, status }: { booking: Booking; status: BookingStatus }) => bookingsApi.updateStatus(booking.id, status),
    onSuccess: (_, { booking, status }) => {
      toast.success('Réservation mise à jour', `${bookingReference(booking.id)} est maintenant « ${formatStatus(status)} ».`)
      void queryClient.invalidateQueries({ queryKey: ['bookings', 'me'] })
    },
    onError: (error) => toast.error('Mise à jour impossible', getApiError(error).message),
  })
  const bookings = sortBookings(query.data ?? [])
  const shown = filter === 'ALL' ? bookings : bookings.filter((booking) => booking.status === filter)

  return (
    <Screen refreshing={query.isRefetching} onRefresh={() => void query.refetch()}>
      <PendingValidationNotice />
      <Muted>Accepte les demandes, puis indique le début et la fin de chaque mission.</Muted>
      <ChoiceChips<BookingFilter> value={filter} onChange={setFilter} options={bookingFilterOptions(bookings, FILTERS)} />
      {query.isLoading && <Loading message="Chargement des demandes..." />}
      {query.isError && <ErrorBanner message={getApiError(query.error).message} />}
      {query.isSuccess && shown.length === 0 && (
        <EmptyState icon="inbox" message={bookings.length === 0 ? 'Aucune demande reçue pour le moment.' : 'Aucune demande avec ce statut.'} />
      )}
      {shown.map((booking) => {
        const step = nextBookingStep(booking.status)
        const busy = advance.isPending && advance.variables?.booking.id === booking.id
        return (
          <BookingCard key={booking.id} booking={booking} counterpart={booking.employerName}>
            {booking.instructions ? <Muted>Instructions : {booking.instructions}</Muted> : null}
            {step && (
              <Button
                label={step.label}
                icon={step.target === 'ACCEPTED' ? 'check' : step.target === 'IN_PROGRESS' ? 'play-arrow' : 'flag'}
                compact
                loading={busy}
                onPress={() => confirmAction(
                  step.label,
                  `${bookingReference(booking.id)} avec ${booking.employerName} passera au statut « ${formatStatus(step.target)} ».`,
                  'Confirmer',
                  () => advance.mutate({ booking, status: step.target }),
                )}
              />
            )}
          </BookingCard>
        )
      })}
    </Screen>
  )
}
