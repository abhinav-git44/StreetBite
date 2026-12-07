import * as ImagePicker from 'expo-image-picker'
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator'

export class PhotoError extends Error {}

/**
 * Opens the camera or gallery, then shrinks the photo to a 720px JPEG data URI
 * so it can be stored locally. Returns null if the user cancels.
 */
export async function pickPhoto(source: 'camera' | 'library'): Promise<string | null> {
  const perm = source === 'camera'
    ? await ImagePicker.requestCameraPermissionsAsync()
    : await ImagePicker.requestMediaLibraryPermissionsAsync()
  if (!perm.granted) {
    throw new PhotoError(source === 'camera'
      ? 'Camera permission is off. Enable it in Settings, or choose from your gallery.'
      : 'Photo access is off. Enable it in Settings to add a photo.')
  }
  const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.8, allowsEditing: true, aspect: [1, 1] }
  const res = source === 'camera' ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts)
  if (res.canceled || !res.assets?.length) return null
  const asset = res.assets[0]
  if (asset.type && asset.type !== 'image') throw new PhotoError('That file isn’t an image. Please choose a photo.')
  if (asset.fileSize && asset.fileSize > 15 * 1024 * 1024) throw new PhotoError('Photo is larger than 15 MB. Please choose a smaller one.')
  try {
    const ctx = ImageManipulator.manipulate(asset.uri)
    ctx.resize({ width: 720 })
    const img = await ctx.renderAsync()
    const out = await img.saveAsync({ base64: true, compress: 0.7, format: SaveFormat.JPEG })
    if (!out.base64) throw new Error('no data')
    return `data:image/jpeg;base64,${out.base64}`
  } catch {
    throw new PhotoError('We couldn’t process that photo. Please try another one.')
  }
}
