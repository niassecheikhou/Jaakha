import { useState } from 'react'
import { Text } from 'react-native'
import { useToast } from '@/components/toast'
import { Button, Card, ChoiceChips, ErrorBanner, Muted, Screen, styles, TextField } from '@/components/ui'
import { emptyError, getApiError } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { EMAIL_HINT, EMAIL_REGEX, PASSWORD_HINT, PASSWORD_REGEX, PHONE_HINT, PHONE_REGEX } from '@/lib/rules'
import type { Gender, UserRole } from '@/lib/types'

export default function RegisterScreen() {
  const { register } = useAuth()
  const toast = useToast()
  const [role, setRole] = useState<UserRole>('EMPLOYEUR')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('+22177')
  const [password, setPassword] = useState('')
  const [gender, setGender] = useState<Gender | ''>('')
  const [error, setError] = useState(emptyError)
  const [submitting, setSubmitting] = useState(false)

  // Memes controles que le backend (RegisterRequest) : evite un aller-retour inutile.
  function localErrors() {
    const fields: Record<string, string> = {}
    if (fullName.trim().length < 5) {
      fields.fullName = 'Le nom complet doit contenir au moins 5 caractères.'
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      fields.email = EMAIL_HINT
    }
    if (!PHONE_REGEX.test(phone.trim())) {
      fields.phone = PHONE_HINT
    }
    if (!PASSWORD_REGEX.test(password)) {
      fields.password = PASSWORD_HINT
    }
    if (!gender) {
      fields.gender = 'Indique ton sexe.'
    }
    return fields
  }

  async function submit() {
    const fields = localErrors()
    if (Object.keys(fields).length > 0) {
      setError({ message: 'Corrige les champs indiqués.', fields })
      return
    }
    if (!gender) {
      return
    }
    setSubmitting(true)
    setError(emptyError)
    try {
      const user = await register({ fullName: fullName.trim(), email: email.trim(), phone: phone.trim(), password, role, gender })
      toast.success('Compte créé', user.active
        ? `Bienvenue ${user.fullName}.`
        : "Complète ton dossier pour que l'administration valide ton compte.")
    } catch (caught) {
      setError(getApiError(caught))
      setSubmitting(false)
    }
  }

  return (
    <Screen>
      <Card>
        <ChoiceChips<UserRole>
          label="Je suis"
          value={role}
          onChange={setRole}
          options={[
            { value: 'EMPLOYEUR', label: 'Employeur' },
            { value: 'PRESTATAIRE', label: 'Prestataire' },
          ]}
        />
        <Muted>
          {role === 'EMPLOYEUR'
            ? 'Tu cherches une personne de confiance pour le ménage, la cuisine ou la garde d’enfants.'
            : 'Tu proposes tes services. Ton dossier sera vérifié avant d’être visible.'}
        </Muted>
        <ErrorBanner message={error.message} />
        <ChoiceChips<Gender | ''>
          label="Sexe"
          value={gender}
          onChange={setGender}
          options={[
            { value: 'FEMME', label: 'Femme' },
            { value: 'HOMME', label: 'Homme' },
          ]}
        />
        {error.fields.gender ? <Text style={styles.fieldError}>{error.fields.gender}</Text> : null}
        <Muted>Sur les pages publiques, ton profil est illustré par un avatar de femme ou d&apos;homme : ta photo reste privée.</Muted>
        <TextField label="Nom complet" value={fullName} onChangeText={setFullName} autoComplete="name" error={error.fields.fullName} />
        <TextField
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          error={error.fields.email}
        />
        <TextField label="Téléphone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" hint={PHONE_HINT} error={error.fields.phone} />
        <TextField label="Mot de passe" value={password} onChangeText={setPassword} secure autoComplete="new-password" hint={PASSWORD_HINT} error={error.fields.password} />
        <Button label="Créer mon compte" icon="person-add" loading={submitting} onPress={submit} />
      </Card>
    </Screen>
  )
}
