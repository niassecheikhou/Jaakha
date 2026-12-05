import MaterialIcons from '@expo/vector-icons/MaterialIcons'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { colors, radius, spacing } from '@/constants/theme'

type ToastTone = 'success' | 'error'
type ToastMessage = { id: number; tone: ToastTone; title: string; message?: string }

type ToastContextValue = {
  success: (title: string, message?: string) => void
  error: (title: string, message?: string) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)
const DURATION_MS = 3500

// Message bref affiche en haut de l'ecran apres une action (enregistrement, erreur...).
export function ToastProvider({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets()
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const show = useCallback((tone: ToastTone, title: string, message?: string) => {
    if (timer.current) {
      clearTimeout(timer.current)
    }
    setToast({ id: Date.now(), tone, title, message })
    timer.current = setTimeout(() => setToast(null), DURATION_MS)
  }, [])

  useEffect(() => () => {
    if (timer.current) {
      clearTimeout(timer.current)
    }
  }, [])

  const value = useMemo(() => ({
    success: (title: string, message?: string) => show('success', title, message),
    error: (title: string, message?: string) => show('error', title, message),
  }), [show])

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast && (
        <View pointerEvents="box-none" style={[styles.wrapper, { top: insets.top + spacing.sm }]}>
          <Pressable
            accessibilityRole="alert"
            onPress={() => setToast(null)}
            style={[styles.toast, toast.tone === 'error' ? styles.error : styles.success]}
          >
            <MaterialIcons
              name={toast.tone === 'error' ? 'error-outline' : 'check-circle-outline'}
              size={22}
              color={colors.white}
            />
            <View style={styles.text}>
              <Text style={styles.title}>{toast.title}</Text>
              {toast.message && <Text style={styles.message}>{toast.message}</Text>}
            </View>
          </Pressable>
        </View>
      )}
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast doit etre utilise dans ToastProvider.')
  }
  return context
}

const styles = StyleSheet.create({
  wrapper: { position: 'absolute', left: spacing.lg, right: spacing.lg, zIndex: 100 },
  toast: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  success: { backgroundColor: colors.success },
  error: { backgroundColor: colors.danger },
  text: { flex: 1 },
  title: { color: colors.white, fontWeight: '700', fontSize: 15 },
  message: { color: colors.white, fontSize: 14, marginTop: 2 },
})
