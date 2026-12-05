import { useState } from 'react'
import { useToast } from '@/components/toast'
import { Button, Card, ErrorBanner, Muted, Notice, Screen, TextField } from '@/components/ui'
import { contactApi, emptyError, getApiError } from '@/lib/api'
import { EMAIL_HINT, EMAIL_REGEX } from '@/lib/rules'

// Formulaire de contact public (meme route que la page Contact du web).
export default function ContactScreen() {
  const toast = useToast()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState(emptyError)
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function submit() {
    if (!name.trim() || !message.trim()) {
      setError({ message: 'Ton nom et ton message sont obligatoires.', fields: {} })
      return
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      setError({ message: EMAIL_HINT, fields: {} })
      return
    }
    setSubmitting(true)
    setError(emptyError)
    try {
      await contactApi.create({ name: name.trim(), email: email.trim(), phone: phone.trim() || undefined, message: message.trim() })
      setSent(true)
      setMessage('')
      toast.success('Message envoyé', "L'équipe JAANKHA te répondra rapidement.")
    } catch (caught) {
      setError(getApiError(caught))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Screen>
      <Card>
        <Muted>Une question sur JAANKHA ? Écris-nous, nous te répondrons par email.</Muted>
        {sent && <Notice title="Message envoyé" message="Merci, ton message a bien été transmis." tone="success" />}
        <ErrorBanner message={error.message} fields={error.fields} />
        <TextField label="Nom" value={name} onChangeText={setName} maxLength={160} />
        <TextField label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" maxLength={255} />
        <TextField label="Téléphone (facultatif)" value={phone} onChangeText={setPhone} keyboardType="phone-pad" maxLength={40} />
        <TextField label="Message" value={message} onChangeText={setMessage} multiline maxLength={2000} />
        <Button label="Envoyer" icon="send" loading={submitting} onPress={submit} />
      </Card>
    </Screen>
  )
}
