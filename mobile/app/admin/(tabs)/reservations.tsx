import { useQuery } from '@tanstack/react-query'
import { router } from 'expo-router'
import { useState } from 'react'
import { AdminBookingCard, useAdminBookingStatus } from '@/components/admin-bookings'
import { bookingFilterOptions, sortBookings, type BookingFilter } from '@/components/bookings'
import { Button, ChoiceChips, EmptyState, ErrorBanner, Loading, Screen, TextField } from '@/components/ui'
import { adminApi, getApiError } from '@/lib/api'
import { bookingReference } from '@/lib/format'

const FILTERS: BookingFilter[] = ['ALL', 'REQUESTED', 'ACCEPTED', 'IN_PROGRESS', 'DONE', 'CANCELLED']

export default function AdminBookingsScreen() {
  const [filter, setFilter] = useState<BookingFilter>('ALL')
  const [search, setSearch] = useState('')
  const query = useQuery({ queryKey: ['admin', 'bookings'], queryFn: () => adminApi.bookings(), refetchInterval: 30_000 })
  const statusMutation = useAdminBookingStatus()
  const bookings = sortBookings(query.data ?? [])
  const term = search.trim().toLowerCase()
  const shown = bookings.filter((booking) => (
    (filter === 'ALL' || booking.status === filter)
    && (!term
      || bookingReference(booking.id).toLowerCase().includes(term)
      || booking.employerName.toLowerCase().includes(term)
      || booking.providerName.toLowerCase().includes(term)
      || booking.address.toLowerCase().includes(term))
  ))

  return (
    <Screen refreshing={query.isRefetching} onRefresh={() => void query.refetch()}>
      <Button label="Nouvelle réservation" icon="add" onPress={() => router.push('/admin/nouvelle-reservation')} />
      <TextField label="Rechercher" value={search} onChangeText={setSearch} placeholder="Référence, employeur, prestataire, adresse" />
      <ChoiceChips<BookingFilter> value={filter} onChange={setFilter} options={bookingFilterOptions(bookings, FILTERS)} />
      {query.isLoading && <Loading message="Chargement des réservations..." />}
      {query.isError && <ErrorBanner message={getApiError(query.error).message} />}
      {query.isSuccess && shown.length === 0 && <EmptyState icon="event-busy" message="Aucune réservation ne correspond." />}
      {shown.map((booking) => <AdminBookingCard key={booking.id} booking={booking} mutation={statusMutation} />)}
    </Screen>
  )
}
