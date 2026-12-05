import MaterialIcons from '@expo/vector-icons/MaterialIcons'
import type { BottomTabNavigationOptions } from '@react-navigation/bottom-tabs'
import { Alert, Platform, Pressable } from 'react-native'
import { colors } from '@/constants/theme'
import { useAuth } from '@/lib/auth'
import type { IconName } from './ui'

export function tabIcon(name: IconName) {
  function TabIcon({ color, size }: { color: string; size: number }) {
    return <MaterialIcons name={name} size={size} color={color} />
  }
  return TabIcon
}

// Options communes des barres d'onglets des espaces employeur, prestataire et administration.
export const tabScreenOptions: BottomTabNavigationOptions = {
  tabBarActiveTintColor: colors.primary,
  tabBarInactiveTintColor: colors.muted,
  headerTintColor: colors.primaryDark,
  headerTitleStyle: { fontWeight: '700' },
  sceneStyle: { backgroundColor: colors.background },
  headerRight: () => <LogoutButton />,
}

export function LogoutButton() {
  const { logout } = useAuth()
  function confirm() {
    if (Platform.OS === 'web') {
      void logout()
      return
    }
    Alert.alert('Déconnexion', 'Veux-tu te déconnecter ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Se déconnecter', style: 'destructive', onPress: () => void logout() },
    ])
  }
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Se déconnecter" onPress={confirm} hitSlop={10} style={{ paddingHorizontal: 16 }}>
      <MaterialIcons name="logout" size={22} color={colors.primaryDark} />
    </Pressable>
  )
}
