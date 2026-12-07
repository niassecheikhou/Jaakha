import { Tabs } from 'expo-router'
import { tabIcon, tabScreenOptions } from '@/components/navigation'

// Espace visiteur : consultable sans compte (la reservation demande une connexion).
export default function PublicLayout() {
  return (
    <Tabs screenOptions={{ ...tabScreenOptions, headerRight: undefined }}>
      <Tabs.Screen name="accueil" options={{ title: 'Accueil', headerShown: false, tabBarIcon: tabIcon('home') }} />
      <Tabs.Screen name="services" options={{ title: 'Nos services', tabBarLabel: 'Services', tabBarIcon: tabIcon('cleaning-services') }} />
      <Tabs.Screen name="nos-prestataires" options={{ title: 'Prestataires', tabBarIcon: tabIcon('search') }} />
      <Tabs.Screen name="connexion" options={{ title: 'Connexion', headerShown: false, tabBarIcon: tabIcon('login') }} />
    </Tabs>
  )
}
