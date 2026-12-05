import { router } from 'expo-router'
import { useState } from 'react'
import { Button, Card, ErrorBanner, Muted, Notice, Screen, TextField } from '@/components/ui'
import { authApi, emptyError, getApiError } from '@/lib/api'

export default function ForgotPasswordScreen() {
  const [identifier, setIdentifier] = useState('')
  const [error, setError] = useState(emptyError)
  const [sentMessage, setSentMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function submit() {
    if (!identifier.trim()) {
      setError({ message: 'Renseigne ton email ou ton téléphone.', fields: {} })
      return
    }
    setSubmitting(true)
    setError(emptyError)
    try {
      const response = await authApi.forgotPassword(identifier.trim())
      setSentMessage(response.message)
    } catch (caught) {
      setError(getApiError(caught))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Screen>
      <Card>
        <Muted>Indique l&apos;email ou le téléphone de ton compte : tu recevras un lien par email pour choisir un nouveau mot de passe.</Muted>
        <ErrorBanner message={error.message} fields={error.fields} />
        {sentMessage ? <Notice title="Demande envoyée" message={sentMessage} tone="success" /> : null}
        <TextField label="Email ou téléphone" value={identifier} onChangeText={setIdentifier} autoCapitalize="none" keyboardType="email-address" />
        <Button label="Envoyer le lien" icon="mail-outline" loading={submitting} onPress={submit} />
      </Card>
      <Card>
        <Muted>Le lien reçu contient un code de réinitialisation. Tu peux l&apos;ouvrir dans ton navigateur ou coller ce code dans l&apos;application.</Muted>
        <Button label="J'ai reçu un code" variant="secondary" icon="vpn-key" onPress={() => router.push('/reset-password')} />
      </Card>
    </Screen>
  )
}
