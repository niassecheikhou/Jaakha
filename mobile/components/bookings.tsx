import { Pressable, StyleSheet, Text, View } from 'react-native'
import type { ReactNode } from 'react'
import { colors, radius, spacing } from '@/constants/theme'
import { bookingReference, formatDate, formatTime } from '@/lib/format'
import type { Booking, BookingStatus } from '@/lib/types'
import { StatusBadge } from './ui'

export type BookingFilter = 'ALL' | BookingStatus

export const bookingFilterLabels: Record<BookingFilter, string> = {
  ALL: 'Toutes',
  REQUESTED: 'Demandées',
  ACCEPTED: 'Acceptées',
  IN_PROGRESS: 'En cours',
  DONE: 'Terminées',
  CANCELLED: 'Annulées',
}

export function bookingFilterOptions(bookings: Booking[], filters: BookingFilter[]) {
  return filters.map((value) => ({
    value,
    label: bookingFilterLabels[value],
    count: value === 'ALL' ? bookings.length : bookings.filter((booking) => booking.status === value).length,
  }))
}

// Plus recentes d'abord.
export function sortBookings(bookings: Booking[]) {
  return [...bookings].sort((first, second) => second.createdAt.localeCompare(first.createdAt))
}

// Carte d'une reservation. counterpart : nom affiche (prestataire pour l'employeur, employeur pour le prestataire).
export function BookingCard({
  booking,
  counterpart,
  onPress,
  children,
}: {
  booking: Booking
  counterpart: string
  onPress?: () => void
  children?: ReactNode
}) {
  const content = (
    <>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.reference}>{bookingReference(booking.id)}</Text>
          <Text style={styles.name}>{counterpart}</Text>
        </View>
        <StatusBadge status={booking.status} />
      </View>
      <Text style={styles.detail}>
        {formatDate(booking.serviceDate)} à {formatTime(booking.startTime)} · {booking.durationHours} h
      </Text>
      <Text style={styles.detail} numberOfLines={2}>{booking.address}</Text>
      {children ? <View style={styles.actions}>{children}</View> : null}
    </>
  )
  if (!onPress) {
    return <View style={styles.card}>{content}</View>
  }
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.card, pressed && { opacity: 0.7 }]}>
      {content}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  headerText: { flex: 1 },
  reference: { fontSize: 12, color: colors.muted, fontWeight: '600', letterSpacing: 0.4 },
  name: { fontSize: 17, fontWeight: '700', color: colors.text },
  detail: { fontSize: 14, color: colors.muted },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.sm },
})
