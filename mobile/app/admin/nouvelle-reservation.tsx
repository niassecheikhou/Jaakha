import MaterialIcons from '@expo/vector-icons/MaterialIcons'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { router } from 'expo-router'
import { useState } from 'react'
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native'
import { useToast } from '@/components/toast'
import { Button, Card, EmptyState, ErrorBanner, Loading, Muted, Row, Screen, SectionTitle, TextField } from '@/components/ui'
import { colors, radius, spacing } from '@/constants/theme'
import { adminApi, emptyError, getApiError, providersApi } from '@/lib/api'
import { formatDate, formatPrice } from '@/lib/format'
import { todayIso } from '@/lib/rules'

type Option = { id: string; title: string; detail: string }

// Liste de choix avec recherche (employeur ou prestataire).
function SelectList({ label, options, value, onChange }: { label: string; options: Option[]; value: string; onChange: (id: string) => void }) {
  const [search, setSearch] = useState('')
  const term = search.trim().toLowerCase()
  const selected = options.find((option) => option.id === value)
  const shown = options.filter((option) => !term || `${option.title} ${option.detail}`.toLowerCase().includes(term)).slice(0, 8)
  return (
    <View style={styles.select}>
      <Text style={styles.label}>{label}</Text>
      {selected ? (
        <Pressable accessibilityRole="button" accessibilityLabel={`Changer : ${selected.title}`} onPress={() => onChange('')} style={[styles.option, styles.optionSelected]}>
          <MaterialIcons name="check-circle" size={22} color={colors.primary} />
          <View style={styles.optionText}>
            <Text style={styles.optionTitle}>{selected.title}</Text>
            <Text style={styles.optionDetail}>{selected.detail}</Text>
          </View>
          <Text style={styles.change}>Changer</Text>
        </Pressable>
      ) : (
        <>
          <TextField label="Rechercher" value={search} onChangeText={setSearch} placeholder="Nom, zone..." />
          {shown.length === 0 && <Muted>Aucun résultat.</Muted>}
          {shown.map((option) => (
            <Pressable key={option.id} accessibilityRole="button" onPress={() => onChange(option.id)} style={styles.option}>
              <MaterialIcons name="radio-button-unchecked" size={22} color={colors.muted} />
              <View style={styles.optionText}>
                <Text style={styles.optionTitle}>{option.title}</Text>
                <Text style={styles.optionDetail}>{option.detail}</Text>
              </View>
            </Pressable>
          ))}
        </>
      )}
    </View>
  )
}

function addDays(iso: string, days: number) {
  const [year, month, day] = iso.split('-').map(Number)
  const date = new Date(year, month - 1, day + days)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

// Reservation creee par l'administration pour un employeur qu'elle gere (compte valide).
export default function AdminCreateBookingScreen() {
  const toast = useToast()
  const queryClient = useQueryClient()
  const usersQuery = useQuery({ queryKey: ['admin', 'users'], queryFn: adminApi.users })
  const providersQuery = useQuery({ queryKey: ['providers', 'bookable'], queryFn: () => providersApi.search({}) })
  const today = todayIso()
  const [employerId, setEmployerId] = useState('')
  const [providerId, setProviderId] = useState('')
  const [serviceDate, setServiceDate] = useState(today)
  const [startTime, setStartTime] = useState('09:00')
  const [durationHours, setDurationHours] = useState('2')
  const [address, setAddress] = useState('')
  const [instructions, setInstructions] = useState('')
  const [validate, setValidate] = useState(true)
  const [error, setError] = useState(emptyError)

  const employers = (usersQuery.data ?? [])
    .filter((account) => account.role === 'EMPLOYEUR' && account.active && !account.archived)
    .sort((first, second) => first.fullName.localeCompare(second.fullName, 'fr'))
  const providers = (providersQuery.data ?? []).filter((provider) => provider.status === 'APPROVED')

  const mutation = useMutation({
    mutationFn: () => adminApi.createBooking({
      employerId,
      providerId,
      serviceDate,
      startTime,
      durationHours: Number(durationHours),
      address: address.trim(),
      instructions: instructions.trim(),
      validate,
    }),
    onSuccess: (booking) => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'bookings'] })
      void queryClient.invalidateQueries({ queryKey: ['notifications'] })
      toast.success(validate ? 'Réservation créée et validée' : 'Réservation créée', `${booking.employerName} avec ${booking.providerName}, le ${formatDate(booking.serviceDate)}.`)
      router.back()
    },
    onError: (caught) => setError(getApiError(caught)),
  })

  function selectEmployer(id: string) {
    setEmployerId(id)
    // Proposition d'adresse : celle du dossier de l'employeur, sinon sa zone.
    const employer = employers.find((account) => account.id === id)
    if (employer && !address) {
      setAddress(employer.address || employer.zone || '')
    }
  }

  function submit() {
    const duration = Number(durationHours)
    if (!employerId || !providerId) {
      setError({ message: "Choisis l'employeur et le prestataire.", fields: {} })
      return
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(serviceDate) || serviceDate < today) {
      setError({ message: 'Date invalide : format AAAA-MM-JJ, aujourd’hui ou plus tard.', fields: {} })
      return
    }
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime)) {
      setError({ message: 'Heure invalide : format HH:MM, par exemple 09:00.', fields: {} })
      return
    }
    if (!Number.isInteger(duration) || duration < 1 || duration > 12) {
      setError({ message: 'La durée doit être comprise entre 1 et 12 heures.', fields: {} })
      return
    }
    if (!address.trim()) {
      setError({ message: "L'adresse de la prestation est obligatoire.", fields: {} })
      return
    }
    setError(emptyError)
    mutation.mutate()
  }

  if (usersQuery.isLoading || providersQuery.isLoading) {
    return <Screen><Loading /></Screen>
  }
  if (employers.length === 0) {
    return (
      <Screen>
        <EmptyState icon="person-off" message="Aucun employeur validé parmi tes comptes : valide d'abord le compte d'un employeur." />
      </Screen>
    )
  }

  return (
    <Screen>
      <ErrorBanner message={error.message} fields={error.fields} />
      <Card>
        <SelectList
          label="Employeur"
          value={employerId}
          onChange={selectEmployer}
          options={employers.map((account) => ({ id: account.id, title: account.fullName, detail: account.zone || account.phone || '' }))}
        />
      </Card>
      <Card>
        <SelectList
          label="Prestataire"
          value={providerId}
          onChange={setProviderId}
          options={providers.map((provider) => ({ id: provider.id, title: provider.fullName, detail: `${provider.zone} · ${formatPrice(provider.monthlyRate)} / mois` }))}
        />
      </Card>
      <Card>
        <SectionTitle>Prestation</SectionTitle>
        <TextField label="Date (AAAA-MM-JJ)" value={serviceDate} onChangeText={setServiceDate} keyboardType="numbers-and-punctuation" hint={formatDate(serviceDate)} />
        <Row>
          <Button label="Aujourd'hui" variant="secondary" compact onPress={() => setServiceDate(today)} />
          <Button label="Demain" variant="secondary" compact onPress={() => setServiceDate(addDays(today, 1))} />
        </Row>
        <TextField label="Heure de début (HH:MM)" value={startTime} onChangeText={setStartTime} keyboardType="numbers-and-punctuation" />
        <TextField label="Durée (heures, 1 à 12)" value={durationHours} onChangeText={setDurationHours} keyboardType="number-pad" />
        <TextField label="Adresse de la prestation" value={address} onChangeText={setAddress} maxLength={255} />
        <TextField label="Instructions (facultatif)" value={instructions} onChangeText={setInstructions} multiline maxLength={1000} />
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>Valider la réservation dès sa création</Text>
          <Switch value={validate} onValueChange={setValidate} trackColor={{ true: colors.primary, false: colors.line }} />
        </View>
      </Card>
      <Button label={validate ? 'Créer et valider' : 'Créer la réservation'} icon="event-available" loading={mutation.isPending} onPress={submit} />
    </Screen>
  )
}

const styles = StyleSheet.create({
  select: { gap: spacing.sm },
  label: { fontSize: 16, fontWeight: '700', color: colors.primaryDark },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius,
    borderWidth: 1,
    borderColor: colors.line,
  },
  optionSelected: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  optionText: { flex: 1 },
  optionTitle: { fontSize: 15, fontWeight: '600', color: colors.text },
  optionDetail: { fontSize: 13, color: colors.muted },
  change: { color: colors.primary, fontWeight: '600' },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  switchLabel: { flex: 1, fontSize: 15, color: colors.text },
})
