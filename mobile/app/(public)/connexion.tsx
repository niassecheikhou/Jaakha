import { Image } from 'expo-image'
import { Link, router } from 'expo-router'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useToast } from '@/components/toast'
import { Button, Card, ErrorBanner, Notice, Screen, TextField } from '@/components/ui'
import { colors, spacing } from '@/constants/theme'
import { emptyError, getApiError } from '@/lib/api'
import { useAuth } from '@/lib/auth'

export default function LoginScreen() {
  const { login, notice, clearNotice } = useAuth()
  const toast = useToast()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(emptyError)
  const [submitting, setSubmitting] = useState(false)

  async function submit() {
    if (!identifier.trim() || !password) {
      setError({ message: 'Renseigne ton email (ou téléphone) et ton mot de passe.', fields: {} })
      return
    }
    setSubmitting(true)
    setError(emptyError)
    try {
      const user = await login({ identifier: identifier.trim(), password })
      toast.success('Connexion réussie', `Bienvenue ${user.fullName}.`)
    } catch (caught) {
      setError(getApiError(caught))
      setSubmitting(false)
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Screen contentStyle={styles.content}>
        <View style={styles.brand}>
          <Image source={require('@/assets/images/logo.png')} style={styles.logo} contentFit="contain" accessibilityLabel="JAANKHA" />
          <Text style={styles.tagline}>Des prestataires de services domestiques vérifiés, en toute confiance.</Text>
        </View>
        <Card>
          {notice && !error.message && <Notice title="Session terminée" message={notice} tone="warning" />}
          <ErrorBanner message={error.message} fields={error.fields} />
          <TextField
            label="Email ou téléphone"
            value={identifier}
            onChangeText={(value) => {
              setIdentifier(value)
              clearNotice()
            }}
            autoCapitalize="none"
            autoComplete="username"
            keyboardType="email-address"
            placeholder="nom@gmail.com ou +22177..."
          />
          <TextField label="Mot de passe" value={password} onChangeText={setPassword} secure autoComplete="password" onSubmitEditing={submit} />
          <Button label="Se connecter" icon="login" loading={submitting} onPress={submit} />
          <Link href="/forgot-password" style={styles.link}>Mot de passe oublié ?</Link>
        </Card>
        <Card>
          <Text style={styles.question}>Pas encore de compte ?</Text>
          <Button label="Créer un compte" variant="secondary" icon="person-add" onPress={() => router.push('/register')} />
        </Card>
        <Link href="/contact" style={styles.link}>Une question ? Nous contacter</Link>
      </Screen>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { justifyContent: 'center', flexGrow: 1 },
  brand: { alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
  logo: { width: 140, height: 140 },
  tagline: { textAlign: 'center', color: colors.muted, fontSize: 15, paddingHorizontal: spacing.lg },
  link: { color: colors.primary, fontWeight: '600', textAlign: 'center', paddingVertical: spacing.sm },
  question: { color: colors.text, fontSize: 15 },
})
