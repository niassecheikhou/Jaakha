import { router } from 'expo-router'
import { useUnreadCount } from '@/components/notifications'
import { ListLink, Muted, Screen, SectionTitle } from '@/components/ui'
import { useAuth } from '@/lib/auth'
import { isSuperAdminRole } from '@/lib/rules'

export default function AdminMoreScreen() {
  const { user } = useAuth()
  const unread = useUnreadCount()
  const isSuperAdmin = isSuperAdminRole(user?.role)
  return (
    <Screen>
      <SectionTitle>Gestion</SectionTitle>
      <ListLink icon="verified-user" label="Profils prestataires" detail="Valider ou rejeter les profils publics" onPress={() => router.push('/admin/profils')} />
      <ListLink icon="person-add" label="Créer un compte" detail={isSuperAdmin ? 'Employeur, prestataire ou administrateur' : 'Employeur ou prestataire'} onPress={() => router.push('/admin/nouveau-compte')} />
      <ListLink icon="event-available" label="Nouvelle réservation" detail="Pour un employeur que tu gères" onPress={() => router.push('/admin/nouvelle-reservation')} />
      <ListLink icon="notifications-none" label="Notifications" detail={unread > 0 ? `${unread} non lue(s)` : 'Aucune notification non lue'} onPress={() => router.push('/admin/notifications')} />
      {isSuperAdmin && (
        <>
          <SectionTitle>Super administrateur</SectionTitle>
          <ListLink icon="history" label="Historique des actions" detail="Qui a fait quoi, et quand" onPress={() => router.push('/admin/historique')} />
          <ListLink icon="mail-outline" label="Messages de contact" detail="Messages reçus depuis le formulaire" onPress={() => router.push('/admin/messages')} />
        </>
      )}
      <SectionTitle>Compte</SectionTitle>
      <ListLink icon="person-outline" label="Mon profil" detail={user?.fullName} onPress={() => router.push('/admin/profil')} />
      <Muted>L&apos;import de comptes par fichier CSV et l&apos;export des messages restent disponibles sur la version web.</Muted>
    </Screen>
  )
}
