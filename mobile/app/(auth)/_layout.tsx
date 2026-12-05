import { Stack } from 'expo-router'
import { colors } from '@/constants/theme'

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerTintColor: colors.primaryDark,
        headerTitleStyle: { fontWeight: '700' },
        contentStyle: { backgroundColor: colors.background },
        headerBackTitle: 'Retour',
      }}
    >
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="register" options={{ title: 'Créer un compte' }} />
      <Stack.Screen name="forgot-password" options={{ title: 'Mot de passe oublié' }} />
      <Stack.Screen name="reset-password" options={{ title: 'Nouveau mot de passe' }} />
      <Stack.Screen name="contact" options={{ title: 'Nous contacter' }} />
    </Stack>
  )
}
