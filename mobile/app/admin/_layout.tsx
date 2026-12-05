import { useQuery } from '@tanstack/react-query'
import { Stack } from 'expo-router'
import { useEffect } from 'react'
import { colors } from '@/constants/theme'
import { authApi } from '@/lib/api'
import { useAuth } from '@/lib/auth'

// Espace d'administration. Un administrateur pas encore valide ne voit que l'ecran d'attente
// (il complete son dossier) ; il bascule sur le tableau de bord des que le super administrateur le valide.
export default function AdminLayout() {
  const { user, refreshUser } = useAuth()
  const isAdmin = user?.role === 'ADMIN'
  const pending = isAdmin && !user.active

  // Suivi du compte : toutes les 5 s pendant l'attente, puis toutes les 30 s
  // (un administrateur invalide repasse aussitot sur l'ecran d'attente).
  const meQuery = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: authApi.me,
    enabled: isAdmin,
    refetchInterval: pending ? 5_000 : 30_000,
  })
  const freshUser = meQuery.data
  useEffect(() => {
    if (freshUser && user && (freshUser.active !== user.active || freshUser.role !== user.role)) {
      refreshUser(freshUser)
    }
  }, [freshUser, refreshUser, user])

  return (
    <Stack
      screenOptions={{
        headerTintColor: colors.primaryDark,
        headerTitleStyle: { fontWeight: '700' },
        contentStyle: { backgroundColor: colors.background },
        headerBackTitle: 'Retour',
      }}
    >
      <Stack.Protected guard={!pending}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="compte/[id]" options={{ title: 'Compte' }} />
        <Stack.Screen name="profils" options={{ title: 'Profils prestataires' }} />
        <Stack.Screen name="nouveau-compte" options={{ title: 'Nouveau compte' }} />
        <Stack.Screen name="nouvelle-reservation" options={{ title: 'Nouvelle réservation' }} />
        <Stack.Screen name="historique" options={{ title: 'Historique des actions' }} />
        <Stack.Screen name="messages" options={{ title: 'Messages de contact' }} />
        <Stack.Screen name="notifications" options={{ title: 'Notifications' }} />
        <Stack.Screen name="profil" options={{ title: 'Mon profil' }} />
      </Stack.Protected>
      <Stack.Protected guard={pending}>
        <Stack.Screen name="en-attente" options={{ title: 'Compte en attente' }} />
      </Stack.Protected>
    </Stack>
  )
}
