import MaterialIcons from '@expo/vector-icons/MaterialIcons'
import { useState, type ComponentProps, type ReactNode } from 'react'
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native'
import { colors, radius, spacing } from '@/constants/theme'
import { formatStatus } from '@/lib/format'
import type { BookingStatus, ProviderStatus } from '@/lib/types'

export type IconName = ComponentProps<typeof MaterialIcons>['name']

// Ecran defilant avec tirer-pour-rafraichir et gestion du clavier.
export function Screen({
  children,
  refreshing,
  onRefresh,
  contentStyle,
}: {
  children: ReactNode
  refreshing?: boolean
  onRefresh?: () => void
  contentStyle?: StyleProp<ViewStyle>
}) {
  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={[styles.screenContent, contentStyle]}
        keyboardShouldPersistTaps="handled"
        refreshControl={onRefresh ? <RefreshControl refreshing={Boolean(refreshing)} onRefresh={onRefresh} tintColor={colors.primary} /> : undefined}
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>
}

export function Title({ children }: { children: ReactNode }) {
  return <Text style={styles.title}>{children}</Text>
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <Text style={styles.sectionTitle}>{children}</Text>
}

export function Muted({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[styles.muted, style]}>{children}</Text>
}

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost'

export function Button({
  label,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  icon,
  compact = false,
}: {
  label: string
  onPress: () => void
  variant?: ButtonVariant
  loading?: boolean
  disabled?: boolean
  icon?: IconName
  compact?: boolean
}) {
  const inactive = disabled || loading
  const textColor = variant === 'primary' || variant === 'danger' ? colors.white : variant === 'ghost' ? colors.primary : colors.primaryDark
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        compact && styles.buttonCompact,
        styles[`button_${variant}`],
        (pressed || inactive) && styles.buttonPressed,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <>
          {icon && <MaterialIcons name={icon} size={compact ? 16 : 20} color={textColor} />}
          <Text style={[styles.buttonText, compact && styles.buttonTextCompact, { color: textColor }]}>{label}</Text>
        </>
      )}
    </Pressable>
  )
}

export function TextField({
  label,
  error,
  hint,
  secure = false,
  ...inputProps
}: TextInputProps & { label: string; error?: string; hint?: string; secure?: boolean }) {
  const [hidden, setHidden] = useState(true)
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputRow, error ? styles.inputError : null]}>
        <TextInput
          placeholderTextColor={colors.muted}
          style={[styles.input, inputProps.multiline && styles.inputMultiline]}
          secureTextEntry={secure && hidden}
          autoCapitalize={secure ? 'none' : inputProps.autoCapitalize}
          {...inputProps}
        />
        {secure && (
          <Pressable
            accessibilityLabel={hidden ? 'Afficher le mot de passe' : 'Masquer le mot de passe'}
            hitSlop={8}
            onPress={() => setHidden((value) => !value)}
            style={styles.inputIcon}
          >
            <MaterialIcons name={hidden ? 'visibility' : 'visibility-off'} size={20} color={colors.muted} />
          </Pressable>
        )}
      </View>
      {error ? <Text style={styles.fieldError}>{error}</Text> : hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  )
}

// Choix parmi quelques options (remplace un menu deroulant).
export function ChoiceChips<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label?: string
  options: { value: T; label: string; count?: number }[]
  value: T
  onChange: (value: T) => void
}) {
  return (
    <View style={styles.field}>
      {label && <Text style={styles.label}>{label}</Text>}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {options.map((option) => {
          const selected = option.value === value
          return (
            <Pressable
              key={option.value}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => onChange(option.value)}
              style={[styles.chip, selected && styles.chipSelected]}
            >
              <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                {option.label}
                {option.count !== undefined ? ` (${option.count})` : ''}
              </Text>
            </Pressable>
          )
        })}
      </ScrollView>
    </View>
  )
}

export function ErrorBanner({ message, fields }: { message?: string; fields?: Record<string, string> }) {
  if (!message) {
    return null
  }
  const details = Object.values(fields ?? {}).filter((detail) => detail !== message)
  return (
    <View style={[styles.banner, styles.bannerError]} accessibilityRole="alert">
      <MaterialIcons name="error-outline" size={20} color={colors.danger} />
      <View style={styles.flex}>
        <Text style={[styles.bannerText, { color: colors.danger }]}>{message}</Text>
        {details.map((detail) => (
          <Text key={detail} style={[styles.bannerDetail, { color: colors.danger }]}>• {detail}</Text>
        ))}
      </View>
    </View>
  )
}

export function Notice({ title, message, tone = 'info' }: { title: string; message?: string; tone?: 'info' | 'success' | 'warning' }) {
  const palette = tone === 'success'
    ? { background: colors.successSoft, text: colors.success, icon: 'check-circle-outline' as IconName }
    : tone === 'warning'
      ? { background: colors.warningSoft, text: colors.warning, icon: 'hourglass-empty' as IconName }
      : { background: colors.primarySoft, text: colors.primaryDark, icon: 'info-outline' as IconName }
  return (
    <View style={[styles.banner, { backgroundColor: palette.background }]}>
      <MaterialIcons name={palette.icon} size={20} color={palette.text} />
      <View style={styles.flex}>
        <Text style={[styles.bannerText, { color: palette.text }]}>{title}</Text>
        {message && <Text style={[styles.bannerDetail, { color: palette.text }]}>{message}</Text>}
      </View>
    </View>
  )
}

export function EmptyState({ message, icon = 'inbox' }: { message: string; icon?: IconName }) {
  return (
    <View style={styles.empty}>
      <MaterialIcons name={icon} size={36} color={colors.muted} />
      <Text style={styles.muted}>{message}</Text>
    </View>
  )
}

export function Loading({ message = 'Chargement...' }: { message?: string }) {
  return (
    <View style={styles.empty}>
      <ActivityIndicator color={colors.primary} />
      <Text style={styles.muted}>{message}</Text>
    </View>
  )
}

const statusTones: Record<BookingStatus | ProviderStatus, { background: string; text: string }> = {
  REQUESTED: { background: colors.warningSoft, text: colors.warning },
  PENDING: { background: colors.warningSoft, text: colors.warning },
  ACCEPTED: { background: colors.primarySoft, text: colors.primaryDark },
  IN_PROGRESS: { background: colors.primarySoft, text: colors.primary },
  DONE: { background: colors.successSoft, text: colors.success },
  APPROVED: { background: colors.successSoft, text: colors.success },
  CANCELLED: { background: colors.dangerSoft, text: colors.danger },
  REJECTED: { background: colors.dangerSoft, text: colors.danger },
}

export function StatusBadge({ status }: { status: BookingStatus | ProviderStatus }) {
  return <Badge label={formatStatus(status)} background={statusTones[status].background} color={statusTones[status].text} />
}

export function Badge({ label, background = colors.surfaceMuted, color = colors.primaryDark }: { label: string; background?: string; color?: string }) {
  return (
    <View style={[styles.badge, { backgroundColor: background }]}>
      <Text style={[styles.badgeText, { color }]}>{label}</Text>
    </View>
  )
}

// Ligne "libelle : valeur" d'une fiche.
export function InfoRow({ label, value }: { label: string; value: string | number | null | undefined }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value === null || value === undefined || value === '' ? 'Non renseigné' : String(value)}</Text>
    </View>
  )
}

export function Row({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.row, style]}>{children}</View>
}

// Bouton de liste (menu "Plus", raccourcis).
export function ListLink({ icon, label, detail, onPress }: { icon: IconName; label: string; detail?: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.listLink, pressed && styles.buttonPressed]}>
      <MaterialIcons name={icon} size={22} color={colors.primary} />
      <View style={styles.flex}>
        <Text style={styles.listLinkLabel}>{label}</Text>
        {detail && <Text style={styles.muted}>{detail}</Text>}
      </View>
      <MaterialIcons name="chevron-right" size={22} color={colors.muted} />
    </Pressable>
  )
}

export function StatTile({ label, value, icon }: { label: string; value: number | string; icon: IconName }) {
  return (
    <View style={styles.statTile}>
      <MaterialIcons name={icon} size={22} color={colors.primary} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  )
}

export const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.background },
  screenContent: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xl * 2 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  title: { fontSize: 22, fontWeight: '700', color: colors.primaryDark },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: colors.primaryDark },
  muted: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  button: {
    minHeight: 48,
    borderRadius: radius,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  buttonCompact: { minHeight: 36, paddingHorizontal: spacing.md },
  button_primary: { backgroundColor: colors.primary },
  button_secondary: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  button_danger: { backgroundColor: colors.danger },
  button_ghost: { backgroundColor: 'transparent' },
  buttonPressed: { opacity: 0.6 },
  buttonText: { fontSize: 16, fontWeight: '600' },
  buttonTextCompact: { fontSize: 14 },
  field: { gap: spacing.xs },
  label: { fontSize: 14, fontWeight: '600', color: colors.text },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius,
    backgroundColor: colors.surface,
  },
  inputError: { borderColor: colors.danger },
  input: { flex: 1, minHeight: 48, paddingHorizontal: spacing.md, fontSize: 16, color: colors.text },
  inputMultiline: { minHeight: 96, paddingTop: spacing.md, textAlignVertical: 'top' },
  inputIcon: { paddingHorizontal: spacing.md },
  fieldError: { color: colors.danger, fontSize: 13 },
  hint: { color: colors.muted, fontSize: 13 },
  chips: { gap: spacing.sm, paddingVertical: 2 },
  chip: {
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  chipSelected: { backgroundColor: colors.primaryDark, borderColor: colors.primaryDark },
  chipText: { color: colors.text, fontSize: 14 },
  chipTextSelected: { color: colors.white, fontWeight: '600' },
  banner: { flexDirection: 'row', gap: spacing.sm, padding: spacing.md, borderRadius: radius, alignItems: 'flex-start' },
  bannerError: { backgroundColor: colors.dangerSoft },
  bannerText: { fontSize: 14, fontWeight: '600' },
  bannerDetail: { fontSize: 13, marginTop: 2, lineHeight: 18 },
  empty: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xl },
  badge: { borderRadius: 999, paddingHorizontal: spacing.sm, paddingVertical: 3, alignSelf: 'flex-start' },
  badgeText: { fontSize: 12, fontWeight: '700' },
  infoRow: { gap: 2, paddingVertical: spacing.xs },
  infoLabel: { fontSize: 12, color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.4 },
  infoValue: { fontSize: 15, color: colors.text },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  listLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.lg,
  },
  listLinkLabel: { fontSize: 16, fontWeight: '600', color: colors.text },
  statTile: {
    flexBasis: '47%',
    flexGrow: 1,
    backgroundColor: colors.surface,
    borderRadius: radius,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.lg,
    gap: 2,
  },
  statValue: { fontSize: 24, fontWeight: '700', color: colors.primaryDark },
  statLabel: { fontSize: 13, color: colors.muted },
})
