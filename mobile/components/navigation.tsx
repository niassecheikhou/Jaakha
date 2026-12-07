import MaterialIcons from '@expo/vector-icons/MaterialIcons'
import type { Tabs } from 'expo-router'
import type { ComponentProps } from 'react'
import { Alert, type ColorValue, Platform, Pressable } from 'react-native'
import { colors } from '@/constants/theme'
import { useAuth } from '@/lib/auth'
import type { IconName } from './ui'

export function tabIcon(name: IconName) {
  function TabIcon({ color, size }: { color: ColorValue; size: number }) {
    return <MaterialIcons name={name} size={size} color={typeof color === 'number' || color == null ? undefined : color} />
  }
  return TabIcon
}

// Options d'ecran des onglets d'expo-router (forme objet, sans la variante fonction).
type TabsScreenOptions = Exclude<NonNullable<ComponentProps<typeof Tabs>['screenOptions']>, (...args: never[]) => unknown>

// Options communes des barres d'onglets des espaces employeur, prestataire et administration.
export const tabScreenOptions: TabsScreenOptions = {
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
