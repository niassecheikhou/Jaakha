import MaterialIcons from '@expo/vector-icons/MaterialIcons'
import { useQuery } from '@tanstack/react-query'
import { router } from 'expo-router'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Avatar } from '@/components/media'
import { AccountStatusBadges } from '@/components/admin-accounts'
import { Button, ChoiceChips, EmptyState, ErrorBanner, Loading, Screen, TextField } from '@/components/ui'
import { colors, radius, spacing } from '@/constants/theme'
import { adminApi, getApiError } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { formatRole } from '@/lib/format'
import { isSuperAdminRole } from '@/lib/rules'

type AccountTab = 'EMPLOYEUR' | 'PRESTATAIRE' | 'ADMIN'
type StatusFilter = 'ALL' | 'PENDING' | 'ACTIVE' | 'ARCHIVED'

export default function AdminAccountsScreen() {
  const { user } = useAuth()
  const isSuperAdmin = isSuperAdminRole(user?.role)
  const [tab, setTab] = useState<AccountTab>('EMPLOYEUR')
  const [status, setStatus] = useState<StatusFilter>('ALL')
  const [search, setSearch] = useState('')
  const query = useQuery({ queryKey: ['admin', 'users'], queryFn: adminApi.users, refetchInterval: 30_000 })
  const users = query.data ?? []
  const inTab = users.filter((account) => account.role === tab)
  const term = search.trim().toLowerCase()
  const shown = inTab
    .filter((account) => (
      status === 'ALL'
      || (status === 'PENDING' && !account.active && !account.archived)
      || (status === 'ACTIVE' && account.active && !account.archived)
      || (status === 'ARCHIVED' && account.archived)
    ))
    .filter((account) => !term || [account.fullName, account.email, account.phone, account.zone].some((value) => value?.toLowerCase().includes(term)))
    .sort((first, second) => first.fullName.localeCompare(second.fullName, 'fr'))

  const tabs: { value: AccountTab; label: string; count: number }[] = [
    { value: 'EMPLOYEUR', label: 'Employeurs', count: users.filter((account) => account.role === 'EMPLOYEUR').length },
    { value: 'PRESTATAIRE', label: 'Prestataires', count: users.filter((account) => account.role === 'PRESTATAIRE').length },
  ]
  // Les comptes administrateur ne sont renvoyes (et geres) que pour le super administrateur.
  if (isSuperAdmin) {
    tabs.push({ value: 'ADMIN', label: 'Administrateurs', count: users.filter((account) => account.role === 'ADMIN').length })
  }

  return (
    <Screen refreshing={query.isRefetching} onRefresh={() => void query.refetch()}>
      <Button label="Créer un compte" icon="person-add" onPress={() => router.push('/admin/nouveau-compte')} />
      <ChoiceChips<AccountTab> value={tab} onChange={setTab} options={tabs} />
      <ChoiceChips<StatusFilter>
        value={status}
        onChange={setStatus}
        options={[
          { value: 'ALL', label: 'Tous', count: inTab.length },
          { value: 'PENDING', label: 'À valider', count: inTab.filter((account) => !account.active && !account.archived).length },
          { value: 'ACTIVE', label: 'Validés', count: inTab.filter((account) => account.active && !account.archived).length },
          { value: 'ARCHIVED', label: 'Archivés', count: inTab.filter((account) => account.archived).length },
        ]}
      />
      <TextField label="Rechercher" value={search} onChangeText={setSearch} placeholder="Nom, email, téléphone, zone" />
      {query.isLoading && <Loading message="Chargement des comptes..." />}
      {query.isError && <ErrorBanner message={getApiError(query.error).message} />}
      {query.isSuccess && shown.length === 0 && <EmptyState icon="person-off" message="Aucun compte ne correspond." />}
      {shown.map((account) => (
        <Pressable
          key={account.id}
          accessibilityRole="button"
          accessibilityLabel={`Voir le compte de ${account.fullName}`}
          onPress={() => router.push({ pathname: '/admin/compte/[id]', params: { id: account.id } })}
          style={({ pressed }) => [styles.card, pressed && { opacity: 0.7 }]}
        >
          <Avatar name={account.fullName} photoUrl={account.photoUrl} size={48} />
          <View style={styles.body}>
            <Text style={styles.name}>{account.fullName}</Text>
            <Text style={styles.meta}>{formatRole(account.role)} · {account.email || account.phone}</Text>
            <AccountStatusBadges user={account} />
          </View>
          <MaterialIcons name="chevron-right" size={24} color={colors.muted} />
        </Pressable>
      ))}
    </Screen>
  )
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.md,
  },
  body: { flex: 1, gap: 3 },
  name: { fontSize: 16, fontWeight: '700', color: colors.text },
  meta: { fontSize: 13, color: colors.muted },
})
