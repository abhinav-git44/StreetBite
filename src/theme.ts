import { Platform } from 'react-native'

/**
 * StreetBite design system (brand guidelines v1).
 * Fills and accents use the brand palette exactly. Two text-only variants are
 * darkened so small text meets WCAG AA (4.5:1) on Warm Ivory:
 *   brandText #A84A0A (Street Orange text)   sub #6F675E (secondary text)
 */
export const C = {
  // core brand
  brand: '#F47721', // Street Orange: primary brand, primary buttons, active states
  navy: '#173F68', // Deep Navy: primary contrast, secondary buttons, headers
  bg: '#FFF8EC', // Warm Ivory: main background
  tan: '#E7A05A', // Spice Tan: secondary accent
  ink: '#292929', // Charcoal: primary text
  line: '#E9E0D2', // Warm Sand: borders and dividers
  // supporting
  ok: '#32845B', // Success
  gold: '#F4B942', // Rating
  error: '#D94C3D', // Error (fills, icons)
  muted: '#82796F', // Muted Text: placeholders, icons, decorative labels
  peach: '#FCE4CE', // Peach / subtle surface
  card: '#FFFFFF', // Surface
  info: '#2B6CB0',
  infoBg: '#E8F1FB',
  // AA text variants
  brandText: '#A84A0A',
  sub: '#6F675E',
  errorText: '#B5372A',
  // derived surfaces
  soft: '#F7F0E4',
  okBg: '#E6F2EC',
  errBg: '#FBE9E6',
  warnBg: '#FEF5E0',
  warnLine: '#F4B942',
  warnInk: '#6B4A06',
  starEmpty: '#DDD3C3',
  // legacy aliases kept so existing screens keep working
  brandDark: '#A84A0A',
  cream: '#FCE4CE',
  faint: '#82796F',
  errInk: '#B5372A',
}

/** Radius tokens: card 16, input/button 12, chips pill. */
export const R = { sm: 8, md: 12, lg: 16, xl: 20, pill: 999 }

/** Spacing tokens: base 4, screen padding 20, section spacing 24. */
export const S = { base: 4, screen: 20, section: 24 }

export const shadow = Platform.select({
  ios: { shadowColor: '#5A3A14', shadowOpacity: 0.08, shadowRadius: 10, shadowOffset: { width: 0, height: 3 } },
  android: { elevation: 2 },
  default: { boxShadow: '0 2px 10px rgba(90,58,20,.08)' } as object,
})

/** Font families (Manrope for UI, Pacifico for the logo only). */
export const F = {
  regular: 'Manrope_400Regular',
  medium: 'Manrope_500Medium',
  semibold: 'Manrope_600SemiBold',
  bold: 'Manrope_700Bold',
  extrabold: 'Manrope_800ExtraBold',
  script: 'Pacifico_400Regular',
}

/** Type scale from the brand guidelines. */
export const font = {
  display: { fontSize: 32, fontWeight: '800' as const, lineHeight: 38, color: C.ink },
  h1: { fontSize: 28, fontWeight: '800' as const, lineHeight: 34, color: C.ink },
  h2: { fontSize: 22, fontWeight: '700' as const, lineHeight: 28, color: C.ink },
  h3: { fontSize: 18, fontWeight: '700' as const, lineHeight: 24, color: C.ink },
  bodyL: { fontSize: 16, fontWeight: '500' as const, lineHeight: 23, color: C.ink },
  body: { fontSize: 14, fontWeight: '400' as const, lineHeight: 21, color: C.ink },
  small: { fontSize: 14, fontWeight: '400' as const, lineHeight: 20, color: C.sub },
  caption: { fontSize: 12, fontWeight: '500' as const, lineHeight: 17, color: C.sub },
  tiny: { fontSize: 12, fontWeight: '500' as const, lineHeight: 17, color: C.sub },
  micro: { fontSize: 10, fontWeight: '600' as const, lineHeight: 14, color: C.sub, letterSpacing: 0.3 },
  button: { fontSize: 14, fontWeight: '700' as const },
}
