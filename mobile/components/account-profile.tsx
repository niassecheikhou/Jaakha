import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { View } from 'react-native'
import { accountApi, authApi, emptyError, getApiError, providersApi } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { PHONE_HINT, PHONE_REGEX } from '@/lib/rules'
import type { AccountProfile, Availability, DayOfWeek, Gender, User } from '@/lib/types'
import { IdentityDocumentsUploader, ProfilePhotoUploader } from './media'
import { useToast } from './toast'
import { Button, Card, ChoiceChips, ErrorBanner, InfoRow, Loading, Muted, SectionTitle, StatusBadge, TextField } from './ui'

const WEEK_DAYS: DayOfWeek[] = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY']

// Disponibilites par defaut du profil public (identiques au web : du lundi au samedi, 8h-18h).
function defaultAvailability(): Availability[] {
  return WEEK_DAYS.map((dayOfWeek) => ({ dayOfWeek, startTime: '08:00', endTime: '18:00' }))
}

// Dossier du compte connecte : photo, piece d'identite et informations selon le role.
export function AccountProfileCard() {
  const { user } = useAuth()
  const profileQuery = useQuery({ queryKey: ['account', 'me'], queryFn: accountApi.mine, retry: false })
  if (!user) {
    return null
  }
  if (profileQuery.isLoading) {
    return <Loading message="Chargement du dossier..." />
  }
  if (profileQuery.isError || !profileQuery.data) {
    return <ErrorBanner message={getApiError(profileQuery.error).message} />
  }
  const profile = profileQuery.data
  return (
    <>
      <Card>
        <SectionTitle>Photo et pièce d&apos;identité</SectionTitle>
        <ProfilePhotoUploader name={user.fullName} photoUrl={profile.photoUrl} />
        {user.role !== 'SUPER_ADMIN' && (
          <IdentityDocumentsUploader frontUrl={profile.identityPhotoUrl} backUrl={profile.identityPhotoBackUrl} />
        )}
      </Card>
      <Card>
        <SectionTitle>Compte</SectionTitle>
        <InfoRow label="Nom complet" value={user.fullName} />
        <InfoRow label="Email" value={user.email} />
        <InfoRow label="Téléphone" value={user.phone} />
      </Card>
      {user.role === 'PRESTATAIRE' && <ProviderPublicStatus />}
      {user.role !== 'SUPER_ADMIN' && <ProfileForm key={profile.id} user={user} profile={profile} />}
    </>
  )
}

function ProviderPublicStatus() {
  const query = useQuery({ queryKey: ['providers', 'me'], queryFn: providersApi.mine, retry: false })
  if (!query.data) {
    return null
  }
  return (
    <Card>
      <SectionTitle>Profil public</SectionTitle>
      <StatusBadge status={query.data.status} />
      <Muted>
        {query.data.status === 'APPROVED'
          ? 'Ton profil est visible par les employeurs.'
          : "Ton profil sera visible par les employeurs une fois validé par l'administration."}
      </Muted>
    </Card>
  )
}

function ProfileForm({ user, profile }: { user: User; profile: AccountProfile }) {
  const { refreshUser } = useAuth()
  const toast = useToast()
  const queryClient = useQueryClient()
  const isProvider = user.role === 'PRESTATAIRE'
  const isAdmin = user.role === 'ADMIN'
  const [zone, setZone] = useState(profile.zone ?? '')
  const [address, setAddress] = useState(profile.address ?? '')
  const [bio, setBio] = useState(profile.bio ?? '')
  const [monthlyRate, setMonthlyRate] = useState(profile.monthlyRate ? String(profile.monthlyRate) : '')
  const [experienceYears, setExperienceYears] = useState(String(profile.experienceYears ?? 0))
  const [skills, setSkills] = useState(profile.skills.join(', '))
  const [guardianFullName, setGuardianFullName] = useState(profile.guardianFullName ?? '')
  const [guardianPhone, setGuardianPhone] = useState(profile.guardianPhone ?? '+22177')
  const [gender, setGender] = useState<Gender | ''>(user.gender ?? '')
  const [error, setError] = useState(emptyError)

  const mutation = useMutation({
    mutationFn: async () => {
      const skillList = skills.split(',').map((item) => item.trim()).filter(Boolean)
      const rate = Number(monthlyRate.replace(/\s/g, ''))
      const experience = Number(experienceYears) || 0
      const saved = await accountApi.save({
        bio: isProvider ? bio : profile.bio ?? '',
        zone,
        monthlyRate: isProvider ? rate : profile.monthlyRate,
        experienceYears: isProvider ? experience : profile.experienceYears,
        skills: isProvider ? skillList : profile.skills,
        guardianFullName: isProvider ? guardianFullName : profile.guardianFullName ?? '',
        guardianPhone: isProvider ? guardianPhone : profile.guardianPhone ?? '',
        address: isAdmin ? address : undefined,
        gender: gender || undefined,
      })
      // Le profil public du prestataire suit son dossier (comme sur le web).
      if (isProvider) {
        await providersApi.saveMine({ bio, zone, monthlyRate: rate, experienceYears: experience, skills: skillList, availability: defaultAvailability() })
      }
      return saved
    },
    onSuccess: () => {
      // Le sexe est porte par le compte : on relit le compte pour mettre a jour l'application.
      // Un echec de cette relecture ne remet pas en cause l'enregistrement, deja fait.
      authApi.me().then(refreshUser).catch(() => undefined)
      setError(emptyError)
      void queryClient.invalidateQueries({ queryKey: ['account', 'me'] })
      void queryClient.invalidateQueries({ queryKey: ['providers', 'me'] })
      toast.success('Dossier enregistré', 'Les informations du profil ont été mises à jour.')
    },
    onError: (caught) => {
      const apiError = getApiError(caught)
      setError(apiError)
      toast.error('Dossier non enregistré', apiError.message)
    },
  })

  function submit() {
    if (!zone.trim()) {
      setError({ message: isAdmin ? 'La localisation est obligatoire.' : 'La zone est obligatoire.', fields: {} })
      return
    }
    if (isAdmin && !address.trim()) {
      setError({ message: "L'adresse est obligatoire.", fields: {} })
      return
    }
    if (isProvider && !gender) {
      setError({ message: 'Indique ton sexe : il choisit l’avatar affiché sur ton profil public.', fields: {} })
      return
    }
    if (isProvider) {
      if (!(Number(monthlyRate) > 0)) {
        setError({ message: 'Indique un tarif mensuel supérieur à 0.', fields: {} })
        return
      }
      if (!PHONE_REGEX.test(guardianPhone)) {
        setError({ message: `Téléphone du tuteur invalide. ${PHONE_HINT}`, fields: {} })
        return
      }
      if (!guardianFullName.trim() || !skills.trim() || !bio.trim()) {
        setError({ message: 'Renseigne le tuteur, tes compétences et ta bio.', fields: {} })
        return
      }
    }
    setError(emptyError)
    mutation.mutate()
  }

  return (
    <Card>
      <SectionTitle>{isProvider ? 'Mon dossier prestataire' : isAdmin ? 'Mon dossier administrateur' : 'Mon dossier employeur'}</SectionTitle>
      <ErrorBanner message={error.message} fields={error.fields} />
      <View style={{ gap: 12 }}>
        <ChoiceChips<Gender | ''>
          label="Sexe"
          value={gender}
          onChange={setGender}
          options={[
            { value: 'FEMME', label: 'Femme' },
            { value: 'HOMME', label: 'Homme' },
          ]}
        />
        {isProvider && <Muted>Ton profil public est illustré par un avatar de femme ou d&apos;homme : ta photo n&apos;est visible que par l&apos;administration.</Muted>}
        <TextField label={isAdmin ? 'Localisation (ville ou quartier)' : 'Zone'} value={zone} onChangeText={setZone} placeholder="Ex. Dakar Plateau" maxLength={160} />
        {isAdmin && <TextField label="Adresse" value={address} onChangeText={setAddress} placeholder="Ex. Rue 10, Medina" maxLength={255} />}
        {isProvider && (
          <>
            <TextField label="Tarif mensuel (FCFA)" value={monthlyRate} onChangeText={setMonthlyRate} keyboardType="number-pad" />
            <TextField label="Expérience (années)" value={experienceYears} onChangeText={setExperienceYears} keyboardType="number-pad" />
            <TextField label="Compétences (séparées par des virgules)" value={skills} onChangeText={setSkills} placeholder="ménage, cuisine, garde d'enfants" />
            <TextField label="Bio" value={bio} onChangeText={setBio} multiline maxLength={1000} />
            <TextField label="Nom complet du tuteur" value={guardianFullName} onChangeText={setGuardianFullName} />
            <TextField label="Téléphone du tuteur" value={guardianPhone} onChangeText={setGuardianPhone} keyboardType="phone-pad" hint={PHONE_HINT} />
          </>
        )}
        <Button label="Enregistrer le dossier" icon="save" loading={mutation.isPending} onPress={submit} />
      </View>
    </Card>
  )
}
