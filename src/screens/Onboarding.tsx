import * as Location from 'expo-location'
import { Check, LocateFixed, MapPin, ShieldCheck, Star, Users } from '../components/icons'
import { useState } from 'react'
import { ActivityIndicator, Pressable, ScrollView, View } from 'react-native'
import { Text } from '../components/Text'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Svg, { Circle, Defs, Ellipse, Line, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg'
import { Wordmark } from '../components/Logo'
import { Btn, haptic } from '../components/ui'
import { LOCALITIES } from '../data/seed'
import { distanceKm } from '../lib/ratings'
import { setState, track } from '../lib/store'
import { C, R, font } from '../theme'

type Geo = 'idle' | 'asking' | 'denied' | 'far' | 'off' | 'ok'

export function Onboarding() {
  const insets = useSafeAreaInsets()
  const [step, setStep] = useState<0 | 1>(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [geo, setGeo] = useState<Geo>('idle')
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null)

  const useLocation = async () => {
    setGeo('asking')
    try {
      const { status } = await Location.requestForegroundPermissionsAsync()
      if (status !== 'granted') return setGeo('denied')
      const on = await Location.hasServicesEnabledAsync().catch(() => true)
      if (!on) return setGeo('off')
      const p = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced })
      const c = { lat: p.coords.latitude, lng: p.coords.longitude }
      const nearest = [...LOCALITIES].sort((a, b) => distanceKm(c, a) - distanceKm(c, b))[0]
      if (distanceKm(c, nearest) > 15) return setGeo('far')
      setCoords(c)
      setPicked(nearest.id)
      setGeo('ok')
      haptic('success')
    } catch {
      setGeo('denied')
    }
  }

  const finish = (localityId: string) => {
    track('location_selected', { localityId, method: coords ? 'gps' : 'manual' })
    setState((s) => ({ ...s, onboarded: true, localityId, coords }))
  }

  if (step === 0)
    return (
      <View style={{ flex: 1, backgroundColor: C.navy }}>
        <View style={{ flex: 1 }}><Hero /></View>
        <View style={{ paddingHorizontal: 24, paddingBottom: 24 + insets.bottom, paddingTop: 4 }}>
          <Wordmark light size={28} tagline />
          <Text style={[font.display, { marginTop: 16, color: '#fff' }]}>
            Street food worth <Text style={{ color: C.brand }}>walking to.</Text>
          </Text>
          <Text style={[font.bodyL, { marginTop: 10, color: 'rgba(255,255,255,0.8)' }]}>
            Ratings for nearby stalls from people who actually ate there, on taste, hygiene and value, not just stars.
          </Text>
          <View style={{ marginTop: 16, gap: 8 }}>
            {[
              [<Star key="a" size={18} color={C.brand} />, 'Ratings for taste, hygiene, value and portion'],
              [<Users key="b" size={18} color={C.brand} />, 'Add the stalls the maps apps miss'],
              [<ShieldCheck key="c" size={18} color={C.brand} />, 'No sign-up needed to explore'],
            ].map(([icon, t], i) => (
              <View key={i} style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>{icon}<Text style={{ color: 'rgba(255,255,255,0.88)', fontSize: 14, fontWeight: '500', flex: 1 }}>{t as string}</Text></View>
            ))}
          </View>
          <Btn big title="Get started" style={{ marginTop: 22 }} onPress={() => { setStep(1); track('app_opened', { first: true }) }} />
          <Text style={{ marginTop: 10, textAlign: 'center', fontSize: 12, color: 'rgba(255,255,255,0.5)' }}>Prototype · all vendors and reviews are fictional demo data</Text>
        </View>
      </View>
    )

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ padding: 24, paddingTop: 20 + insets.top, paddingBottom: 24 }}>
        <Wordmark size={24} />
        <Text style={[font.h1, { marginTop: 28 }]}>Where are you eating today?</Text>
        <Text style={[font.bodyL, { color: C.sub, marginTop: 6 }]}>We'll show the closest stalls first. Pilot area: Bengaluru.</Text>

        <Pressable
          onPress={useLocation}
          disabled={geo === 'asking'}
          accessibilityRole="button"
          accessibilityLabel="Use my current location"
          style={({ pressed }) => ({ marginTop: 22, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff', borderRadius: R.lg, padding: 14, borderWidth: 1, borderColor: geo === 'ok' ? C.ok : C.line, opacity: pressed ? 0.85 : 1 })}
        >
          <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: C.peach, alignItems: 'center', justifyContent: 'center' }}>
            {geo === 'asking' ? <ActivityIndicator color={C.brand} /> : <LocateFixed size={20} color={C.brand} />}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={font.h3}>{geo === 'ok' ? 'Location found' : 'Use my current location'}</Text>
            <Text style={font.small}>{geo === 'asking' ? 'Waiting for permission…' : geo === 'ok' ? 'Nearest area selected below' : 'Only used to sort stalls by distance'}</Text>
          </View>
          {geo === 'ok' && <Check color={C.ok} />}
        </Pressable>
        {(geo === 'denied' || geo === 'far' || geo === 'off') && (
          <View accessibilityRole="alert" style={{ marginTop: 10, backgroundColor: C.warnBg, borderRadius: 12, padding: 12 }}>
            <Text style={{ color: C.warnInk, fontSize: 14 }}>
              {geo === 'denied' ? "Location permission isn't available. No problem, pick your area below." : geo === 'off' ? 'Location services are turned off. Pick your area below, or turn them on in Settings.' : 'You seem to be outside the Bengaluru pilot area. Pick a locality to explore the demo.'}
            </Text>
          </View>
        )}

        <Text style={[font.small, { fontWeight: '700', marginTop: 26, marginBottom: 10 }]}>Or choose an area</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {LOCALITIES.map((l) => {
            const on = picked === l.id
            return (
              <Pressable
                key={l.id}
                onPress={() => { haptic(); setPicked(l.id); if (geo === 'ok') { setCoords(null); setGeo('idle') } }}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                accessibilityLabel={l.name}
                style={{ width: '48%', flexGrow: 1, flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 50, paddingHorizontal: 14, borderRadius: R.md, borderWidth: 1.5, borderColor: on ? C.brand : C.line, backgroundColor: on ? C.peach : '#fff' }}
              >
                <MapPin size={16} color={on ? C.brand : C.faint} />
                <Text style={{ fontWeight: '700', fontSize: 15 }}>{l.name}</Text>
              </Pressable>
            )
          })}
        </View>
      </ScrollView>
      <View style={{ paddingHorizontal: 24, paddingBottom: 12 + insets.bottom, paddingTop: 8 }}>
        <Btn big title={picked ? 'Start exploring as guest' : 'Select an area to continue'} disabled={!picked} onPress={() => picked && finish(picked)} />
        <Pressable onPress={() => finish('jayanagar')} accessibilityRole="button" style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={[font.small, { fontWeight: '700' }]}>Skip for now (defaults to Jayanagar)</Text>
        </Pressable>
      </View>
    </View>
  )
}

function Hero() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice">
      <Defs>
        <RadialGradient id="glow" cx="50%" cy="62%" r="60%">
          <Stop offset="0" stopColor={C.brand} stopOpacity={0.45} />
          <Stop offset="1" stopColor={C.navy} stopOpacity={0} />
        </RadialGradient>
        <LinearGradient id="awn" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor={C.brand} /><Stop offset="1" stopColor={C.tan} />
        </LinearGradient>
      </Defs>
      <Rect width="400" height="300" fill={C.navy} />
      <Rect width="400" height="300" fill="url(#glow)" />
      {Array.from({ length: 9 }).map((_, i) => (
        <Line key={`l${i}`} x1={20 + i * 45} y1={40} x2={42 + i * 45} y2={48} stroke="#444" />
      ))}
      {Array.from({ length: 9 }).map((_, i) => (
        <Circle key={`b${i}`} cx={20 + i * 45} cy={40} r={4} fill="#FFD7A8" />
      ))}
      {Array.from({ length: 9 }).map((_, i) => (
        <Circle key={`h${i}`} cx={20 + i * 45} cy={40} r={10} fill="#FFB37A" fillOpacity={0.18} />
      ))}
      <Ellipse cx="200" cy="282" rx="150" ry="12" fill="#000" fillOpacity={0.5} />
      <Rect x="95" y="170" width="210" height="95" rx="10" fill="#0F2D4D" />
      <Rect x="95" y="170" width="210" height="14" rx="4" fill="#24527F" />
      <Path d="M80 120 h240 l-14 42 h-212 z" fill="url(#awn)" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Path key={`s${i}`} d={`M${94 + i * 35} 162 q17.5 16 35 0`} fill={i % 2 ? C.cream : C.brand} />
      ))}
      <Rect x="96" y="120" width="5" height="60" fill="#555" />
      <Rect x="299" y="120" width="5" height="60" fill="#555" />
      <Circle cx="150" cy="190" r="16" fill="#F59E0B" />
      <Circle cx="196" cy="186" r="20" fill={C.cream} fillOpacity={0.9} />
      <Circle cx="244" cy="191" r="15" fill={C.gold} />
      <Path d="M190 160 q6 -14 0 -26 M204 160 q6 -14 0 -26" stroke="#fff" strokeOpacity={0.35} strokeWidth={3} fill="none" strokeLinecap="round" />
      <Circle cx="125" cy="268" r="14" fill="#111" stroke="#555" strokeWidth={4} />
      <Circle cx="275" cy="268" r="14" fill="#111" stroke="#555" strokeWidth={4} />
    </Svg>
  )
}
