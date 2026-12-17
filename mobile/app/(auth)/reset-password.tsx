import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { useToast } from '@/components/toast'
import { Button, Card, ErrorBanner, Muted, Screen, TextField } from '@/components/ui'
import { authApi, emptyError, getApiError } from '@/lib/api'
import { PASSWORD_HINT, PASSWORD_REGEX } from '@/lib/rules'

// Nouveau mot de passe a partir du code recu par email (parametre "token" du lien).
export default function ResetPasswordScreen() {
  const params = useLocalSearchParams<{ token?: string }>()
  const toast = useToast()
  const [token, setToken] = useState(params.token ?? '')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState(emptyError)
  const [submitting, setSubmitting] = useState(false)

  async function submit() {
    // Lien colle en entier : on garde seulement la valeur du parametre token.
    const cleanToken = token.trim().replace(/^.*[?&]token=/, '').split('&')[0]
    if (!cleanToken) {
      setError({ message: 'Colle le code reçu par email.', fields: {} })
      return
    }
    if (!PASSWORD_REGEX.test(password)) {
      setError({ message: PASSWORD_HINT, fields: {} })
      return
    }
    if (password !== confirmation) {
      setError({ message: 'Les deux mots de passe ne sont pas identiques.', fields: {} })
      return
    }
    setSubmitting(true)
    setError(emptyError)
    try {
      const response = await authApi.resetPassword(cleanToken, password)
      toast.success('Mot de passe modifié', response.message)
      router.replace('/connexion')
    } catch (caught) {
      setError(getApiError(caught))
      setSubmitting(false)
    }
  }

  return (
    <Screen>
      <Card>
        <Muted>Colle le code (ou le lien complet) reçu par email, puis choisis ton nouveau mot de passe.</Muted>
        <ErrorBanner message={error.message} fields={error.fields} />
        <TextField label="Code de réinitialisation" value={token} onChangeText={setToken} autoCapitalize="none" autoCorrect={false} />
        <TextField label="Nouveau mot de passe" value={password} onChangeText={setPassword} secure hint={PASSWORD_HINT} />
        <TextField label="Confirmer le mot de passe" value={confirmation} onChangeText={setConfirmation} secure />
        <Button label="Enregistrer" icon="lock-reset" loading={submitting} onPress={submit} />
      </Card>
    </Screen>
  )
}
