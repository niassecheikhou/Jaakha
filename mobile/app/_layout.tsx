import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Stack } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { useEffect, useState } from 'react'
import { View } from 'react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { ToastProvider } from '@/components/toast'
import { colors } from '@/constants/theme'
import { AuthProvider, useAuth } from '@/lib/auth'
import { isAdministrationRole } from '@/lib/rules'
import { markActivity } from '@/lib/session'

void SplashScreen.preventAutoHideAsync()

export default function RootLayout() {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: { retry: 1, staleTime: 15_000 },
    },
  }))

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <AuthProvider>
            <RootNavigator />
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  )
}

// Chaque espace n'est accessible qu'au role concerne (Stack.Protected) : un compte deconnecte
// revient sur la connexion, un compte connecte ne voit que son espace.
function RootNavigator() {
  const { ready, user } = useAuth()
  const role = user?.role
  const isEmployer = role === 'EMPLOYEUR'
  const isAdministration = isAdministrationRole(role)

  useEffect(() => {
    if (ready) {
      void SplashScreen.hideAsync()
    }
  }, [ready])

  if (!ready) {
    return null
  }

  return (
    // Tout toucher compte comme une activite (deconnexion apres 30 minutes sans action).
    <View style={{ flex: 1 }} onStartShouldSetResponderCapture={() => {
      markActivity()
      return false
    }}>
      <Stack
        screenOptions={{
          headerTintColor: colors.primaryDark,
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: colors.background },
          headerBackTitle: 'Retour',
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        {/* Fiche publique d'un prestataire : visible avec ou sans connexion. */}
        <Stack.Screen name="prestataires/[id]" options={{ title: 'Prestataire' }} />
        {/* Visiteur : accueil, services, prestataires et connexion, sans compte. */}
        <Stack.Protected guard={!user}>
          <Stack.Screen name="(public)" options={{ headerShown: false }} />
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        </Stack.Protected>
        <Stack.Protected guard={isEmployer}>
          <Stack.Screen name="employeur" options={{ headerShown: false }} />
          <Stack.Screen name="reservation/[id]" options={{ title: 'Réservation' }} />
        </Stack.Protected>
        <Stack.Protected guard={role === 'PRESTATAIRE'}>
          <Stack.Screen name="prestataire" options={{ headerShown: false }} />
        </Stack.Protected>
        <Stack.Protected guard={isAdministration}>
          <Stack.Screen name="admin" options={{ headerShown: false }} />
        </Stack.Protected>
      </Stack>
      <StatusBar style="dark" />
    </View>
  )
}
