import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useLocalSearchParams } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'
import { AccountStatusBadges } from '@/components/admin-accounts'
import { confirmAction } from '@/components/confirm'
import { Avatar, ProtectedImage } from '@/components/media'
import { useToast } from '@/components/toast'
import { Button, Card, ErrorBanner, InfoRow, Loading, Muted, Screen, SectionTitle } from '@/components/ui'
import { colors, radius, spacing } from '@/constants/theme'
import { adminApi, getApiError } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { formatDateTime, formatGender, formatPrice, formatRole } from '@/lib/format'
import { isProtectedAccount } from '@/lib/rules'

// Fiche de verification d'un compte : photo, piece d'identite, dossier et actions de validation.
export default function AdminAccountScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { user: actor } = useAuth()
  const toast = useToast()
  const queryClient = useQueryClient()
  const query = useQuery({ queryKey: ['admin', 'users'], queryFn: adminApi.users })
  const account = query.data?.find((item) => item.id === id)

  function invalidate() {
    void queryClient.invalidateQueries({ queryKey: ['admin', 'users'] })
    void queryClient.invalidateQueries({ queryKey: ['admin', 'providers'] })
    void queryClient.invalidateQueries({ queryKey: ['providers'] })
  }
  const activeMutation = useMutation({
    mutationFn: (active: boolean) => adminApi.updateUserActive(id, active),
    onSuccess: (updated) => {
      invalidate()
      toast.success(updated.active ? 'Compte validé' : 'Compte invalidé', `Le compte de ${updated.fullName} a été mis à jour.`)
    },
    onError: (error) => toast.error('Mise à jour impossible', getApiError(error).message),
  })
  const archiveMutation = useMutation({
    mutationFn: (archived: boolean) => adminApi.updateUserArchived(id, archived),
    onSuccess: (updated) => {
      invalidate()
      toast.success(updated.archived ? 'Compte archivé' : 'Compte restauré', `Le compte de ${updated.fullName} a été mis à jour.`)
    },
    onError: (error) => toast.error('Archivage impossible', getApiError(error).message),
  })

  if (query.isLoading) {
    return <Screen><Loading /></Screen>
  }
  if (!account) {
    return <Screen><ErrorBanner message={query.isError ? getApiError(query.error).message : 'Compte introuvable ou non géré par toi.'} /></Screen>
  }

  const isProvider = account.role === 'PRESTATAIRE'
  const isAdmin = account.role === 'ADMIN'
  const hasDossier = account.role !== 'SUPER_ADMIN'
  const isProtected = isProtectedAccount(account, actor?.role)
  const busy = activeMutation.isPending || archiveMutation.isPending

  return (
    <Screen refreshing={query.isRefetching} onRefresh={() => void query.refetch()}>
      <Card style={styles.header}>
        <Avatar name={account.fullName} photoUrl={account.photoUrl} size={88} />
        <Text style={styles.name}>{account.fullName}</Text>
        <Muted>{formatRole(account.role)}</Muted>
        <AccountStatusBadges user={account} />
      </Card>

      {!isProtected && (
        <Card>
          <SectionTitle>Actions</SectionTitle>
          {!account.archived && (account.active ? (
            <Button
              label="Invalider le compte"
              icon="block"
              variant="secondary"
              loading={activeMutation.isPending}
              disabled={busy}
              onPress={() => confirmAction('Invalider le compte', `${account.fullName} ne pourra plus utiliser son espace tant qu'il n'est pas revalidé.`, 'Invalider', () => activeMutation.mutate(false))}
            />
          ) : (
            <Button label="Valider le compte" icon="check" loading={activeMutation.isPending} disabled={busy} onPress={() => activeMutation.mutate(true)} />
          ))}
          {account.archived ? (
            <Button label="Restaurer le compte" icon="unarchive" variant="secondary" loading={archiveMutation.isPending} disabled={busy} onPress={() => archiveMutation.mutate(false)} />
          ) : (
            <Button
              label="Archiver le compte"
              icon="archive"
              variant="danger"
              loading={archiveMutation.isPending}
              disabled={busy}
              onPress={() => confirmAction('Archiver le compte', `Le compte de ${account.fullName} sera archivé.`, 'Archiver', () => archiveMutation.mutate(true))}
            />
          )}
        </Card>
      )}
      {isProtected && <Muted>Ce compte est protégé : tu ne peux pas le modifier.</Muted>}

      {hasDossier && (
        <Card>
          <SectionTitle>Pièce d&apos;identité</SectionTitle>
          <View style={styles.documents}>
            {[
              { label: 'CNI recto', url: account.identityPhotoUrl },
              { label: 'CNI verso', url: account.identityPhotoBackUrl },
            ].map(({ label, url }) => (
              <View key={label} style={styles.document}>
                <Text style={styles.documentLabel}>{label}</Text>
                {url ? <ProtectedImage path={url} label={`${label} de ${account.fullName}`} /> : (
                  <View style={styles.documentEmpty}><Muted>Non renseigné</Muted></View>
                )}
              </View>
            ))}
          </View>
        </Card>
      )}

      <Card>
        <SectionTitle>Informations</SectionTitle>
        <InfoRow label="Email" value={account.email} />
        <InfoRow label="Téléphone" value={account.phone} />
        <InfoRow label="Sexe" value={formatGender(account.gender)} />
        <InfoRow label={isAdmin ? 'Localisation' : 'Zone'} value={account.zone} />
        {isAdmin && <InfoRow label="Adresse" value={account.address} />}
        {isProvider && (
          <>
            <InfoRow label="Tarif mensuel" value={account.monthlyRate ? `${formatPrice(account.monthlyRate)} / mois` : null} />
            <InfoRow label="Expérience" value={`${account.experienceYears || 0} an(s)`} />
            <InfoRow label="Compétences" value={account.skills.join(', ')} />
            <InfoRow label="Tuteur" value={account.guardianFullName} />
            <InfoRow label="Téléphone du tuteur" value={account.guardianPhone} />
            <InfoRow label="Bio" value={account.bio} />
          </>
        )}
        <InfoRow label="Inscrit le" value={formatDateTime(account.createdAt)} />
      </Card>
    </Screen>
  )
}

const styles = StyleSheet.create({
  header: { alignItems: 'center' },
  name: { fontSize: 21, fontWeight: '700', color: colors.primaryDark, textAlign: 'center' },
  documents: { flexDirection: 'row', gap: spacing.md },
  document: { flex: 1, gap: spacing.xs },
  documentLabel: { fontSize: 13, fontWeight: '600', color: colors.text },
  documentEmpty: {
    aspectRatio: 1.58,
    borderRadius: radius,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
