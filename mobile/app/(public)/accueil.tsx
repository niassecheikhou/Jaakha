import MaterialIcons from '@expo/vector-icons/MaterialIcons'
import { useQuery } from '@tanstack/react-query'
import { Image } from 'expo-image'
import { router } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ProviderCard } from '@/components/providers'
import { Button, Card, Muted, Row, Screen, SectionTitle, type IconName } from '@/components/ui'
import { colors, radius, spacing } from '@/constants/theme'
import { providersApi } from '@/lib/api'

// Memes contenus que la page d'accueil du web (web/src/pages/HomePage.tsx).
const FEATURES: { icon: IconName; title: string; body: string }[] = [
  { icon: 'verified-user', title: 'Profils vérifiés', body: "Chaque prestataire est contrôlé et validé avant d'apparaître dans la recherche." },
  { icon: 'event-available', title: 'Réservation claire', body: 'Chaque demande suit un statut simple : tu sais exactement où en est la prestation.' },
  { icon: 'place', title: 'Recherche locale', body: 'Filtre par zone, tarif et compétence pour trouver rapidement la bonne personne.' },
  { icon: 'star-outline', title: 'Avis après mission', body: 'Les notes sont liées aux prestations terminées : des retours utiles et fiables.' },
]

const STEPS = [
  'Cherche un prestataire selon ta zone et ton besoin.',
  'Consulte son profil, son tarif, ses disponibilités et ses avis.',
  'Envoie une demande de réservation et suis son statut.',
  'Note la prestation une fois la mission terminée.',
]

export default function HomeScreen() {
  const insets = useSafeAreaInsets()
  // Quelques prestataires valides, les mieux notes d'abord (donnees reelles de la plateforme).
  const providersQuery = useQuery({ queryKey: ['providers', {}], queryFn: () => providersApi.search({}) })
  const featured = (providersQuery.data ?? [])
    .filter((provider) => provider.status === 'APPROVED')
    .sort((first, second) => (second.averageRating || 0) - (first.averageRating || 0) || second.reviewCount - first.reviewCount)
    .slice(0, 3)

  return (
    <Screen
      refreshing={providersQuery.isRefetching}
      onRefresh={() => void providersQuery.refetch()}
      contentStyle={{ paddingTop: insets.top + spacing.sm }}
    >
      <View style={styles.brand}>
        <Image source={require('@/assets/images/logo.png')} style={styles.logo} contentFit="contain" accessibilityLabel="JAANKHA" />
        <Text style={styles.brandName}>JAANKHA</Text>
      </View>

      <View style={styles.hero}>
        <Image source={require('@/assets/images/accueil.jpg')} style={StyleSheet.absoluteFill} contentFit="cover" accessibilityIgnoresInvertColors />
        <View style={styles.heroOverlay} />
        <View style={styles.heroContent}>
          <Text style={styles.eyebrow}>Services de confiance à Dakar</Text>
          <Text style={styles.heroTitle}>Trouve le bon prestataire pour ta maison</Text>
          <Text style={styles.heroBody}>
            JAANKHA connecte les familles avec des prestataires locaux vérifiés, pour des missions claires, suivies et évaluées.
          </Text>
        </View>
      </View>
      <Row>
        <View style={styles.flex}><Button label="Voir les prestataires" icon="search" onPress={() => router.push('/nos-prestataires')} /></View>
      </Row>
      <Row>
        <View style={styles.flex}><Button label="Créer un compte" variant="secondary" icon="person-add" onPress={() => router.push('/register')} /></View>
        <View style={styles.flex}><Button label="Se connecter" variant="secondary" icon="login" onPress={() => router.push('/connexion')} /></View>
      </Row>

      <SectionTitle>Une plateforme pour réserver sereinement</SectionTitle>
      <View style={styles.features}>
        {FEATURES.map((feature) => (
          <View key={feature.title} style={styles.feature}>
            <MaterialIcons name={feature.icon} size={26} color={colors.primary} />
            <Text style={styles.featureTitle}>{feature.title}</Text>
            <Text style={styles.featureBody}>{feature.body}</Text>
          </View>
        ))}
      </View>

      {featured.length > 0 && (
        <>
          <Row style={styles.between}>
            <SectionTitle>Prestataires à découvrir</SectionTitle>
            <Button label="Tout voir" variant="ghost" compact onPress={() => router.push('/nos-prestataires')} />
          </Row>
          {featured.map((provider) => <ProviderCard key={provider.id} provider={provider} />)}
        </>
      )}

      <SectionTitle>Comment ça marche</SectionTitle>
      <Card>
        {STEPS.map((step, index) => (
          <View key={step} style={styles.step}>
            <View style={styles.stepNumber}><Text style={styles.stepNumberText}>{index + 1}</Text></View>
            <Text style={styles.stepText}>{step}</Text>
          </View>
        ))}
      </Card>

      <Card style={styles.vision}>
        <Text style={styles.visionEyebrow}>Notre vision</Text>
        <Text style={styles.visionTitle}>Structurer le marché local des services à domicile</Text>
        <Text style={styles.visionBody}>
          Rendre les prestations locales plus accessibles, plus transparentes et plus dignes : l&apos;employeur gagne du temps,
          le prestataire gagne en visibilité, et l&apos;administration garde un cadre clair pour valider et accompagner.
        </Text>
      </Card>

      <Card>
        <SectionTitle>Tu proposes tes services ?</SectionTitle>
        <Muted>Crée ton profil de prestataire : après vérification de ton dossier, les familles pourront te trouver et te réserver.</Muted>
        <Button label="Devenir prestataire" icon="work-outline" onPress={() => router.push('/register')} />
      </Card>
      <Button label="Nous contacter" variant="ghost" icon="mail-outline" onPress={() => router.push('/contact')} />
    </Screen>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  between: { justifyContent: 'space-between' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  logo: { width: 44, height: 44 },
  brandName: { fontSize: 20, fontWeight: '800', color: colors.primaryDark, letterSpacing: 1 },
  hero: { borderRadius: radius * 1.5, overflow: 'hidden', minHeight: 250, justifyContent: 'flex-end' },
  heroOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(33, 46, 83, 0.62)' },
  heroContent: { padding: spacing.xl, gap: spacing.sm },
  eyebrow: { color: '#BFE3E8', fontSize: 13, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.6 },
  heroTitle: { color: colors.white, fontSize: 26, fontWeight: '800', lineHeight: 32 },
  heroBody: { color: colors.white, fontSize: 15, lineHeight: 21 },
  features: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  feature: {
    flexBasis: '47%',
    flexGrow: 1,
    backgroundColor: colors.surface,
    borderRadius: radius,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  featureTitle: { fontSize: 15, fontWeight: '700', color: colors.primaryDark },
  featureBody: { fontSize: 13, color: colors.muted, lineHeight: 18 },
  step: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xs },
  stepNumber: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  stepNumberText: { color: colors.white, fontWeight: '700' },
  stepText: { flex: 1, fontSize: 15, color: colors.text, lineHeight: 21 },
  vision: { backgroundColor: colors.primaryDark, borderColor: colors.primaryDark },
  visionEyebrow: { color: '#BFE3E8', fontSize: 13, fontWeight: '700', textTransform: 'uppercase' },
  visionTitle: { color: colors.white, fontSize: 19, fontWeight: '700' },
  visionBody: { color: colors.white, fontSize: 15, lineHeight: 22 },
})
