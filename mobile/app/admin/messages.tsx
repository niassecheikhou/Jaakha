import { useQuery } from '@tanstack/react-query'
import * as Linking from 'expo-linking'
import { StyleSheet, Text } from 'react-native'
import { Button, Card, EmptyState, ErrorBanner, Loading, Muted, Row, Screen } from '@/components/ui'
import { colors } from '@/constants/theme'
import { adminApi, getApiError } from '@/lib/api'
import { formatDateTime } from '@/lib/format'

// Messages recus depuis le formulaire de contact (super administrateur).
export default function AdminContactMessagesScreen() {
  const query = useQuery({ queryKey: ['admin', 'contact-messages'], queryFn: adminApi.contactMessages })
  const messages = [...(query.data ?? [])].sort((first, second) => second.createdAt.localeCompare(first.createdAt))

  return (
    <Screen refreshing={query.isRefetching} onRefresh={() => void query.refetch()}>
      {query.isLoading && <Loading />}
      {query.isError && <ErrorBanner message={getApiError(query.error).message} />}
      {query.isSuccess && messages.length === 0 && <EmptyState icon="mail-outline" message="Aucun message reçu." />}
      {messages.map((message) => (
        <Card key={message.id}>
          <Text style={styles.name}>{message.name}{message.company ? ` · ${message.company}` : ''}</Text>
          <Muted>{formatDateTime(message.createdAt)}</Muted>
          <Text style={styles.body}>{message.message}</Text>
          <Row>
            <Button label="Répondre" icon="reply" variant="secondary" compact onPress={() => void Linking.openURL(`mailto:${message.email}`)} />
            {message.phone ? (
              <Button label="Appeler" icon="call" variant="secondary" compact onPress={() => void Linking.openURL(`tel:${message.phone}`)} />
            ) : null}
          </Row>
        </Card>
      ))}
    </Screen>
  )
}

const styles = StyleSheet.create({
  name: { fontSize: 16, fontWeight: '700', color: colors.text },
  body: { fontSize: 15, color: colors.text, lineHeight: 21 },
})
