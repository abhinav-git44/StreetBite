import { ChevronDown, Flame, Info, MapPin, Plus, Search, SlidersHorizontal, Sparkles, X } from '../components/icons'
import { useMemo, useState, type ReactNode } from 'react'
import { Pressable, ScrollView, View } from 'react-native'
import { Text } from '../components/Text'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Wordmark } from '../components/Logo'
import { VendorTile } from '../components/VendorCard'
import { Sheet, haptic } from '../components/ui'
import { CATEGORIES, LOCALITIES } from '../data/seed'
import { useVendorRows, type VendorRow } from '../lib/hooks'
import { localityOf, timeAgo } from '../lib/ratings'
import { setState, track, useStore } from '../lib/store'
import { useNav } from '../nav'
import { C, R, font, shadow } from '../theme'

function Section({ title, sub, action, children }: { title: string; sub?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <View style={{ marginTop: 24 }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 20, marginBottom: 12, gap: 10 }}>
        <View style={{ flex: 1 }}>
          <Text style={font.h2} accessibilityRole="header">{title}</Text>
          {sub && <Text style={font.small}>{sub}</Text>}
        </View>
        {action}
      </View>
      {children}
    </View>
  )
}

function Rail({ rows }: { rows: VendorRow[] }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 12, paddingBottom: 8, paddingTop: 2 }} decelerationRate="fast" snapToInterval={264}>
      {rows.map((r) => <VendorTile key={r.vendor.id} row={r} />)}
    </ScrollView>
  )
}

export function Home() {
  const nav = useNav()
  const insets = useSafeAreaInsets()
  const rows = useVendorRows()
  const localityId = useStore((s) => s.localityId) ?? 'jayanagar'
  const coords = useStore((s) => s.coords)
  const saved = useStore((s) => s.saved)
  const myReviews = useStore((s) => s.myReviews)
  const [pickArea, setPickArea] = useState(false)
  const tipDismissed = useStore((s) => s.tipDismissed)

  const openSearch = (p: { q?: string; category?: string; sort?: string } = {}) =>
    nav.navigate('Tabs', { screen: 'Search', params: { ...p, nonce: Date.now() } })

  const d = useMemo(() => {
    const near = [...rows].sort((a, b) => a.km - b.km).slice(0, 8)
    const top = rows.filter((r) => !r.stats.isNew).sort((a, b) => b.stats.rankScore - a.stats.rankScore).slice(0, 8)
    const popular = [...rows].sort((a, b) => b.stats.count - a.stats.count).slice(0, 8)
    const recently = rows.filter((r) => r.stats.lastReviewAt).sort((a, b) => (b.stats.lastReviewAt! > a.stats.lastReviewAt! ? 1 : -1)).slice(0, 5)
    const trendingVendors = rows.filter((r) => r.stats.recent14 > 0).sort((a, b) => b.stats.recent14 - a.stats.recent14 || b.stats.rankScore - a.stats.rankScore).slice(0, 8)
    const fresh = rows.filter((r) => r.stats.count < 3).sort((a, b) => a.km - b.km).slice(0, 8)
    const catCount = new Map<string, number>()
    rows.forEach((r) => catCount.set(r.vendor.category, (catCount.get(r.vendor.category) ?? 0) + r.stats.recent14))
    const trending = [...catCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4)
    const liked = new Set<string>()
    saved.forEach((id) => { const r = rows.find((x) => x.vendor.id === id); if (r) liked.add(r.vendor.category) })
    myReviews.filter((r) => r.overall >= 4).forEach((rv) => { const r = rows.find((x) => x.vendor.id === rv.vendorId); if (r) liked.add(r.vendor.category) })
    const taken = new Set([...saved, ...myReviews.map((r) => r.vendorId)])
    const recommended = liked.size ? rows.filter((r) => liked.has(r.vendor.category) && !taken.has(r.vendor.id)).sort((a, b) => b.stats.rankScore - a.stats.rankScore).slice(0, 8) : []
    return { near, top, popular, recently, fresh, trending, trendingVendors, recommended, liked }
  }, [rows, saved, myReviews])

  const SeeAll = ({ sort }: { sort: string }) => (
    <Pressable onPress={() => openSearch({ sort })} hitSlop={8} accessibilityRole="button" accessibilityLabel="See all">
      <Text style={{ color: C.brandText, fontWeight: '700', fontSize: 14 }}>See all</Text>
    </Pressable>
  )
  const areaName = localityOf(localityId).name

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
        <View style={{ backgroundColor: C.navy, paddingTop: insets.top + 12, paddingBottom: 22, paddingHorizontal: 20, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 }}>
          <Wordmark light size={24} />
          <Pressable onPress={() => setPickArea(true)} accessibilityRole="button" accessibilityLabel={`Change area, currently ${areaName}`} style={{ marginTop: 14, flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 36 }}>
            <MapPin size={16} color={C.brand} />
            <Text style={{ color: 'rgba(255,255,255,0.85)', fontWeight: '700', fontSize: 14 }}>{coords ? `Near you · ${areaName}` : areaName}, Bengaluru</Text>
            <ChevronDown size={16} color="rgba(255,255,255,0.85)" />
          </Pressable>
          <Text style={[font.h1, { marginTop: 4, color: '#fff' }]}>What are you craving today?</Text>
          <Pressable onPress={() => openSearch()} accessibilityRole="search" accessibilityLabel="Search vendors" style={{ marginTop: 14, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff', borderRadius: R.md, height: 52, paddingHorizontal: 16 }}>
            <Search size={20} color={C.ink} />
            <Text style={{ color: C.muted, fontSize: 14, fontWeight: '500', flex: 1 }}>Search food, stalls or localities</Text>
            <SlidersHorizontal size={18} color={C.ink} />
          </Pressable>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 16, marginHorizontal: -16 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 6 }}>
            {CATEGORIES.map((c) => (
              <Pressable key={c.id} onPress={() => { haptic(); track('filter_applied', { from: 'home_chip', category: c.id }); openSearch({ category: c.id }) }} accessibilityRole="button" accessibilityLabel={c.label} style={{ width: 74, alignItems: 'center', gap: 6 }}>
                <View style={{ width: 56, height: 56, borderRadius: 16, backgroundColor: c.colors[0], alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 26 }}>{c.glyph}</Text></View>
                <Text style={{ color: 'rgba(255,255,255,0.92)', fontSize: 12, fontWeight: '600', textAlign: 'center' }} numberOfLines={2}>{c.label}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        <Section title="Nearby" sub={`Closest to ${coords ? 'your location' : areaName}`} action={<SeeAll sort="nearest" />}><Rail rows={d.near} /></Section>

        {!tipDismissed && (
          <View style={{ marginHorizontal: 20, marginTop: 16, backgroundColor: '#fff', borderRadius: R.lg, padding: 16 }} accessibilityLabel="How StreetBite works">
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
              <Sparkles size={18} color={C.brand} />
              <Text style={[font.h3, { flex: 1, marginLeft: 8 }]}>New here? Three steps</Text>
              <Pressable onPress={() => setState((s) => ({ ...s, tipDismissed: true }))} accessibilityRole="button" accessibilityLabel="Dismiss tips" hitSlop={10} style={{ width: 36, height: 36, alignItems: 'center', justifyContent: 'center' }}><X size={18} color={C.muted} /></Pressable>
            </View>
            {[
              ['1', 'Pick a stall nearby', 'or search for what you\'re craving'],
              ['2', 'Check taste, hygiene and value', 'from people who ate there'],
              ['3', 'Rate it after you eat', 'it takes about 30 seconds'],
            ].map(([n, t, sub]) => (
              <View key={n} style={{ flexDirection: 'row', gap: 12, alignItems: 'center', paddingVertical: 5 }}>
                <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: C.peach, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontWeight: '800', color: C.brandText }}>{n}</Text></View>
                <Text style={{ flex: 1, fontSize: 14, color: C.ink }}><Text style={{ fontWeight: '800' }}>{t}</Text> <Text style={{ color: C.sub }}>{sub}</Text></Text>
              </View>
            ))}
          </View>
        )}

        <Pressable onPress={() => nav.navigate('About')} style={{ marginHorizontal: 20, marginTop: 16, flexDirection: 'row', gap: 10, backgroundColor: C.infoBg, borderRadius: R.md, padding: 12 }} accessibilityRole="button">
          <Info size={16} color={C.info} style={{ marginTop: 2 }} />
          <Text style={{ flex: 1, fontSize: 12, fontWeight: '500', color: C.ink, lineHeight: 18 }}>
            <Text style={{ fontWeight: '800' }}>Prototype with demo content.</Text> Vendors, locations and seeded reviews are fictional and marked "Demo". Your reviews stay on this device. <Text style={{ fontWeight: '800', textDecorationLine: 'underline' }}>How this works</Text>
          </Text>
        </Pressable>


        {d.recommended.length > 0 && (
          <Section title="Recommended for you" sub={`Because you liked ${[...d.liked].slice(0, 2).map((c) => CATEGORIES.find((x) => x.id === c)!.label).join(' and ')}`}>
            <Rail rows={d.recommended} />
          </Section>
        )}

        <Section title="Top rated" sub="Confidence-adjusted · needs 3+ ratings" action={<SeeAll sort="rating" />}><Rail rows={d.top} /></Section>

        {d.trendingVendors.length > 0 && (
          <Section title="Trending this week" sub="Most new reviews in the last 14 days" action={<SeeAll sort="popular" />}><Rail rows={d.trendingVendors} /></Section>
        )}

        <Section title="Trending categories" sub="Most reviewed in the last 14 days">
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: 20 }}>
            {d.trending.map(([id, n], i) => {
              const c = CATEGORIES.find((x) => x.id === id)!
              return (
                <Pressable key={id} onPress={() => openSearch({ category: id })} accessibilityRole="button" accessibilityLabel={`${c.label}, trending number ${i + 1}`} style={{ width: '48%', flexGrow: 1, height: 96, borderRadius: R.lg, overflow: 'hidden', backgroundColor: c.colors[1], padding: 13 }}>
                  <View style={{ position: 'absolute', right: -6, bottom: -10 }}><Text style={{ fontSize: 58 }}>{c.glyph}</Text></View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}><Flame size={13} color="#fff" /><Text style={{ color: '#fff', fontSize: 12, fontWeight: '800' }}>#{i + 1}</Text></View>
                  <Text style={{ color: '#fff', fontSize: 18, fontWeight: '800', marginTop: 2 }}>{c.label}</Text>
                  <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 12 }}>{n} new reviews</Text>
                </Pressable>
              )
            })}
          </View>
        </Section>

        <Section title="Popular" sub="Most reviewed overall" action={<SeeAll sort="reviews" />}><Rail rows={d.popular} /></Section>

        <Section title="Recently reviewed">
          <View style={{ paddingHorizontal: 20, gap: 8 }}>
            {d.recently.map((r) => {
              const c = CATEGORIES.find((x) => x.id === r.vendor.category)!
              return (
                <Pressable key={r.vendor.id} onPress={() => nav.navigate('Vendor', { id: r.vendor.id })} accessibilityRole="button" style={[{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff', borderRadius: R.md, padding: 12 }, shadow]}>
                  <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: c.colors[0], alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 22 }}>{c.glyph}</Text></View>
                  <View style={{ flex: 1 }}>
                    <Text style={font.h3} numberOfLines={1}>{r.vendor.name}</Text>
                    <Text style={font.small} numberOfLines={1}>{localityOf(r.vendor.localityId).name} · reviewed {timeAgo(r.stats.lastReviewAt!)}</Text>
                  </View>
                </Pressable>
              )
            })}
          </View>
        </Section>

        <Section title="New and waiting for ratings" sub="Be the first: these have fewer than 3 reviews"><Rail rows={d.fresh} /></Section>

        <View style={{ margin: 16, marginTop: 30, backgroundColor: '#fff', borderRadius: R.xl, padding: 20, gap: 12 }}>
          <Text style={font.h2}>Know a stall we're missing?</Text>
          <Text style={font.small}>Most great street food isn't on any map. Add it in under a minute.</Text>
          <Pressable onPress={() => nav.navigate('Tabs', { screen: 'Add' })} accessibilityRole="button" style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.navy, borderRadius: R.md, minHeight: 46, paddingHorizontal: 20 }}>
            <Plus size={18} color="#fff" /><Text style={{ color: '#fff', fontWeight: '700', fontSize: 14 }}>Suggest a vendor</Text>
          </Pressable>
        </View>
      </ScrollView>

      <Sheet open={pickArea} onClose={() => setPickArea(false)} title="Change area">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {LOCALITIES.map((l) => {
            const on = l.id === localityId && !coords
            return (
              <Pressable
                key={l.id}
                accessibilityRole="button"
                accessibilityLabel={l.name}
                onPress={() => { haptic(); setState((s) => ({ ...s, localityId: l.id, coords: null })); track('location_selected', { localityId: l.id, method: 'manual' }); setPickArea(false) }}
                style={{ width: '48%', flexGrow: 1, minHeight: 50, justifyContent: 'center', paddingHorizontal: 14, borderRadius: R.md, borderWidth: 1.5, borderColor: on ? C.brand : C.line, backgroundColor: on ? C.cream : '#fff' }}
              >
                <Text style={{ fontWeight: '700', fontSize: 15 }}>{l.name}</Text>
              </Pressable>
            )
          })}
        </View>
      </Sheet>
    </View>
  )
}
