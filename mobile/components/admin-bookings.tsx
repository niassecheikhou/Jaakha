import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Text, StyleSheet } from 'react-native'
import { colors } from '@/constants/theme'
import { adminApi, getApiError } from '@/lib/api'
import { bookingReference, formatStatus } from '@/lib/format'
import { adminCanCancel, nextBookingStep } from '@/lib/rules'
import type { Booking, BookingStatus } from '@/lib/types'
import { BookingCard } from './bookings'
import { confirmAction } from './confirm'
import { useToast } from './toast'
import { Button } from './ui'

export function useAdminBookingStatus() {
  const toast = useToast()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ booking, status }: { booking: Booking; status: BookingStatus }) => adminApi.updateBookingStatus(booking.id, status),
    onSuccess: (_, { booking, status }) => {
      toast.success('Réservation mise à jour', `${bookingReference(booking.id)} est maintenant « ${formatStatus(status)} ».`)
      void queryClient.invalidateQueries({ queryKey: ['admin', 'bookings'] })
    },
    onError: (error) => toast.error('Réservation non mise à jour', getApiError(error).message),
  })
}

// Reservation vue par l'administration : etape suivante du cycle et annulation.
export function AdminBookingCard({ booking, mutation }: { booking: Booking; mutation: ReturnType<typeof useAdminBookingStatus> }) {
  const step = nextBookingStep(booking.status)
  const busy = mutation.isPending && mutation.variables?.booking.id === booking.id
  function change(status: BookingStatus, label: string) {
    confirmAction(
      label,
      `${bookingReference(booking.id)} (${booking.employerName} avec ${booking.providerName}) passera au statut « ${formatStatus(status)} ».`,
      'Confirmer',
      () => mutation.mutate({ booking, status }),
    )
  }
  return (
    <BookingCard booking={booking} counterpart={`${booking.employerName} → ${booking.providerName}`}>
      {booking.instructions ? <Text style={styles.instructions}>Instructions : {booking.instructions}</Text> : null}
      {step && (
        <Button
          label={step.label}
          icon={step.target === 'ACCEPTED' ? 'check' : step.target === 'IN_PROGRESS' ? 'play-arrow' : 'flag'}
          compact
          loading={busy}
          disabled={mutation.isPending}
          onPress={() => change(step.target, step.label)}
        />
      )}
      {adminCanCancel(booking.status) && (
        <Button label="Annuler" icon="close" variant="secondary" compact disabled={mutation.isPending} onPress={() => change('CANCELLED', 'Annuler la réservation')} />
      )}
    </BookingCard>
  )
}

const styles = StyleSheet.create({
  instructions: { width: '100%', fontSize: 14, color: colors.muted },
})
