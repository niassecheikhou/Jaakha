import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Card, ChoiceChips, EmptyState, ErrorBanner, Loading, Muted, Screen } from '@/components/ui'
import { colors, spacing } from '@/constants/theme'
import { adminApi, getApiError } from '@/lib/api'
import { auditActionLabels, formatDateTime, formatRole } from '@/lib/format'
import type { AuditAction, AuditLogFilters, Role } from '@/lib/types'

type Period = 'today' | '7d' | '30d' | 'all'
type RoleFilter = 'ALL' | Role
type ActionGroup = 'ALL' | 'AUTH' | 'ACCOUNTS' | 'BOOKINGS'

// Regroupement des actions pour un filtre lisible sur telephone.
const ACTION_GROUPS: Record<Exclude<ActionGroup, 'ALL'>, AuditAction[]> = {
  AUTH: ['CONNEXION', 'CONNEXION_ECHOUEE', 'COMPTE_VERROUILLE', 'DECONNEXION', 'INSCRIPTION'],
  ACCOUNTS: ['COMPTE_CREE', 'COMPTE_VALIDE', 'COMPTE_INVALIDE', 'COMPTE_ARCHIVE', 'COMPTE_RESTAURE', 'PROFIL_MIS_A_JOUR', 'PHOTO_PROFIL_MODIFIEE', 'PIECE_IDENTITE_DEPOSEE', 'PROFIL_PRESTATAIRE_MIS_A_JOUR', 'PROFIL_PRESTATAIRE_STATUT'],
  BOOKINGS: ['RESERVATION_CREEE', 'RESERVATION_STATUT', 'AVIS_PUBLIE'],
}

function periodStart(period: Period) {
  if (period === 'all') {
    return undefined
  }
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  if (period === '7d') {
    start.setDate(start.getDate() - 6)
  } else if (period === '30d') {
    start.setDate(start.getDate() - 29)
  }
  return start.toISOString()
}

// Historique des actions (super administrateur) : qui a fait quoi, sur quoi, et quand.
export default function AdminAuditLogScreen() {
  const [period, setPeriod] = useState<Period>('7d')
  const [role, setRole] = useState<RoleFilter>('ALL')
  const [group, setGroup] = useState<ActionGroup>('ALL')
  const filters = useMemo<AuditLogFilters>(() => ({
    from: periodStart(period),
    actorRole: role === 'ALL' ? undefined : role,
  }), [period, role])
  const query = useQuery({ queryKey: ['admin', 'audit-logs', filters], queryFn: () => adminApi.auditLogs(filters) })
  const logs = (query.data ?? []).filter((log) => group === 'ALL' || ACTION_GROUPS[group].includes(log.action))

  return (
    <Screen refreshing={query.isRefetching} onRefresh={() => void query.refetch()}>
      <ChoiceChips<Period>
        label="Période"
        value={period}
        onChange={setPeriod}
        options={[
          { value: 'today', label: "Aujourd'hui" },
          { value: '7d', label: '7 jours' },
          { value: '30d', label: '30 jours' },
          { value: 'all', label: 'Tout' },
        ]}
      />
      <ChoiceChips<RoleFilter>
        label="Auteur"
        value={role}
        onChange={setRole}
        options={[
          { value: 'ALL', label: 'Tous' },
          { value: 'EMPLOYEUR', label: 'Employeurs' },
          { value: 'PRESTATAIRE', label: 'Prestataires' },
          { value: 'ADMIN', label: 'Administrateurs' },
          { value: 'SUPER_ADMIN', label: 'Super admin' },
        ]}
      />
      <ChoiceChips<ActionGroup>
        label="Actions"
        value={group}
        onChange={setGroup}
        options={[
          { value: 'ALL', label: 'Toutes' },
          { value: 'AUTH', label: 'Connexions' },
          { value: 'ACCOUNTS', label: 'Comptes' },
          { value: 'BOOKINGS', label: 'Réservations' },
        ]}
      />
      {query.isLoading && <Loading />}
      {query.isError && <ErrorBanner message={getApiError(query.error).message} />}
      {query.isSuccess && logs.length === 0 && <EmptyState icon="history" message="Aucune action sur cette période." />}
      {query.isSuccess && logs.length > 0 && <Muted>{logs.length} action(s)</Muted>}
      {logs.map((log) => (
        <Card key={log.id}>
          <View style={styles.header}>
            <Text style={styles.action}>{auditActionLabels[log.action] ?? log.action}</Text>
            <Text style={styles.date}>{formatDateTime(log.createdAt)}</Text>
          </View>
          <Text style={styles.actor}>
            {log.actorName ?? 'Visiteur'}{log.actorRole ? ` · ${formatRole(log.actorRole)}` : ''}
          </Text>
          {log.targetLabel ? <Muted>Cible : {log.targetLabel}</Muted> : null}
          {log.details ? <Muted>{log.details}</Muted> : null}
        </Card>
      ))}
    </Screen>
  )
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  action: { flex: 1, fontSize: 15, fontWeight: '700', color: colors.primaryDark },
  date: { fontSize: 12, color: colors.muted },
  actor: { fontSize: 14, color: colors.text },
})
