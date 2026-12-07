import { AlertTriangle, Camera, Check, ChevronDown, Hourglass, ImagePlus, WifiOff, X } from '../components/icons'
import { useMemo, useState, type ReactNode } from 'react'
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native'
import { Text, TextInput } from '../components/Text'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Btn, Card, Chip, Sheet, haptic } from '../components/ui'
import { CATEGORIES, LOCALITIES, VENDORS } from '../data/seed'
import type { CategoryId, Suggestion } from '../data/types'
import { PhotoError, pickPhoto } from '../lib/image'
import { isWeb } from '../lib/device'
import { normalizeName } from '../lib/ratings'
import { fakeRequest, getState, setState, track, uid } from '../lib/store'
import { useNav } from '../nav'
import { C, R, font } from '../theme'

export function Suggest() {
  const nav = useNav()
  const insets = useSafeAreaInsets()
  const [name, setName] = useState('')
  const [category, setCategory] = useState<CategoryId | null>(null)
  const [localityId, setLocalityId] = useState('')
  const [address, setAddress] = useState('')
  const [dish, setDish] = useState('')
  const [photo, setPhoto] = useState<string | null>(null)
  const [photoErr, setPhotoErr] = useState<string | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [dupOk, setDupOk] = useState(false)
  const [status, setStatus] = useState<'idle' | 'submitting' | 'offline' | 'done'>('idle')
  const [locSheet, setLocSheet] = useState(false)
  const [photoSheet, setPhotoSheet] = useState(false)

  const duplicate = useMemo(() => {
    const n = normalizeName(name)
    if (n.length < 4) return null
    const pool = [...VENDORS.map((v) => ({ id: v.id, name: v.name, localityId: v.localityId, listed: true })), ...getState().suggestions.map((x) => ({ id: x.id, name: x.name, localityId: x.localityId, listed: false }))]
    return pool.find((v) => (!localityId || v.localityId === localityId) && (normalizeName(v.name).includes(n) || n.includes(normalizeName(v.name)))) ?? null
  }, [name, localityId])

  const reset = () => { setStatus('idle'); setName(''); setAddress(''); setDish(''); setPhoto(null); setCategory(null); setLocalityId(''); setDupOk(false); setErrors({}) }

  const submit = async () => {
    if (status === 'submitting') return
    const e: Record<string, string> = {}
    if (name.trim().length < 3) e.name = 'Enter the stall name, or how locals describe it (e.g. “Momo cart outside metro”).'
    if (!category) e.category = 'Pick the main food category.'
    if (!localityId) e.locality = 'Choose the locality.'
    if (address.trim().length < 5) e.address = 'Add a landmark or street so others can find it.'
    if (dish.trim().length < 2) e.dish = 'What is it known for?'
    if (duplicate && !dupOk) e.dup = 'dup'
    setErrors(e)
    if (Object.keys(e).length) { haptic('warn'); return }
    setStatus('submitting')
    try {
      await fakeRequest(() => {
        const sg: Suggestion = { id: `s-${uid()}`, name: name.trim(), category: category!, localityId, address: address.trim(), dish: dish.trim(), photo, createdAt: new Date().toISOString(), status: 'pending' }
        setState((st) => ({ ...st, suggestions: [sg, ...st.suggestions] }))
      })
      track('vendor_suggested', { category: category!, localityId, hasPhoto: !!photo })
      haptic('success')
      setStatus('done')
    } catch {
      setStatus('offline')
    }
  }

  if (status === 'done')
    return (
      <View style={{ flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <View style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: C.cream, alignItems: 'center', justifyContent: 'center' }}><Hourglass size={40} color={C.brand} /></View>
        <Text style={[font.h1, { marginTop: 18, textAlign: 'center' }]}>Thanks! Suggestion received</Text>
        <Text style={[font.small, { fontSize: 15, textAlign: 'center', marginTop: 8, maxWidth: 320 }]}><Text style={{ fontWeight: '800', color: C.ink }}>{name}</Text> is now pending verification. During the pilot, the team checks each new stall before it appears in search, so listings stay accurate.</Text>
        <View style={{ marginTop: 26, width: '100%', maxWidth: 320, gap: 8 }}>
          <Btn big title="View my suggestions" onPress={() => { reset(); nav.navigate('Tabs', { screen: 'Profile' }) }} />
          <Btn variant="ghost" title="Suggest another" onPress={reset} />
        </View>
      </View>
    )

  const err = (k: string) => (errors[k] ? <Text accessibilityRole="alert" style={{ color: C.errorText, fontWeight: '700', fontSize: 13, marginTop: 5 }}>{errors[k]}</Text> : null)

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: insets.top + 8, paddingBottom: 24, gap: 14 }} keyboardShouldPersistTaps="handled">
        <View>
          <Text style={font.h1} accessibilityRole="header">Suggest a vendor</Text>
          <Text style={[font.small, { fontSize: 15, marginTop: 4 }]}>Add a stall that isn't on StreetBite yet. New listings are checked before they go live.</Text>
          <Text style={[font.tiny, { marginTop: 6, color: C.muted }]}>Fields marked * are required. The photo is optional.</Text>
        </View>
        {status === 'offline' && (
          <View accessibilityRole="alert" style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.errBg, borderRadius: R.lg, padding: 14 }}>
            <WifiOff size={20} color={C.errInk} /><Text style={{ flex: 1, color: C.errInk, fontWeight: '700' }}>Couldn't send. You seem to be offline. Your details are kept.</Text>
            <Pressable onPress={submit} hitSlop={8}><Text style={{ color: C.errInk, fontWeight: '800' }}>Retry</Text></Pressable>
          </View>
        )}
        <Card style={{ gap: 18 }}>
          <Field label="Vendor name *">
            <TextInput value={name} onChangeText={(t) => { setName(t); setDupOk(false) }} placeholder="e.g. Raju's Masala Puri" placeholderTextColor={C.faint} accessibilityLabel="Vendor name" style={input} />
            {err('name')}
            {duplicate && !dupOk && (
              <View style={{ marginTop: 8, flexDirection: 'row', gap: 8, backgroundColor: errors.dup ? C.errBg : C.warnBg, borderRadius: 12, padding: 12 }}>
                <AlertTriangle size={18} color={errors.dup ? C.errInk : C.warnInk} />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: errors.dup ? C.errInk : C.warnInk, fontSize: 14 }}><Text style={{ fontWeight: '800' }}>Possible duplicate:</Text> “{duplicate.name}” {duplicate.listed ? 'is already listed' : 'was already suggested'} in {LOCALITIES.find((l) => l.id === duplicate.localityId)?.name}.</Text>
                  <View style={{ flexDirection: 'row', gap: 16, marginTop: 6 }}>
                    {duplicate.listed && <Pressable onPress={() => nav.navigate('Vendor', { id: duplicate.id })} hitSlop={6}><Text style={{ fontWeight: '800', textDecorationLine: 'underline', color: C.warnInk }}>Open it</Text></Pressable>}
                    <Pressable onPress={() => { setDupOk(true); setErrors((x) => ({ ...x, dup: '' })) }} hitSlop={6}><Text style={{ fontWeight: '800', textDecorationLine: 'underline', color: C.warnInk }}>It's a different stall</Text></Pressable>
                  </View>
                </View>
              </View>
            )}
          </Field>
          <Field label="Food category *">
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {CATEGORIES.map((c) => <Chip key={c.id} label={c.label} icon={<Text>{c.glyph}</Text>} active={category === c.id} onPress={() => setCategory(c.id)} />)}
            </View>
            {err('category')}
          </Field>
          <Field label="Locality *">
            <Pressable onPress={() => setLocSheet(true)} accessibilityRole="button" accessibilityLabel={`Locality, ${localityId ? LOCALITIES.find((l) => l.id === localityId)?.name : 'not selected'}`} style={[input, { flexDirection: 'row', alignItems: 'center' }]}>
              <Text style={{ flex: 1, fontSize: 16, color: localityId ? C.ink : C.faint }}>{localityId ? LOCALITIES.find((l) => l.id === localityId)?.name : 'Select locality'}</Text>
              <ChevronDown size={18} color={C.muted} />
            </Pressable>
            {err('locality')}
          </Field>
          <Field label="Address or landmark *">
            <TextInput value={address} onChangeText={setAddress} placeholder="e.g. Opposite the bus stop, 4th Cross" placeholderTextColor={C.faint} accessibilityLabel="Address or landmark" style={input} />
            {err('address')}
          </Field>
          <Field label="Popular food item *">
            <TextInput value={dish} onChangeText={setDish} placeholder="e.g. Masala Puri" placeholderTextColor={C.faint} accessibilityLabel="Popular food item" style={input} />
            {err('dish')}
          </Field>
          <Field label="Photo (optional)">
            {photo ? (
              <View style={{ width: 120, height: 120 }}>
                <Image source={{ uri: photo }} style={{ width: 120, height: 120, borderRadius: 12 }} accessibilityLabel="Stall photo preview" />
                <Pressable onPress={() => setPhoto(null)} accessibilityLabel="Remove photo" style={{ position: 'absolute', top: -8, right: -8, width: 32, height: 32, borderRadius: 16, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}><X size={16} color="#fff" /></Pressable>
              </View>
            ) : (
              <Btn variant="outline" title="Add a photo of the stall" icon={<Camera size={18} color={C.ink} />} onPress={() => setPhotoSheet(true)} style={{ alignSelf: 'flex-start' }} />
            )}
            {!!photoErr && <Text style={{ color: C.errorText, fontWeight: '700', marginTop: 5 }}>{photoErr}</Text>}
          </Field>
        </Card>
        <View style={{ flexDirection: 'row', gap: 6 }}><Check size={14} color={C.faint} /><Text style={[font.tiny, { flex: 1 }]}>Suggestions stay “pending” and don't appear in discovery until verified.</Text></View>
      </ScrollView>
      <View style={{ paddingHorizontal: 20, paddingVertical: 10, borderTopWidth: 1, borderTopColor: C.line }}>
        <Btn big title={status === 'submitting' ? 'Sending…' : 'Submit suggestion'} loading={status === 'submitting'} onPress={submit} />
      </View>

      <Sheet open={locSheet} onClose={() => setLocSheet(false)} title="Select locality">
        <View style={{ gap: 8 }}>
          {LOCALITIES.map((l) => (
            <Pressable key={l.id} onPress={() => { setLocalityId(l.id); setLocSheet(false) }} accessibilityRole="button" accessibilityLabel={l.name} style={{ minHeight: 50, justifyContent: 'center', paddingHorizontal: 14, borderRadius: R.md, borderWidth: 1.5, borderColor: localityId === l.id ? C.brand : C.line, backgroundColor: localityId === l.id ? C.cream : '#fff' }}>
              <Text style={{ fontWeight: '700', fontSize: 15 }}>{l.name}</Text>
            </Pressable>
          ))}
        </View>
      </Sheet>
      <Sheet open={photoSheet} onClose={() => setPhotoSheet(false)} title="Add a photo">
        <View style={{ gap: 10 }}>
          {(isWeb ? ['library'] as const : ['camera', 'library'] as const).map((src) => (
            <Btn key={src} variant={src === 'camera' ? 'dark' : 'outline'} title={src === 'camera' ? 'Take a photo' : isWeb ? 'Upload a photo' : 'Choose from gallery'} icon={src === 'camera' ? <Camera size={18} color="#fff" /> : <ImagePlus size={18} color={C.ink} />}
              onPress={async () => {
                setPhotoSheet(false); setPhotoErr(null)
                try { const p = await pickPhoto(src); if (p) setPhoto(p) } catch (e) { setPhotoErr(e instanceof PhotoError ? e.message : 'Something went wrong adding that photo.') }
              }} />
          ))}
        </View>
      </Sheet>
    </KeyboardAvoidingView>
  )
}

const input = { minHeight: 50, borderWidth: 1.5, borderColor: C.line, borderRadius: R.md, paddingHorizontal: 14, fontSize: 16, color: C.ink, backgroundColor: '#fff' } as const

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <View><Text style={[font.h3, { fontSize: 15, marginBottom: 8 }]}>{label}</Text>{children}</View>
}
