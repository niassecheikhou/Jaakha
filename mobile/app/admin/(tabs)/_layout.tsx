import { useQuery } from '@tanstack/react-query'
import { Tabs } from 'expo-router'
import { tabIcon, tabScreenOptions } from '@/components/navigation'
import { useUnreadCount } from '@/components/notifications'
import { adminApi } from '@/lib/api'
import { countPendingApprovals } from '@/lib/rules'

export default function AdminTabsLayout() {
  const unread = useUnreadCount()
  const usersQuery = useQuery({ queryKey: ['admin', 'users'], queryFn: adminApi.users, refetchInterval: 30_000 })
  const providersQuery = useQuery({ queryKey: ['admin', 'providers'], queryFn: () => adminApi.providers() })
  const bookingsQuery = useQuery({ queryKey: ['admin', 'bookings'], queryFn: () => adminApi.bookings(), refetchInterval: 30_000 })
  const pendingApprovals = countPendingApprovals(usersQuery.data ?? [], providersQuery.data ?? [])
  const requested = bookingsQuery.data?.filter((booking) => booking.status === 'REQUESTED').length ?? 0

  return (
    <Tabs screenOptions={tabScreenOptions}>
      <Tabs.Screen name="index" options={{ title: 'Tableau de bord', tabBarLabel: 'Accueil', tabBarIcon: tabIcon('dashboard') }} />
      <Tabs.Screen
        name="comptes"
        options={{ title: 'Comptes', tabBarIcon: tabIcon('people-outline'), tabBarBadge: pendingApprovals > 0 ? pendingApprovals : undefined }}
      />
      <Tabs.Screen
        name="reservations"
        options={{ title: 'Réservations', tabBarIcon: tabIcon('event-note'), tabBarBadge: requested > 0 ? requested : undefined }}
      />
      <Tabs.Screen name="plus" options={{ title: 'Plus', tabBarIcon: tabIcon('menu'), tabBarBadge: unread > 0 ? unread : undefined }} />
    </Tabs>
  )
}
