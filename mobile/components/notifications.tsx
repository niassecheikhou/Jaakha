import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { colors, spacing } from '@/constants/theme'
import { getApiError, notificationsApi } from '@/lib/api'
import { formatDateTime } from '@/lib/format'
import { useToast } from './toast'
import { Button, Card, ChoiceChips, EmptyState, ErrorBanner, Loading, Screen } from './ui'

// Notifications rafraichies toutes les 30 secondes (nouvelle reservation, changement de statut...).
export function useNotifications() {
  return useQuery({ queryKey: ['notifications'], queryFn: notificationsApi.list, refetchInterval: 30_000 })
}

export function useUnreadCount() {
  const query = useNotifications()
  return query.data?.filter((notification) => !notification.read).length ?? 0
}

type Filter = 'unread' | 'all'

export function NotificationsScreen() {
  const toast = useToast()
  const queryClient = useQueryClient()
  const query = useNotifications()
  const [filter, setFilter] = useState<Filter>('unread')
  const markRead = useMutation({
    mutationFn: notificationsApi.markRead,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['notifications'] }),
    onError: (error) => toast.error('Notification non mise à jour', getApiError(error).message),
  })
  const notifications = [...(query.data ?? [])].sort((first, second) => second.createdAt.localeCompare(first.createdAt))
  const unread = notifications.filter((notification) => !notification.read)
  const shown = filter === 'unread' ? unread : notifications

  return (
    <Screen refreshing={query.isRefetching} onRefresh={() => void query.refetch()}>
      <ChoiceChips<Filter>
        value={filter}
        onChange={setFilter}
        options={[
          { value: 'unread', label: 'Non lues', count: unread.length },
          { value: 'all', label: 'Toutes', count: notifications.length },
        ]}
      />
      {query.isLoading && <Loading />}
      {query.isError && <ErrorBanner message={getApiError(query.error).message} />}
      {!query.isLoading && shown.length === 0 && (
        <EmptyState icon="notifications-none" message={filter === 'unread' ? 'Aucune notification non lue.' : 'Aucune notification.'} />
      )}
      {shown.map((notification) => (
        <Card key={notification.id} style={!notification.read && styles.unread}>
          <Text style={styles.title}>{notification.title}</Text>
          <Text style={styles.message}>{notification.message}</Text>
          <View style={styles.footer}>
            <Text style={styles.date}>{formatDateTime(notification.createdAt)}</Text>
            {!notification.read && (
              <Button
                label="Marquer comme lue"
                variant="ghost"
                compact
                loading={markRead.isPending && markRead.variables === notification.id}
                onPress={() => markRead.mutate(notification.id)}
              />
            )}
          </View>
        </Card>
      ))}
    </Screen>
  )
}

const styles = StyleSheet.create({
  unread: { borderLeftWidth: 4, borderLeftColor: colors.primary },
  title: { fontSize: 16, fontWeight: '700', color: colors.text },
  message: { fontSize: 15, color: colors.text, lineHeight: 21 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  date: { fontSize: 13, color: colors.muted },
})
