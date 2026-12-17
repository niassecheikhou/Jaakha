import { Image } from 'expo-image'
import { router } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'
import { Button, Card, Muted, Row, Screen, SectionTitle, Title } from '@/components/ui'
import { colors, radius, spacing } from '@/constants/theme'

// Memes contenus que la page "Nos services" du web (web/src/pages/ServicesPage.tsx).
const OFFERS: { code: string; title: string; body: string; action?: { label: string; href: '/register' | '/nos-prestataires' } }[] = [
  {
    code: 'JOB',
    title: "Offres d'emploi pour les femmes de ménage",
    body: 'JAANKHA aide les femmes de ménage à gagner en visibilité, recevoir des demandes et construire une réputation locale.',
    action: { label: 'Créer un profil', href: '/register' },
  },
  {
    code: 'DOM',
    title: 'Réservation journalière ou mensuelle',
    body: 'Réserve une femme de ménage selon ton besoin : intervention ponctuelle, suivi régulier ou accompagnement mensuel.',
    action: { label: 'Voir les prestataires', href: '/nos-prestataires' },
  },
  {
    code: 'BUR',
    title: 'Nettoyage de bureaux et surfaces commerciales',
    body: 'Des prestations adaptées aux espaces professionnels, commerces, agences et bureaux qui ont besoin de propreté constante.',
  },
  {
    code: 'IMM',
    title: "Nettoyage des parties communes d'immeuble",
    body: 'Organisation de prestations pour halls, escaliers, couloirs, paliers et zones partagées dans les immeubles.',
  },
  {
    code: '4D',
    title: 'Désinsectisation, désinfection, dératisation, déreptilisation',
    body: 'Des services spécialisés pour assainir les lieux, protéger les occupants et traiter les nuisibles de manière encadrée.',
  },
]

const VALUES = [
  { title: 'Confiance', body: 'Des profils lisibles, des comptes vérifiés et des statuts clairs pour rassurer chaque employeur.' },
  { title: 'Dignité', body: 'Valoriser les femmes de ménage et les prestataires en donnant plus de visibilité à leur travail.' },
  { title: 'Régularité', body: 'Faciliter les missions récurrentes, les réservations mensuelles et le suivi dans la durée.' },
  { title: 'Proximité', body: 'Des services adaptés aux besoins quotidiens des familles, immeubles et entreprises à Dakar.' },
]

const MISSIONS = [
  'Connecter les employeurs à des prestataires fiables pour les besoins domestiques et professionnels.',
  'Créer des opportunités de travail visibles et structurées pour les femmes de ménage.',
  'Simplifier la réservation, le suivi et la validation des prestations.',
]

export default function ServicesScreen() {
  return (
    <Screen>
      <Image source={require('@/assets/images/services.jpg')} style={styles.hero} contentFit="cover" accessibilityLabel="Équipe de nettoyage JAANKHA" />
      <Title>Des prestations propres, claires et faciles à réserver</Title>
      <Muted>
        JAANKHA accompagne les employeurs, les femmes de ménage et les espaces professionnels : missions journalières,
        suivi mensuel, nettoyage spécialisé et services d&apos;entretien.
      </Muted>
      <Row>
        <View style={styles.flex}><Button label="Réserver un prestataire" icon="search" onPress={() => router.push('/nos-prestataires')} /></View>
      </Row>

      <SectionTitle>Une offre pour chaque besoin</SectionTitle>
      {OFFERS.map((offer) => (
        <Card key={offer.code}>
          <Text style={styles.code}>{offer.code}</Text>
          <Text style={styles.offerTitle}>{offer.title}</Text>
          <Muted>{offer.body}</Muted>
          {offer.action && (
            <Button label={offer.action.label} variant="ghost" compact icon="arrow-forward" onPress={() => router.push(offer.action!.href)} />
          )}
        </Card>
      ))}

      <SectionTitle>Ce qui guide nos services</SectionTitle>
      <View style={styles.values}>
        {VALUES.map((value) => (
          <View key={value.title} style={styles.value}>
            <Text style={styles.valueTitle}>{value.title}</Text>
            <Text style={styles.valueBody}>{value.body}</Text>
          </View>
        ))}
      </View>

      <Card>
        <SectionTitle>Notre mission</SectionTitle>
        {MISSIONS.map((mission) => (
          <Text key={mission} style={styles.mission}>• {mission}</Text>
        ))}
      </Card>
      <Card>
        <SectionTitle>Notre vision</SectionTitle>
        <Muted>
          Devenir la référence locale des services fiables : rendre le ménage, le nettoyage et l&apos;assainissement plus
          accessibles, mieux organisés et plus respectueux du travail des prestataires.
        </Muted>
      </Card>
      <Button label="Créer un compte" variant="secondary" icon="person-add" onPress={() => router.push('/register')} />
    </Screen>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  hero: { width: '100%', aspectRatio: 16 / 9, borderRadius: radius * 1.5 },
  code: {
    alignSelf: 'flex-start',
    fontSize: 12,
    fontWeight: '800',
    color: colors.primary,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: 'hidden',
  },
  offerTitle: { fontSize: 16, fontWeight: '700', color: colors.primaryDark },
  values: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  value: {
    flexBasis: '47%',
    flexGrow: 1,
    backgroundColor: colors.surface,
    borderRadius: radius,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  valueTitle: { fontSize: 15, fontWeight: '700', color: colors.primaryDark },
  valueBody: { fontSize: 13, color: colors.muted, lineHeight: 18 },
  mission: { fontSize: 15, color: colors.text, lineHeight: 22 },
})
