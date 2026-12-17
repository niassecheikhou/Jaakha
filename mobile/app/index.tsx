import { Redirect } from 'expo-router'
import { useAuth } from '@/lib/auth'
import { isAdministrationRole } from '@/lib/rules'

// Point d'entree : envoie chaque compte vers son espace.
export default function Index() {
  const { user } = useAuth()
  if (!user) {
    return <Redirect href="/accueil" />
  }
  if (isAdministrationRole(user.role)) {
    return <Redirect href="/admin" />
  }
  if (user.role === 'PRESTATAIRE') {
    return <Redirect href="/prestataire" />
  }
  return <Redirect href="/employeur" />
}
