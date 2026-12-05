import { Tabs } from 'expo-router'
import { tabIcon, tabScreenOptions } from '@/components/navigation'
import { useUnreadCount } from '@/components/notifications'

export default function EmployerLayout() {
  const unread = useUnreadCount()
  return (
    <Tabs screenOptions={tabScreenOptions}>
      <Tabs.Screen name="index" options={{ title: 'Prestataires', tabBarIcon: tabIcon('search') }} />
      <Tabs.Screen name="reservations" options={{ title: 'Réservations', tabBarIcon: tabIcon('event-note') }} />
      <Tabs.Screen
        name="notifications"
        options={{ title: 'Notifications', tabBarIcon: tabIcon('notifications-none'), tabBarBadge: unread > 0 ? unread : undefined }}
      />
      <Tabs.Screen name="profil" options={{ title: 'Mon profil', tabBarIcon: tabIcon('person-outline') }} />
    </Tabs>
  )
}
