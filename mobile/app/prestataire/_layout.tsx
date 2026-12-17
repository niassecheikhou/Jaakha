import { useQuery } from '@tanstack/react-query'
import { Tabs } from 'expo-router'
import { tabIcon, tabScreenOptions } from '@/components/navigation'
import { useUnreadCount } from '@/components/notifications'
import { bookingsApi } from '@/lib/api'

export default function ProviderLayout() {
  const unread = useUnreadCount()
  const bookingsQuery = useQuery({ queryKey: ['bookings', 'me'], queryFn: bookingsApi.mine, refetchInterval: 30_000 })
  const pending = bookingsQuery.data?.filter((booking) => booking.status === 'REQUESTED').length ?? 0
  return (
    <Tabs screenOptions={tabScreenOptions}>
      <Tabs.Screen
        name="index"
        options={{ title: 'Demandes reçues', tabBarLabel: 'Demandes', tabBarIcon: tabIcon('work-outline'), tabBarBadge: pending > 0 ? pending : undefined }}
      />
      <Tabs.Screen name="prestataires" options={{ title: 'Prestataires', tabBarIcon: tabIcon('search') }} />
      <Tabs.Screen
        name="notifications"
        options={{ title: 'Notifications', tabBarIcon: tabIcon('notifications-none'), tabBarBadge: unread > 0 ? unread : undefined }}
      />
      <Tabs.Screen name="profil" options={{ title: 'Mon profil', tabBarIcon: tabIcon('person-outline') }} />
    </Tabs>
  )
}
