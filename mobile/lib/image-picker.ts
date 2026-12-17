import * as ImagePicker from 'expo-image-picker'

// Image choisie dans la galerie ou prise avec l'appareil photo, prete a etre envoyee.
export type PickedImage = {
  uri: string
  name: string
  mimeType: string
  // Navigateur uniquement : fichier reel a joindre au formulaire.
  file?: File
}

// Memes regles que le backend (StorageService) : JPG, PNG ou WEBP, 5 Mo maximum.
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_SIZE_BYTES = 5 * 1024 * 1024

const EXTENSION_TYPES: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
}

export type PickResult = { image: PickedImage } | { error: string } | null

function toPickedImage(asset: ImagePicker.ImagePickerAsset): PickResult {
  const extension = (asset.fileName ?? asset.uri).split('?')[0].split('.').pop()?.toLowerCase() ?? ''
  // Avec une qualite < 1, iOS et Android reencodent la photo en JPEG.
  const mimeType = asset.mimeType ?? EXTENSION_TYPES[extension] ?? 'image/jpeg'
  if (!ACCEPTED_TYPES.includes(mimeType)) {
    return { error: 'Format non accepte. Choisis une image JPG, PNG ou WEBP.' }
  }
  if (asset.fileSize && asset.fileSize > MAX_SIZE_BYTES) {
    return { error: "L'image est trop lourde. Choisis une image de 5 Mo maximum." }
  }
  const defaultExtension = mimeType === 'image/png' ? 'png' : mimeType === 'image/webp' ? 'webp' : 'jpg'
  return {
    image: {
      uri: asset.uri,
      name: asset.fileName ?? `photo.${defaultExtension}`,
      mimeType,
      file: asset.file,
    },
  }
}

// source "camera" : photo prise sur le moment (pratique pour la piece d'identite).
export async function pickImage(source: 'library' | 'camera', options: { square?: boolean } = {}): Promise<PickResult> {
  const permission = source === 'camera'
    ? await ImagePicker.requestCameraPermissionsAsync()
    : await ImagePicker.requestMediaLibraryPermissionsAsync()
  if (!permission.granted) {
    return {
      error: source === 'camera'
        ? "Autorise l'acces a l'appareil photo dans les reglages du telephone."
        : "Autorise l'acces aux photos dans les reglages du telephone.",
    }
  }
  const pickerOptions: ImagePicker.ImagePickerOptions = {
    mediaTypes: ['images'],
    quality: 0.8,
    allowsEditing: Boolean(options.square),
    aspect: options.square ? [1, 1] : undefined,
  }
  const result = source === 'camera'
    ? await ImagePicker.launchCameraAsync(pickerOptions)
    : await ImagePicker.launchImageLibraryAsync(pickerOptions)
  if (result.canceled || result.assets.length === 0) {
    return null
  }
  return toPickedImage(result.assets[0])
}
