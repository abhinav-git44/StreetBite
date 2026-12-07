import { View } from 'react-native'
import Svg, { Circle, Path, Rect } from 'react-native-svg'
import { C, F } from '../theme'
import { Text } from './Text'

/** Brand mark: a street-food cart with a striped orange awning. */
export function LogoMark({ size = 36, light = false }: { size?: number; light?: boolean }) {
  const body = light ? '#FFFFFF' : C.navy
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" accessibilityLabel="StreetBite logo">
      {/* awning */}
      <Path d="M8 14 Q24 4 40 14 Z" fill={C.brand} />
      <Path d="M8 14 h32 v4 q-2.67 3 -5.33 0 q-2.67 3 -5.34 0 q-2.66 3 -5.33 0 q-2.67 3 -5.33 0 q-2.67 3 -5.34 0 q-2.66 3 -5.33 0 z" fill={C.brand} />
      <Path d="M13.33 14 v4 q2.67 3 5.34 0 v-4 z M24 14 v4 q2.67 3 5.33 0 v-4 z M34.67 14 v4 q2.66 3 5.33 0 v-4 z" fill={C.peach} />
      {/* poles */}
      <Rect x="10" y="18" width="2.4" height="12" rx="1.2" fill={body} />
      <Rect x="35.6" y="18" width="2.4" height="12" rx="1.2" fill={body} />
      {/* cart body */}
      <Rect x="7" y="27" width="34" height="11" rx="3" fill={body} />
      <Rect x="11" y="30" width="26" height="5" rx="2" fill={C.brand} />
      {/* handle */}
      <Path d="M41 30 h3.5" stroke={body} strokeWidth={2.4} strokeLinecap="round" />
      {/* wheels */}
      <Circle cx="15" cy="41" r="4" fill={body} />
      <Circle cx="15" cy="41" r="1.6" fill={C.brand} />
      <Circle cx="33" cy="41" r="4" fill={body} />
      <Circle cx="33" cy="41" r="1.6" fill={C.brand} />
    </Svg>
  )
}

/** Logo lock-up. Pacifico is used only here, as the brand guidelines specify. */
export function Wordmark({ light = false, size = 26, tagline = false }: { light?: boolean; size?: number; tagline?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }} accessible accessibilityLabel="StreetBite">
      <LogoMark size={size * 1.35} light={light} />
      <View>
        <Text style={{ fontFamily: F.script, fontSize: size, lineHeight: size * 1.45, color: light ? '#FFFFFF' : C.navy }}>
          Street<Text style={{ fontFamily: F.script, color: C.brand }}>Bite</Text>
        </Text>
        {tagline && <Text style={{ fontSize: 12, fontWeight: '600', color: light ? 'rgba(255,255,255,0.8)' : C.sub, marginTop: -4 }}>Discover. Rate. Eat Local.</Text>}
      </View>
    </View>
  )
}
