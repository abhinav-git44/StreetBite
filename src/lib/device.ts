import { Linking, Platform, Share } from 'react-native'

/**
 * Device features with graceful fallbacks, so the browser preview never crashes
 * and always tells the user what happened.
 */
export const isWeb = Platform.OS === 'web'

export function mapsWebUrl(lat: number, lng: number) {
  return `https://www.google.com/maps/search/?api=1&query=${lat.toFixed(5)},${lng.toFixed(5)}`
}

/** Opens the native maps app; returns false if nothing could be opened. */
export async function openDirections(name: string, lat: number, lng: number): Promise<boolean> {
  const ll = `${lat.toFixed(5)},${lng.toFixed(5)}`
  const native = Platform.select({
    ios: `maps://?q=${encodeURIComponent(name)}&ll=${ll}`,
    android: `geo:${ll}?q=${ll}(${encodeURIComponent(name)})`,
    default: mapsWebUrl(lat, lng),
  })!
  try {
    await Linking.openURL(native)
    return true
  } catch {
    try {
      await Linking.openURL(mapsWebUrl(lat, lng))
      return true
    } catch {
      return false
    }
  }
}

export type ShareResult = 'shared' | 'copied' | 'failed'

/** System share sheet on phones; Web Share API or clipboard copy in browsers. */
export async function shareText(message: string): Promise<ShareResult> {
  if (!isWeb) {
    try {
      await Share.share({ message })
      return 'shared'
    } catch {
      return 'failed'
    }
  }
  const nav = (globalThis as { navigator?: Navigator }).navigator
  try {
    if (nav?.share) {
      await nav.share({ text: message })
      return 'shared'
    }
  } catch (e) {
    if ((e as Error)?.name === 'AbortError') return 'shared' // user closed the sheet
  }
  try {
    await nav?.clipboard?.writeText(message)
    return 'copied'
  } catch {
    return 'failed'
  }
}
