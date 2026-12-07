import MaterialIcons from '@expo/vector-icons/MaterialIcons'
import { useQuery } from '@tanstack/react-query'
import { router } from 'expo-router'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { colors, radius, spacing } from '@/constants/theme'
import { getApiError, providersApi } from '@/lib/api'
import { formatPrice } from '@/lib/format'
import type { ProviderProfile } from '@/lib/types'
import { ProviderAvatar } from './media'
import { Button, Card, EmptyState, ErrorBanner, Loading, Row, TextField } from './ui'

export function Stars({ rating, count }: { rating: number; count?: number }) {
  const rounded = Math.round(rating)
  return (
    <View style={styles.stars} accessibilityLabel={`Note ${rating.toFixed(1)} sur 5`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <MaterialIcons key={value} name={value <= rounded ? 'star' : 'star-border'} size={16} color="#F5A524" />
      ))}
      <Text style={styles.ratingText}>
        {rating > 0 ? rating.toFixed(1) : 'Nouveau'}
        {count !== undefined && count > 0 ? ` (${count} avis)` : ''}
      </Text>
    </View>
  )
}

export function ProviderCard({ provider }: { provider: ProviderProfile }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Voir le profil de ${provider.fullName}`}
      onPress={() => router.push({ pathname: '/prestataires/[id]', params: { id: provider.id } })}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.7 }]}
    >
      <ProviderAvatar name={provider.fullName} gender={provider.gender} size={60} />
      <View style={styles.cardBody}>
        <Text style={styles.name}>{provider.fullName}</Text>
        <Text style={styles.meta}>{provider.zone} · {provider.experienceYears} an(s) d&apos;expérience</Text>
        <Stars rating={provider.averageRating || 0} count={provider.reviewCount} />
        {provider.skills.length > 0 && (
          <View style={styles.skills}>
            {provider.skills.slice(0, 3).map((skill) => (
              <Text key={skill} style={styles.skill}>{skill}</Text>
            ))}
          </View>
        )}
        <Text style={styles.price}>{formatPrice(provider.monthlyRate)} / mois</Text>
      </View>
      <MaterialIcons name="chevron-right" size={24} color={colors.muted} />
    </Pressable>
  )
}

// Recherche des prestataires valides (filtres : zone, competence, tarif mensuel maximum).
export function ProviderSearch() {
  const [zone, setZone] = useState('')
  const [skill, setSkill] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [params, setParams] = useState<Record<string, string>>({})
  const [showFilters, setShowFilters] = useState(false)
  const query = useQuery({ queryKey: ['providers', params], queryFn: () => providersApi.search(params) })
  const providers = query.data?.filter((provider) => provider.status === 'APPROVED') ?? []

  function apply() {
    setParams(Object.fromEntries(
      Object.entries({ zone: zone.trim(), skill: skill.trim(), maxPrice: maxPrice.replace(/\s/g, '') }).filter(([, value]) => value),
    ))
  }

  function reset() {
    setZone('')
    setSkill('')
    setMaxPrice('')
    setParams({})
  }

  const activeFilters = Object.keys(params).length

  return (
    <>
      <Card>
        <Pressable accessibilityRole="button" onPress={() => setShowFilters((value) => !value)} style={styles.filterHeader}>
          <MaterialIcons name="tune" size={20} color={colors.primaryDark} />
          <Text style={styles.filterTitle}>Filtres{activeFilters > 0 ? ` (${activeFilters})` : ''}</Text>
          <MaterialIcons name={showFilters ? 'expand-less' : 'expand-more'} size={22} color={colors.muted} />
        </Pressable>
        {showFilters && (
          <>
            <TextField label="Zone" value={zone} onChangeText={setZone} placeholder="Ex. Médina, Parcelles..." />
            <TextField label="Compétence" value={skill} onChangeText={setSkill} placeholder="Ex. ménage, cuisine..." />
            <TextField label="Tarif mensuel maximum (FCFA)" value={maxPrice} onChangeText={setMaxPrice} keyboardType="number-pad" />
            <Row>
              <View style={{ flex: 1 }}><Button label="Rechercher" icon="search" onPress={apply} /></View>
              {activeFilters > 0 && <Button label="Effacer" variant="secondary" onPress={reset} />}
            </Row>
          </>
        )}
      </Card>
      {query.isLoading && <Loading message="Chargement des prestataires..." />}
      {query.isError && <ErrorBanner message={getApiError(query.error).message} />}
      {query.isSuccess && providers.length === 0 && <EmptyState icon="person-search" message="Aucun prestataire validé pour ces filtres." />}
      {providers.map((provider) => <ProviderCard key={provider.id} provider={provider} />)}
    </>
  )
}

const styles = StyleSheet.create({
  stars: { flexDirection: 'row', alignItems: 'center', gap: 1 },
  ratingText: { marginLeft: spacing.xs, fontSize: 13, color: colors.muted },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.md,
  },
  cardBody: { flex: 1, gap: 3 },
  name: { fontSize: 17, fontWeight: '700', color: colors.text },
  meta: { fontSize: 14, color: colors.muted },
  skills: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  skill: { fontSize: 12, color: colors.primaryDark, backgroundColor: colors.primarySoft, paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: 999, overflow: 'hidden' },
  price: { fontSize: 15, fontWeight: '700', color: colors.primary },
  filterHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  filterTitle: { flex: 1, fontSize: 16, fontWeight: '600', color: colors.primaryDark },
})
