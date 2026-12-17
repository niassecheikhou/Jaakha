import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useToast } from '@/components/toast'
import { Button, Card, ChoiceChips, ErrorBanner, Muted, Notice, Screen, TextField } from '@/components/ui'
import { adminApi, emptyError, getApiError } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { formatRole } from '@/lib/format'
import { EMAIL_HINT, EMAIL_REGEX, isSuperAdminRole, PASSWORD_HINT, PASSWORD_REGEX, PHONE_HINT, PHONE_REGEX } from '@/lib/rules'
import type { CreatableRole, Gender } from '@/lib/types'

// Creation d'un compte par l'administration (ADMIN reserve au super administrateur).
export default function AdminCreateUserScreen() {
  const { user } = useAuth()
  const toast = useToast()
  const queryClient = useQueryClient()
  const allowAdmin = isSuperAdminRole(user?.role)
  const [role, setRole] = useState<CreatableRole>('EMPLOYEUR')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('+22177')
  const [password, setPassword] = useState('')
  const [gender, setGender] = useState<Gender | ''>('')
  const [error, setError] = useState(emptyError)
  const [created, setCreated] = useState('')

  const mutation = useMutation({
    mutationFn: () => adminApi.createUser({ fullName: fullName.trim(), email: email.trim(), phone: phone.trim(), password, role, gender: gender || undefined }),
    onSuccess: (account) => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'users'] })
      setCreated(`Compte ${formatRole(account.role).toLowerCase()} créé pour ${account.fullName}.`)
      toast.success('Compte créé', account.fullName)
      setFullName('')
      setEmail('')
      setPhone('+22177')
      setPassword('')
      setGender('')
      setError(emptyError)
    },
    onError: (caught) => setError(getApiError(caught)),
  })

  function submit() {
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
    if (Object.keys(fields).length > 0) {
      setError({ message: 'Corrige les champs indiqués.', fields })
      return
    }
    setCreated('')
    mutation.mutate()
  }

  const roles: { value: CreatableRole; label: string }[] = [
    { value: 'EMPLOYEUR', label: 'Employeur' },
    { value: 'PRESTATAIRE', label: 'Prestataire' },
  ]
  if (allowAdmin) {
    roles.push({ value: 'ADMIN', label: 'Administrateur' })
  }

  return (
    <Screen>
      <Card>
        <Muted>Le compte est rattaché à toi : tu en assures la gestion et la validation.</Muted>
        {created ? <Notice tone="success" title="Compte créé" message={created} /> : null}
        <ErrorBanner message={error.message} />
        <ChoiceChips<CreatableRole> label="Rôle" value={role} onChange={setRole} options={roles} />
        <ChoiceChips<Gender | ''>
          label="Sexe (facultatif, le compte pourra le renseigner)"
          value={gender}
          onChange={setGender}
          options={[
            { value: '', label: 'Non précisé' },
            { value: 'FEMME', label: 'Femme' },
            { value: 'HOMME', label: 'Homme' },
          ]}
        />
        <TextField label="Nom complet" value={fullName} onChangeText={setFullName} error={error.fields.fullName} />
        <TextField label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" error={error.fields.email} />
        <TextField label="Téléphone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" hint={PHONE_HINT} error={error.fields.phone} />
        <TextField label="Mot de passe provisoire" value={password} onChangeText={setPassword} secure hint={PASSWORD_HINT} error={error.fields.password} />
        <Button label="Créer le compte" icon="person-add" loading={mutation.isPending} onPress={submit} />
      </Card>
    </Screen>
  )
}
