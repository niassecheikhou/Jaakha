import { StyleSheet, View } from 'react-native'
import { colors, spacing } from '@/constants/theme'
import { isProfileComplete } from '@/lib/rules'
import type { User } from '@/lib/types'
import { Badge } from './ui'

// Etat du compte (valide, invalide, archive) et completude du dossier.
export function AccountStatusBadges({ user }: { user: User }) {
  const complete = isProfileComplete(user)
  return (
    <View style={styles.badges}>
      {user.archived ? (
        <Badge label="Archivé" />
      ) : user.active ? (
        <Badge label="Validé" background={colors.successSoft} color={colors.success} />
      ) : (
        <Badge label="Invalide" background={colors.warningSoft} color={colors.warning} />
      )}
      {user.role !== 'SUPER_ADMIN' && (
        <Badge
          label={complete ? 'Dossier complet' : 'Dossier incomplet'}
          background={complete ? colors.primarySoft : colors.dangerSoft}
          color={complete ? colors.primaryDark : colors.danger}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginTop: 2 },
})
