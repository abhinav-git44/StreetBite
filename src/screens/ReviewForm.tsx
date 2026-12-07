import { useRoute, type RouteProp } from '@react-navigation/native'
import { AlertCircle, Camera, Check, CheckCircle2, ImagePlus, Trash2, WifiOff, X } from '../components/icons'
import { useEffect, useRef, useState } from 'react'
import { ActivityIndicator, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native'
import { Text, TextInput } from '../components/Text'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Btn, Card, Chip, Empty, Header, Sheet, StarInput, Stars, haptic } from '../components/ui'
import type { Dimension, Review } from '../data/types'
import { PhotoError, pickPhoto } from '../lib/image'
import { isWeb } from '../lib/device'
import { computeStats, DIMENSIONS, vendorById } from '../lib/ratings'
import { allReviews, fakeRequest, getState, setState, track, uid, useStore } from '../lib/store'
import { useNav, type RootParams } from '../nav'
import { C, R, font } from '../theme'

const MIN_TEXT = 10

/** Shows which parts of the review are filled. Only the overall rating is required. */
function Progress({ items }: { items: { label: string; done: boolean; required?: boolean }[] }) {
  const n = items.filter((i) => i.done).length
  return (
    <View accessibilityLabel={`Review progress: ${n} of ${items.length} parts added. Only the overall rating is required.`} style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', gap: 4 }}>
        {items.map((i) => <View key={i.label} style={{ flex: 1, height: 5, borderRadius: 3, backgroundColor: i.done ? C.brand : C.line }} />)}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {items.map((i) => (
          <View key={i.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99, backgroundColor: i.done ? C.cream : '#fff', borderWidth: 1, borderColor: i.done ? C.brand : C.line }}>
            {i.done && <Check size={12} color={C.brandDark} />}
            <Text style={{ fontSize: 12, fontWeight: '700', color: i.done ? C.brandDark : C.muted }}>{i.label}{i.required ? ' *' : ''}</Text>
          </View>
        ))}
      </View>
      <Text style={font.tiny}>* Only the overall rating is required. Everything else makes your review more useful.</Text>
    </View>
  )
}

/** After submitting, show the recalculated score so the effect of the review is visible. */
function NewRating({ vendorId }: { vendorId: string }) {
  const myReviews = useStore((s) => s.myReviews)
  const reports = useStore((s) => s.reports)
  const v = vendorById(vendorId)
  if (!v) return null
  const st = computeStats(v, allReviews(), new Set(reports.map((r) => r.reviewId)))
  void myReviews
  return (
    <View testID="new-rating" style={{ marginTop: 18, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff', borderRadius: R.lg, paddingHorizontal: 18, paddingVertical: 14 }}>
      <Text style={{ fontSize: 32, fontWeight: '800', color: C.ink }}>{st.avg.toFixed(1)}</Text>
      <View>
        <Stars value={st.avg} size={14} />
        <Text style={font.small}>New average from {st.count} {st.count === 1 ? 'rating' : 'ratings'}</Text>
      </View>
    </View>
  )
}
const MAX_TEXT = 500

export function ReviewForm() {
  const nav = useNav()
  const insets = useSafeAreaInsets()
  const { id } = useRoute<RouteProp<RootParams, 'Review'>>().params
  const vendor = vendorById(id)
  const existing = useStore((s) => s.myReviews.find((r) => r.vendorId === id))
  const userName = useStore((s) => s.user.name)
  const wasEditing = useRef(!!existing).current
  const [overall, setOverall] = useState(existing?.overall ?? 0)
  const [dims, setDims] = useState<Partial<Record<Dimension, number>>>(existing?.dims ?? {})
  const [dish, setDish] = useState<string | null>(existing?.dish ?? null)
  const [text, setText] = useState(existing?.text ?? '')
  const [photo, setPhoto] = useState<string | null>(existing?.photo ?? null)
  const [photoErr, setPhotoErr] = useState<string | null>(null)
  const [photoBusy, setPhotoBusy] = useState(false)
  const [photoSheet, setPhotoSheet] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<'idle' | 'submitting' | 'offline' | 'done'>('idle')
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => { if (vendor) track('review_started', { vendorId: vendor.id, editing: wasEditing }) }, []) // eslint-disable-line react-hooks/exhaustive-deps

  if (!vendor) return <Empty icon={<AlertCircle color={C.brand} />} title="Vendor not found" body="We couldn't find this vendor." />

  const validate = () => {
    const e: Record<string, string> = {}
    const t = text.trim()
    if (!overall) e.overall = 'Please choose an overall star rating.'
    if (t && t.length < MIN_TEXT) e.text = `Add a little more detail (at least ${MIN_TEXT} characters) or leave it empty.`
    if (t.length > MAX_TEXT) e.text = `Keep it under ${MAX_TEXT} characters.`
    if (/(https?:\/\/|www\.)/i.test(t)) e.text = 'Links aren’t allowed in reviews.'
    if (/(\d[\s-]?){10,}/.test(t)) e.text = 'Please don’t include phone numbers in reviews.'
    setErrors(e)
    if (e.overall || e.text) haptic('warn')
    return !e.overall && !e.text
  }

  const getPhoto = async (src: 'camera' | 'library') => {
    setPhotoSheet(false)
    setPhotoErr(null)
    setPhotoBusy(true)
    try {
      const p = await pickPhoto(src)
      if (p) setPhoto(p)
    } catch (err) {
      setPhotoErr(err instanceof PhotoError ? err.message : 'Something went wrong adding that photo.')
    } finally {
      setPhotoBusy(false)
    }
  }

  const submit = async () => {
    if (status === 'submitting' || !validate()) return
    setStatus('submitting')
    try {
      await fakeRequest(() => {
        const prev = getState().myReviews.find((r) => r.vendorId === id)
        const now = new Date().toISOString()
        const review: Review = {
          id: prev?.id ?? `u-${uid()}`, vendorId: id, author: userName || 'Guest foodie', authorId: 'me',
          overall, dims, dish, text: text.trim(), photo, createdAt: prev?.createdAt ?? now, updatedAt: prev ? now : undefined, demo: false,
        }
        setState((st) => ({ ...st, myReviews: [...st.myReviews.filter((r) => r.vendorId !== id), review] }))
      })
      track('review_submitted', { vendorId: id, overall, dims: Object.keys(dims).length, hasText: !!text.trim(), hasPhoto: !!photo, edit: wasEditing })
      haptic('success')
      setStatus('done')
    } catch {
      haptic('warn')
      setStatus('offline')
    }
  }

  if (status === 'done')
    return (
      <View style={{ flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <View style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: C.okBg, alignItems: 'center', justifyContent: 'center' }}><CheckCircle2 size={46} color={C.ok} /></View>
        <Text style={[font.h1, { marginTop: 18, textAlign: 'center' }]}>{wasEditing ? 'Review updated' : 'Thanks for rating!'}</Text>
        <Text style={[font.small, { fontSize: 15, textAlign: 'center', marginTop: 8, maxWidth: 320 }]}>Your review of <Text style={{ fontWeight: '800', color: C.ink }}>{vendor.name}</Text> is live. A moderator may check it later.</Text>
        <NewRating vendorId={id} />
        <View style={{ marginTop: 26, width: '100%', maxWidth: 320, gap: 8 }}>
          <Btn big title="See it on the vendor page" onPress={() => nav.goBack()} />
          <Btn variant="ghost" title="Find another stall" onPress={() => nav.navigate('Tabs', { screen: 'Home' })} />
        </View>
      </View>
    )

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{ paddingTop: insets.top }}><Header title={wasEditing ? 'Edit your review' : 'Rate this vendor'} onBack={() => nav.goBack()} /></View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24, gap: 14 }} keyboardShouldPersistTaps="handled">
        <Text style={[font.bodyL, { color: C.sub }]}>{vendor.name}</Text>
        <Progress items={[
          { label: 'Overall', done: overall > 0, required: true },
          { label: `Details ${Object.keys(dims).length}/4`, done: Object.keys(dims).length > 0 },
          { label: 'Dish', done: !!dish },
          { label: 'Review', done: text.trim().length >= MIN_TEXT },
          { label: 'Photo', done: !!photo },
        ]} />

        {status === 'offline' && (
          <View accessibilityRole="alert" style={{ flexDirection: 'row', gap: 10, alignItems: 'center', backgroundColor: C.errBg, borderRadius: R.lg, padding: 14 }}>
            <WifiOff size={20} color={C.errInk} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: C.errInk, fontWeight: '800' }}>Couldn't submit. You seem to be offline.</Text>
              <Text style={{ color: C.errInk, fontSize: 13 }}>Your review is still here. Check your connection and retry.</Text>
            </View>
            <Pressable onPress={submit} accessibilityRole="button" hitSlop={8}><Text style={{ color: C.errInk, fontWeight: '800' }}>Retry</Text></Pressable>
          </View>
        )}

        <Card>
          <Text style={font.h3}>Overall experience <Text style={{ color: C.brand }}>*</Text></Text>
          <View style={{ marginTop: 8 }}><StarInput label="Overall rating" value={overall} onChange={(n) => { setOverall(n); setErrors((e) => ({ ...e, overall: '' })) }} /></View>
          {!!errors.overall && <Text accessibilityRole="alert" style={{ color: C.errorText, fontWeight: '700', marginTop: 6 }}>{errors.overall}</Text>}
        </Card>

        <Card>
          <Text style={font.h3}>Rate the details <Text style={{ color: C.faint, fontWeight: '600', fontSize: 13 }}>optional</Text></Text>
          <View style={{ gap: 14, marginTop: 10 }}>
            {DIMENSIONS.map((d) => (
              <View key={d.id}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={{ flex: 1, fontWeight: '700', fontSize: 15 }}>{d.label}</Text>
                  {!!dims[d.id as Dimension] && <Pressable onPress={() => setDims((x) => { const n = { ...x }; delete n[d.id as Dimension]; return n })} hitSlop={8}><Text style={font.small}>Clear</Text></Pressable>}
                </View>
                <Text style={font.tiny}>{d.hint}{d.id === 'hygiene' ? '. Your opinion, not an inspection' : ''}</Text>
                <StarInput size={28} label={d.label} value={dims[d.id as Dimension] ?? 0} onChange={(n) => setDims((x) => ({ ...x, [d.id]: n }))} />
              </View>
            ))}
          </View>
        </Card>

        <Card>
          <Text style={font.h3}>What did you try?</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
            {vendor.dishes.map((d) => <Chip key={d.name} label={d.name} active={dish === d.name} onPress={() => setDish(dish === d.name ? null : d.name)} />)}
          </View>
        </Card>

        <Card>
          <Text style={font.h3}>Your review <Text style={{ color: C.faint, fontWeight: '600', fontSize: 13 }}>optional</Text></Text>
          <TextInput
            value={text}
            onChangeText={(t) => { setText(t); if (errors.text) setErrors((x) => ({ ...x, text: '' })) }}
            multiline
            maxLength={MAX_TEXT + 50}
            placeholder="What was good? How long was the wait? Anything others should know?"
            placeholderTextColor={C.faint}
            accessibilityLabel="Your review"
            style={{ marginTop: 10, minHeight: 110, borderWidth: 1.5, borderColor: errors.text ? C.error : C.line, borderRadius: R.md, padding: 12, fontSize: 16, color: C.ink, textAlignVertical: 'top' }}
          />
          <View style={{ flexDirection: 'row', marginTop: 4 }}>
            <Text style={{ flex: 1, color: C.errorText, fontWeight: '700', fontSize: 13 }} accessibilityRole={errors.text ? 'alert' : undefined}>{errors.text}</Text>
            <Text style={[font.tiny, text.length > MAX_TEXT && { color: C.errorText }]}>{text.length}/{MAX_TEXT}</Text>
          </View>
        </Card>

        <Card>
          <Text style={font.h3}>Add a photo <Text style={{ color: C.faint, fontWeight: '600', fontSize: 13 }}>optional</Text></Text>
          {photo ? (
            <View style={{ marginTop: 10, width: 150, height: 150 }}>
              <Image source={{ uri: photo }} style={{ width: 150, height: 150, borderRadius: 12 }} accessibilityLabel="Your upload preview" />
              <Pressable onPress={() => setPhoto(null)} accessibilityRole="button" accessibilityLabel="Remove photo" style={{ position: 'absolute', top: -8, right: -8, width: 32, height: 32, borderRadius: 16, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}><X size={16} color="#fff" /></Pressable>
            </View>
          ) : (
            <Pressable onPress={() => setPhotoSheet(true)} disabled={photoBusy} accessibilityRole="button" accessibilityLabel="Add a food photo" style={{ marginTop: 10, height: 120, borderRadius: R.md, borderWidth: 2, borderStyle: 'dashed', borderColor: C.starEmpty, alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              {photoBusy ? <ActivityIndicator color={C.brand} /> : <Camera size={24} color={C.muted} />}
              <Text style={[font.small, { fontWeight: '700' }]}>{photoBusy ? 'Processing photo…' : 'Take or choose a food photo'}</Text>
            </Pressable>
          )}
          {!!photoErr && <Text accessibilityRole="alert" style={{ color: C.errorText, fontWeight: '700', marginTop: 6 }}>{photoErr}</Text>}
        </Card>

        <Text style={[font.tiny, { lineHeight: 16 }]}>By posting you confirm this is your own honest experience. One review per vendor: you can edit it any time. Reviews can be reported and removed by moderators.</Text>
        {wasEditing && (
          <Pressable onPress={() => setConfirmDelete(true)} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44 }}>
            <Trash2 size={16} color="#DC2626" /><Text style={{ color: C.errorText, fontWeight: '800' }}>Delete my review</Text>
          </Pressable>
        )}
      </ScrollView>
      <View style={{ paddingHorizontal: 20, paddingTop: 10, paddingBottom: 10 + insets.bottom, borderTopWidth: 1, borderTopColor: C.line, backgroundColor: C.bg }}>
        <Btn big title={status === 'submitting' ? 'Submitting…' : wasEditing ? 'Update review' : 'Submit review'} loading={status === 'submitting'} onPress={submit} testID="submit-review" />
      </View>

      <Sheet open={photoSheet} onClose={() => setPhotoSheet(false)} title="Add a photo">
        <View style={{ gap: 10 }}>
          {!isWeb && <Btn variant="dark" title="Take a photo" icon={<Camera size={18} color="#fff" />} onPress={() => getPhoto('camera')} />}
          <Btn variant={isWeb ? 'dark' : 'outline'} title={isWeb ? 'Upload a photo' : 'Choose from gallery'} icon={<ImagePlus size={18} color={isWeb ? '#fff' : C.ink} />} onPress={() => getPhoto('library')} />
          {isWeb && <Text style={[font.tiny, { textAlign: 'center' }]}>In the browser preview, photos come from your files. On a phone, the app also opens the camera.</Text>}
        </View>
      </Sheet>
      <Sheet open={confirmDelete} onClose={() => setConfirmDelete(false)} title="Delete your review?">
        <Text style={[font.body, { color: C.sub }]}>This removes your rating and review for {vendor.name}. You can't undo it.</Text>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>
          <Btn variant="outline" title="Cancel" style={{ flex: 1 }} onPress={() => setConfirmDelete(false)} />
          <Btn variant="danger" title="Delete" style={{ flex: 1 }} onPress={() => { setState((s) => ({ ...s, myReviews: s.myReviews.filter((r) => r.vendorId !== id) })); track('review_deleted', { vendorId: id }); setConfirmDelete(false); nav.goBack() }} />
        </View>
      </Sheet>
    </KeyboardAvoidingView>
  )
}
