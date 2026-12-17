import { useCallback } from 'react'
import { useToast } from '../components/toast-context'
import { useAuth } from './use-auth'

/** Deconnexion avec message de confirmation, partagee par l'en-tete et le menu lateral des espaces. */
export function useLogout() {
  const { logout } = useAuth()
  const toast = useToast()

  return useCallback(() => {
    logout()
    toast.success('Deconnexion reussie', 'Ta session a ete fermee.')
  }, [logout, toast])
}
