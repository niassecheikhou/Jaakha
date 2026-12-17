import { Alert, Platform } from 'react-native'

// Confirmation avant une action sensible (window.confirm sur le web).
export function confirmAction(title: string, message: string, confirmLabel: string, onConfirm: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${message}`)) {
      onConfirm()
    }
    return
  }
  Alert.alert(title, message, [
    { text: 'Retour', style: 'cancel' },
    { text: confirmLabel, style: 'destructive', onPress: onConfirm },
  ])
}
