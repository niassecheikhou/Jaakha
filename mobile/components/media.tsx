import MaterialIcons from '@expo/vector-icons/MaterialIcons'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Image } from 'expo-image'
import { useState } from 'react'
import { Alert, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { colors, radius, spacing } from '@/constants/theme'
import { accountApi, getApiError } from '@/lib/api'
import { resolveMediaUrl } from '@/lib/config'
import { initials } from '@/lib/format'
import { pickImage, type PickedImage } from '@/lib/image-picker'
import { getToken } from '@/lib/session'
import type { Gender, IdentitySide } from '@/lib/types'
import { useToast } from './toast'
import { Button, Muted } from './ui'

// Photo de profil publique (servie par /uploads), ou initiales a defaut.
export function Avatar({ name, photoUrl, size = 56 }: { name: string; photoUrl?: string | null; size?: number }) {
  const uri = resolveMediaUrl(photoUrl)
  const shape = { width: size, height: size, borderRadius: size / 2 }
  if (uri) {
    return <Image accessibilityLabel={`Photo de ${name}`} source={{ uri }} style={[styles.avatar, shape]} contentFit="cover" />
  }
  return (
    <View style={[styles.avatar, styles.avatarFallback, shape]}>
      <Text style={[styles.avatarText, { fontSize: size / 2.6 }]}>{initials(name) || '?'}</Text>
    </View>
  )
}

const PROVIDER_AVATARS = {
  FEMME: require('@/assets/images/avatar-femme.png'),
  HOMME: require('@/assets/images/avatar-homme.png'),
  NEUTRE: require('@/assets/images/avatar-neutre.png'),
}

// Avatar d'un prestataire sur les pages publiques : illustration de femme ou d'homme selon le sexe
// declare (neutre s'il n'est pas renseigne). La photo reelle n'est jamais affichee publiquement.
export function ProviderAvatar({ name, gender, size = 56 }: { name: string; gender?: Gender | null; size?: number }) {
  return (
    <Image
      accessibilityLabel={`Avatar de ${name}`}
      source={PROVIDER_AVATARS[gender ?? 'NEUTRE']}
      style={{ width: size, height: size, borderRadius: size / 2 }}
      contentFit="cover"
    />
  )
}

// Image privee (piece d'identite) : envoyee par le backend uniquement avec le jeton de session.
// Un appui l'affiche en plein ecran.
export function ProtectedImage({ path, label }: { path: string; label: string }) {
  const [zoomed, setZoomed] = useState(false)
  const insets = useSafeAreaInsets()
  const uri = resolveMediaUrl(path)
  const token = getToken()
  if (!uri) {
    return null
  }
  const source = { uri, headers: token ? { Authorization: `Bearer ${token}` } : undefined }
  return (
    <>
      <Pressable accessibilityRole="imagebutton" accessibilityLabel={`${label} (agrandir)`} onPress={() => setZoomed(true)}>
        <Image source={source} style={styles.document} contentFit="cover" cachePolicy="none" />
      </Pressable>
      <Modal visible={zoomed} transparent animationType="fade" onRequestClose={() => setZoomed(false)}>
        <View style={[styles.zoomBackdrop, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
          <Pressable accessibilityLabel="Fermer" onPress={() => setZoomed(false)} style={styles.zoomClose} hitSlop={12}>
            <MaterialIcons name="close" size={28} color={colors.white} />
          </Pressable>
          <Image source={source} style={styles.zoomImage} contentFit="contain" cachePolicy="none" />
          <Text style={styles.zoomLabel}>{label}</Text>
        </View>
      </Modal>
    </>
  )
}

// Demande la source de l'image (galerie ou appareil photo). Sur le web, galerie directement.
function chooseSource(onChoice: (source: 'library' | 'camera') => void) {
  if (Platform.OS === 'web') {
    onChoice('library')
    return
  }
  Alert.alert('Ajouter une photo', undefined, [
    { text: 'Prendre une photo', onPress: () => onChoice('camera') },
    { text: 'Choisir dans la galerie', onPress: () => onChoice('library') },
    { text: 'Annuler', style: 'cancel' },
  ])
}

// Photo de profil du compte connecte.
export function ProfilePhotoUploader({ name, photoUrl }: { name: string; photoUrl?: string | null }) {
  const toast = useToast()
  const queryClient = useQueryClient()
  const [preview, setPreview] = useState<string | null>(null)
  const mutation = useMutation({
    mutationFn: (image: PickedImage) => accountApi.uploadPhoto(image),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['account', 'me'] })
      void queryClient.invalidateQueries({ queryKey: ['providers', 'me'] })
      toast.success('Photo mise à jour', 'Ta photo de profil a été enregistrée.')
    },
    onError: (error) => {
      setPreview(null)
      toast.error('Photo non envoyée', getApiError(error).message)
    },
  })

  function choose() {
    chooseSource(async (source) => {
      const result = await pickImage(source, { square: true })
      if (!result) {
        return
      }
      if ('error' in result) {
        toast.error('Image refusée', result.error)
        return
      }
      setPreview(result.image.uri)
      mutation.mutate(result.image)
    })
  }

  return (
    <View style={styles.photoRow}>
      <Avatar name={name} photoUrl={preview ?? photoUrl} size={72} />
      <View style={styles.photoActions}>
        <Text style={styles.label}>Photo du profil</Text>
        <Button label={photoUrl ? 'Changer la photo' : 'Ajouter une photo'} icon="photo-camera" variant="secondary" compact loading={mutation.isPending} onPress={choose} />
      </View>
    </View>
  )
}

// Recto et verso de la piece d'identite du compte connecte (stockage prive).
export function IdentityDocumentsUploader({ frontUrl, backUrl }: { frontUrl?: string | null; backUrl?: string | null }) {
  const toast = useToast()
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: (images: Partial<Record<IdentitySide, PickedImage>>) => accountApi.uploadIdentityPhotos(images),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['account', 'me'] })
      toast.success("Pièce d'identité envoyée", "L'administration pourra la vérifier.")
    },
    onError: (error) => toast.error("Pièce d'identité non envoyée", getApiError(error).message),
  })

  function choose(side: IdentitySide) {
    chooseSource(async (source) => {
      const result = await pickImage(source)
      if (!result) {
        return
      }
      if ('error' in result) {
        toast.error('Image refusée', result.error)
        return
      }
      mutation.mutate({ [side]: result.image })
    })
  }

  const sides: { side: IdentitySide; label: string; url?: string | null }[] = [
    { side: 'front', label: 'CNI recto', url: frontUrl },
    { side: 'back', label: 'CNI verso', url: backUrl },
  ]

  return (
    <View style={styles.identity}>
      <Text style={styles.label}>Pièce d&apos;identité (recto et verso)</Text>
      <Muted>Visible uniquement par toi et l&apos;administration.</Muted>
      <View style={styles.identityGrid}>
        {sides.map(({ side, label, url }) => (
          <View key={side} style={styles.identityItem}>
            {url ? (
              <ProtectedImage path={url} label={label} />
            ) : (
              <View style={[styles.document, styles.documentEmpty]}>
                <MaterialIcons name="badge" size={32} color={colors.muted} />
                <Text style={styles.documentEmptyText}>{label}</Text>
              </View>
            )}
            <Button
              label={url ? 'Remplacer' : 'Ajouter'}
              icon="upload"
              variant="secondary"
              compact
              loading={mutation.isPending && Boolean(mutation.variables?.[side])}
              disabled={mutation.isPending}
              onPress={() => choose(side)}
            />
          </View>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  avatar: { backgroundColor: colors.surfaceMuted },
  avatarFallback: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primarySoft },
  avatarText: { color: colors.primaryDark, fontWeight: '700' },
  document: { width: '100%', aspectRatio: 1.58, borderRadius: radius, backgroundColor: colors.surfaceMuted },
  documentEmpty: { alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderStyle: 'dashed', borderColor: colors.line, gap: spacing.xs },
  documentEmptyText: { color: colors.muted, fontSize: 13 },
  zoomBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.92)', justifyContent: 'center' },
  zoomClose: { position: 'absolute', top: 48, right: spacing.lg, zIndex: 2 },
  zoomImage: { width: '100%', height: '75%' },
  zoomLabel: { color: colors.white, textAlign: 'center', marginTop: spacing.md },
  photoRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  photoActions: { flex: 1, gap: spacing.sm, alignItems: 'flex-start' },
  label: { fontSize: 14, fontWeight: '600', color: colors.text },
  identity: { gap: spacing.xs },
  identityGrid: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.xs },
  identityItem: { flex: 1, gap: spacing.sm },
})
