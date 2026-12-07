import { BarChart3, Bookmark, Camera, ChevronRight, Hourglass, Info, PenLine, RotateCcw, Store, WifiOff } from '../components/icons'
import { useState, type ReactNode } from 'react'
import { Pressable, ScrollView, Switch, View } from 'react-native'
import { Text, TextInput } from '../components/Text'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Btn, Card, Cover, Empty, Sheet, Stars, toast } from '../components/ui'
import { LOCALITIES } from '../data/seed'
import { categoryOf, localityOf, timeAgo, vendorById } from '../lib/ratings'
import { resetDemo, setState, storageAvailable, useStore } from '../lib/store'
import { useNav } from '../nav'
import { C, R, font, shadow } from '../theme'

export function Profile() {
  const nav = useNav()
  const insets = useSafeAreaInsets()
  const user = useStore((s) => s.user)
  const myReviews = useStore((s) => s.myReviews)
  const saved = useStore((s) => s.saved)
  const recent = useStore((s) => s.recent)
  const suggestions = useStore((s) => s.suggestions)
  const offline = useStore((s) => s.simulateOffline)
  const [tab, setTab] = useState<'reviews' | 'suggestions' | 'recent'>('reviews')
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(user.name)
  const [bio, setBio] = useState(user.bio)
  const [nameErr, setNameErr] = useState('')
  const [confirmReset, setConfirmReset] = useState(false)

  const sorted = [...myReviews].sort((a, b) => ((b.updatedAt ?? b.createdAt) > (a.updatedAt ?? a.createdAt) ? 1 : -1))
  const save = () => {
    const n = name.trim()
    if (n.length < 2 || n.length > 30) return setNameErr('Name should be 2–30 characters.')
    setState((s) => ({ ...s, user: { ...s.user, name: n, bio: bio.trim().slice(0, 140) }, myReviews: s.myReviews.map((r) => ({ ...r, author: n })) }))
    setEditing(false)
    toast('Profile updated')
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: insets.top + 8, paddingBottom: 32, gap: 14 }}>
        <Text style={font.h1} accessibilityRole="header">Profile</Text>
        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <View style={{ width: 62, height: 62, borderRadius: 18, backgroundColor: C.brand, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: '#fff', fontSize: 26, fontWeight: '800' }}>{user.name[0]?.toUpperCase()}</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={[font.h2, { fontSize: 20 }]}>{user.name}</Text>
              <Text style={font.small}>Guest · joined {timeAgo(user.joinedAt)}</Text>
              {!!user.bio && <Text style={[font.body, { fontSize: 14, marginTop: 2 }]}>{user.bio}</Text>}
            </View>
            <Btn variant="outline" title="Edit" onPress={() => { setName(user.name); setBio(user.bio); setNameErr(''); setEditing(true) }} style={{ minHeight: 40, paddingHorizontal: 14 }} />
          </View>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 16 }}>
            {[
              { n: myReviews.length, l: 'Reviews', i: <PenLine size={14} color={C.muted} /> },
              { n: myReviews.filter((r) => r.photo).length, l: 'Photos', i: <Camera size={14} color={C.muted} /> },
              { n: saved.length, l: 'Saved', i: <Bookmark size={14} color={C.muted} /> },
              { n: suggestions.length, l: 'Added', i: <Store size={14} color={C.muted} /> },
            ].map((x) => (
              <View key={x.l} style={{ flex: 1, alignItems: 'center', backgroundColor: C.soft, borderRadius: 12, paddingVertical: 12 }}>
                <Text style={{ fontSize: 22, fontWeight: '800' }}>{x.n}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>{x.i}<Text style={font.tiny}>{x.l}</Text></View>
              </View>
            ))}
          </View>
          <Text style={[font.tiny, { marginTop: 10 }]}>No account in this prototype. Your activity is stored on this device only.</Text>
        </Card>

        <View style={{ flexDirection: 'row', backgroundColor: '#fff', borderRadius: R.lg, padding: 4 }} accessibilityRole="tablist">
          {(['reviews', 'suggestions', 'recent'] as const).map((t) => (
            <Pressable key={t} onPress={() => setTab(t)} accessibilityRole="tab" accessibilityState={{ selected: tab === t }} style={{ flex: 1, minHeight: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: tab === t ? C.navy : 'transparent' }}>
              <Text style={{ fontWeight: '700', fontSize: 13, color: tab === t ? '#fff' : C.sub }}>{t === 'reviews' ? 'My reviews' : t === 'suggestions' ? 'Contributions' : 'Recently viewed'}</Text>
            </Pressable>
          ))}
        </View>

        {tab === 'reviews' && (sorted.length === 0 ? (
          <Card><Empty icon={<PenLine size={26} color={C.brand} />} title="No reviews yet" body="Rate a stall you've eaten at. It takes under a minute." action={<Btn title="Find a vendor" onPress={() => nav.navigate('Tabs', { screen: 'Home' })} />} /></Card>
        ) : sorted.map((r) => {
          const v = vendorById(r.vendorId)!
          return (
            <Pressable key={r.id} onPress={() => nav.navigate('Vendor', { id: v.id })} accessibilityRole="button" style={[{ flexDirection: 'row', gap: 12, backgroundColor: '#fff', borderRadius: R.lg, padding: 10, alignItems: 'center' }, shadow]}>
              <View style={{ width: 62, height: 62, borderRadius: 12, overflow: 'hidden' }}><Cover category={v.category} photo={r.photo} /></View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={font.h3}>{v.name}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Stars value={r.overall} size={12} /><Text style={font.tiny}>{timeAgo(r.updatedAt ?? r.createdAt)}</Text></View>
                {!!r.text && <Text style={font.small} numberOfLines={1}>{r.text}</Text>}
                <Text style={font.tiny}>Published · not yet moderated</Text>
              </View>
              <ChevronRight size={18} color={C.faint} />
            </Pressable>
          )
        }))}

        {tab === 'suggestions' && (suggestions.length === 0 ? (
          <Card><Empty icon={<Store size={26} color={C.brand} />} title="No vendors added yet" body="Know a great stall that's missing? Add it for others." action={<Btn title="Suggest a vendor" onPress={() => nav.navigate('Tabs', { screen: 'Add' })} />} /></Card>
        ) : suggestions.map((sg) => (
          <View key={sg.id} style={[{ flexDirection: 'row', gap: 12, backgroundColor: '#fff', borderRadius: R.lg, padding: 10 }, shadow]}>
            <View style={{ width: 62, height: 62, borderRadius: 12, overflow: 'hidden' }}><Cover category={sg.category} photo={sg.photo} /></View>
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={font.h3}>{sg.name}</Text>
              <Text style={font.small} numberOfLines={1}>{categoryOf(sg.category).label} · {LOCALITIES.find((l) => l.id === sg.localityId)?.name} · {sg.dish}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', backgroundColor: C.warnBg, borderRadius: 99, paddingHorizontal: 8, paddingVertical: 3 }}>
                <Hourglass size={11} color="#B45309" /><Text style={{ fontSize: 11, fontWeight: '800', color: C.warnInk }}>Pending verification · {timeAgo(sg.createdAt)}</Text>
              </View>
            </View>
          </View>
        )))}

        {tab === 'recent' && (recent.length === 0 ? (
          <Card><Empty icon={<Store size={26} color={C.brand} />} title="Nothing viewed yet" body="Vendors you open will show up here." /></Card>
        ) : (
          <Card style={{ padding: 4 }}>
            {recent.map((id, i) => { const v = vendorById(id); if (!v) return null; return (
              <Pressable key={id} onPress={() => nav.navigate('Vendor', { id })} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderTopWidth: i ? 1 : 0, borderTopColor: C.soft }}>
                <Text style={{ fontSize: 22, width: 30, textAlign: 'center' }}>{categoryOf(v.category).glyph}</Text>
                <View style={{ flex: 1 }}><Text style={font.h3}>{v.name}</Text><Text style={font.tiny}>{localityOf(v.localityId).name}</Text></View>
                <ChevronRight size={18} color={C.faint} />
              </Pressable>
            )})}
          </Card>
        ))}

        <Card style={{ padding: 6 }}>
          <Text style={[font.tiny, { fontWeight: '800', paddingHorizontal: 12, paddingTop: 8 }]}>PROTOTYPE TOOLS</Text>
          <ToolRow icon={<Info size={18} color={C.ink} />} label="About this prototype & limitations" onPress={() => nav.navigate('About')} />
          <ToolRow icon={<BarChart3 size={18} color={C.ink} />} label="Pilot analytics (event log)" onPress={() => nav.navigate('Analytics')} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, paddingHorizontal: 12 }}>
            <WifiOff size={18} color={C.ink} /><Text style={{ flex: 1, fontWeight: '700', fontSize: 15 }}>Simulate network failure</Text>
            <Switch value={offline} onValueChange={(v) => setState((s) => ({ ...s, simulateOffline: v }))} trackColor={{ true: C.brand, false: C.starEmpty }} thumbColor="#fff" accessibilityLabel="Simulate network failure" />
          </View>
          <ToolRow icon={<RotateCcw size={18} color="#DC2626" />} label="Reset demo data" danger onPress={() => setConfirmReset(true)} />
          {!storageAvailable && <Text style={{ fontSize: 12, color: C.warnInk, padding: 12 }}>Device storage is unavailable, so changes last only until you close the app.</Text>}
        </Card>
        <Text style={[font.tiny, { textAlign: 'center' }]}>StreetBite prototype v1.0 · demo data only</Text>
      </ScrollView>

      <Sheet open={editing} onClose={() => setEditing(false)} title="Edit profile">
        <Text style={[font.h3, { fontSize: 14 }]}>Display name</Text>
        <TextInput value={name} onChangeText={(t) => { setName(t); setNameErr('') }} accessibilityLabel="Display name" style={inp} />
        {!!nameErr && <Text accessibilityRole="alert" style={{ color: C.errorText, fontWeight: '700', marginTop: 4 }}>{nameErr}</Text>}
        <Text style={[font.h3, { fontSize: 14, marginTop: 16 }]}>Short bio</Text>
        <TextInput value={bio} onChangeText={setBio} maxLength={140} multiline placeholder="e.g. Chaat hunter in South Bengaluru" placeholderTextColor={C.faint} accessibilityLabel="Short bio" style={[inp, { minHeight: 80, paddingTop: 12, textAlignVertical: 'top' }]} />
        <Text style={[font.tiny, { textAlign: 'right' }]}>{bio.length}/140</Text>
        <Btn title="Save" onPress={save} style={{ marginTop: 14 }} />
      </Sheet>
      <Sheet open={confirmReset} onClose={() => setConfirmReset(false)} title="Reset demo data?">
        <Text style={[font.body, { color: C.sub }]}>This clears your reviews, saved vendors, suggestions, reports and the event log on this device, and returns to onboarding.</Text>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>
          <Btn variant="outline" title="Cancel" style={{ flex: 1 }} onPress={() => setConfirmReset(false)} />
          <Btn variant="danger" title="Reset" style={{ flex: 1 }} onPress={() => { setConfirmReset(false); resetDemo() }} />
        </View>
      </Sheet>
    </View>
  )
}

const inp = { marginTop: 8, minHeight: 50, borderWidth: 1.5, borderColor: C.line, borderRadius: R.md, paddingHorizontal: 14, fontSize: 16, color: C.ink } as const

function ToolRow({ icon, label, onPress, danger }: { icon: ReactNode; label: string; onPress: () => void; danger?: boolean }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, paddingHorizontal: 12, borderRadius: 12, backgroundColor: pressed ? C.soft : 'transparent' })}>
      {icon}<Text style={{ flex: 1, fontWeight: '700', fontSize: 15, color: danger ? C.errorText : C.ink }}>{label}</Text>{!danger && <ChevronRight size={18} color={C.faint} />}
    </Pressable>
  )
}
