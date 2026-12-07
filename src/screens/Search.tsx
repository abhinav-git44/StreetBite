import { useRoute, type RouteProp } from '@react-navigation/native'
import { Clock, MapPin, Search as SearchIcon, SlidersHorizontal, Store, UtensilsCrossed, X } from '../components/icons'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { FlatList, Keyboard, Pressable, ScrollView, View, type TextInputInstance } from 'react-native'
import { Text, TextInput } from '../components/Text'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { VendorRowItem } from '../components/VendorCard'
import { Btn, Chip, Empty, Sheet } from '../components/ui'
import { CATEGORIES, LOCALITIES } from '../data/seed'
import { useVendorRows, type VendorRow } from '../lib/hooks'
import { categoryOf, localityOf, priceBand } from '../lib/ratings'
import { setState, track, useStore } from '../lib/store'
import { useNav, type TabParams } from '../nav'
import { C, R, font } from '../theme'

type Sort = 'rating' | 'nearest' | 'reviews' | 'popular'
interface Filters { minRating: number; price: number[]; category: string | null; maxKm: number | null; popularOnly: boolean }
const EMPTY: Filters = { minRating: 0, price: [], category: null, maxKm: null, popularOnly: false }
const SORTS: { id: Sort; label: string }[] = [
  { id: 'rating', label: 'Highest rated' }, { id: 'nearest', label: 'Nearest' },
  { id: 'reviews', label: 'Most reviewed' }, { id: 'popular', label: 'Popular now' },
]

function matches(r: VendorRow, q: string) {
  const t = q.toLowerCase().trim()
  if (!t) return true
  const v = r.vendor
  const hay = [v.name, categoryOf(v.category).label, localityOf(v.localityId).name, ...v.dishes.map((d) => d.name)].join(' | ').toLowerCase()
  return t.split(/\s+/).every((w) => hay.includes(w))
}

export function SearchScreen() {
  const nav = useNav()
  const insets = useSafeAreaInsets()
  const route = useRoute<RouteProp<TabParams, 'Search'>>()
  const rows = useVendorRows()
  const recentSearches = useStore((s) => s.recentSearches)
  const [q, setQ] = useState('')
  const [focus, setFocus] = useState(false)
  const [sort, setSort] = useState<Sort>('rating')
  const [f, setF] = useState<Filters>(EMPTY)
  const [draft, setDraft] = useState<Filters>(EMPTY)
  const [sheet, setSheet] = useState(false)
  const input = useRef<TextInputInstance>(null)

  // presets from Home (category chip, "See all")
  useEffect(() => {
    const p = route.params
    if (!p?.nonce) return
    setQ(p.q ?? '')
    setF({ ...EMPTY, category: p.category ?? null })
    setSort((p.sort as Sort) ?? 'rating')
    if (!p.category && !p.sort) setTimeout(() => input.current?.focus(), 250)
  }, [route.params?.nonce]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!q.trim()) return
    const t = setTimeout(() => track('search_performed', { q: q.trim().slice(0, 40) }), 800)
    return () => clearTimeout(t)
  }, [q])

  const suggestions = useMemo(() => {
    const t = q.toLowerCase().trim()
    if (!t) return []
    const out: { kind: 'dish' | 'category' | 'locality' | 'vendor'; label: string; id?: string }[] = []
    CATEGORIES.filter((c) => c.label.toLowerCase().includes(t)).forEach((c) => out.push({ kind: 'category', label: c.label, id: c.id }))
    LOCALITIES.filter((l) => l.name.toLowerCase().includes(t)).forEach((l) => out.push({ kind: 'locality', label: l.name }))
    const dishes = new Set<string>()
    rows.forEach((r) => r.vendor.dishes.forEach((d) => d.name.toLowerCase().includes(t) && dishes.add(d.name)))
    ;[...dishes].slice(0, 4).forEach((d) => out.push({ kind: 'dish', label: d }))
    rows.filter((r) => r.vendor.name.toLowerCase().includes(t)).slice(0, 4).forEach((r) => out.push({ kind: 'vendor', label: r.vendor.name, id: r.vendor.id }))
    return out.slice(0, 8)
  }, [q, rows])

  const results = useMemo(() => {
    let rs = rows.filter((r) => matches(r, q))
    if (f.category) rs = rs.filter((r) => r.vendor.category === f.category)
    if (f.minRating) rs = rs.filter((r) => r.stats.count > 0 && r.stats.avg >= f.minRating)
    if (f.price.length) rs = rs.filter((r) => f.price.includes(priceBand(r.stats.avgPrice).band))
    if (f.maxKm) rs = rs.filter((r) => r.km <= f.maxKm!)
    if (f.popularOnly) rs = rs.filter((r) => r.stats.count >= 6)
    const by: Record<Sort, (a: VendorRow, b: VendorRow) => number> = {
      rating: (a, b) => b.stats.rankScore - a.stats.rankScore,
      nearest: (a, b) => a.km - b.km,
      reviews: (a, b) => b.stats.count - a.stats.count,
      popular: (a, b) => b.stats.recent14 - a.stats.recent14 || b.stats.count - a.stats.count,
    }
    return [...rs].sort(by[sort])
  }, [rows, q, f, sort])

  const activeCount = (f.minRating ? 1 : 0) + (f.price.length ? 1 : 0) + (f.category ? 1 : 0) + (f.maxKm ? 1 : 0) + (f.popularOnly ? 1 : 0)
  const commit = (term: string) => {
    setQ(term)
    setFocus(false)
    Keyboard.dismiss()
    if (term.trim()) setState((s) => ({ ...s, recentSearches: [term.trim(), ...s.recentSearches.filter((x) => x !== term.trim())].slice(0, 6) }))
  }
  const apply = (nf: Filters) => { setF(nf); track('filter_applied', { count: (nf.minRating ? 1 : 0) + nf.price.length + (nf.category ? 1 : 0) + (nf.maxKm ? 1 : 0) + (nf.popularOnly ? 1 : 0) }) }
  const clearAll = () => { setF(EMPTY); setQ('') }
  const showSugg = focus && (q ? suggestions.length > 0 : recentSearches.length > 0)

  const header = (
    <View>
      <Text style={[font.h1, { paddingHorizontal: 20, marginBottom: 12 }]} accessibilityRole="header">Search</Text>
      <View style={{ marginHorizontal: 20, flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: R.md, borderWidth: 1.5, borderColor: focus ? C.brand : C.line, height: 52, paddingLeft: 14 }}>
        <SearchIcon size={20} color={C.muted} />
        <TextInput
          ref={input}
          value={q}
          onChangeText={(t) => { setQ(t); setFocus(true) }}
          onFocus={() => setFocus(true)}
          onBlur={() => setTimeout(() => setFocus(false), 150)}
          onSubmitEditing={() => commit(q)}
          placeholder="Vendor, dish, category or area"
          placeholderTextColor={C.faint}
          returnKeyType="search"
          accessibilityLabel="Search vendors"
          style={{ flex: 1, fontSize: 16, color: C.ink, paddingHorizontal: 10, height: '100%' }}
        />
        {q.length > 0 && (
          <Pressable onPress={() => { setQ(''); input.current?.focus() }} accessibilityRole="button" accessibilityLabel="Clear search" style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}><X size={18} color={C.ink} /></Pressable>
        )}
      </View>

      {showSugg && (
        <View style={{ marginHorizontal: 20, marginTop: 8, backgroundColor: '#fff', borderRadius: R.lg, borderWidth: 1, borderColor: C.line, overflow: 'hidden' }}>
          {!q && <Text style={[font.tiny, { fontWeight: '800', paddingHorizontal: 20, paddingTop: 10 }]}>RECENT SEARCHES</Text>}
          {(q ? suggestions : recentSearches.map((label) => ({ kind: 'recent' as const, label, id: undefined }))).map((s, i) => (
            <Pressable
              key={i}
              accessibilityRole="button"
              accessibilityLabel={`${s.label}${s.kind !== 'recent' ? `, ${s.kind}` : ''}`}
              onPress={() => {
                if (s.kind === 'vendor') { Keyboard.dismiss(); nav.navigate('Vendor', { id: s.id! }) }
                else if (s.kind === 'category') { apply({ ...f, category: s.id! }); commit('') }
                else commit(s.label)
              }}
              style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, paddingHorizontal: 20, backgroundColor: pressed ? C.soft : '#fff' })}
            >
              {s.kind === 'vendor' ? <Store size={16} color={C.ink} /> : s.kind === 'locality' ? <MapPin size={16} color={C.ink} /> : s.kind === 'recent' ? <Clock size={16} color={C.ink} /> : <UtensilsCrossed size={16} color={C.ink} />}
              <Text style={{ flex: 1, fontWeight: '700', fontSize: 15 }}>{s.label}</Text>
              <Text style={font.tiny}>{s.kind === 'recent' ? '' : s.kind}</Text>
            </Pressable>
          ))}
        </View>
      )}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8, marginTop: 12 }} keyboardShouldPersistTaps="handled">
        <Chip label={`Filters${activeCount ? ` · ${activeCount}` : ''}`} active={activeCount > 0} onPress={() => { setDraft(f); setSheet(true) }} icon={<SlidersHorizontal size={15} color={activeCount ? '#fff' : C.ink} />} />
        {SORTS.map((s) => <Chip key={s.id} tone="navy" label={s.label} active={sort === s.id} onPress={() => setSort(s.id)} />)}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8, marginTop: 8 }} keyboardShouldPersistTaps="handled">
        <Chip label="All food" active={!f.category} onPress={() => apply({ ...f, category: null })} />
        {CATEGORIES.map((c) => <Chip key={c.id} label={c.label} icon={<Text>{c.glyph}</Text>} active={f.category === c.id} onPress={() => apply({ ...f, category: f.category === c.id ? null : c.id })} />)}
      </ScrollView>

      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginTop: 18, marginBottom: 10 }}>
        <Text style={[font.small, { flex: 1, fontWeight: '700' }]} accessibilityLiveRegion="polite" testID="result-count">
          {results.length} {results.length === 1 ? 'vendor' : 'vendors'}{q ? ` for "${q}"` : ''}
        </Text>
        {(activeCount > 0 || q.length > 0) && (
          <Pressable onPress={clearAll} accessibilityRole="button" hitSlop={8}><Text style={{ color: C.brandText, fontWeight: '700' }}>Clear all</Text></Pressable>
        )}
      </View>
    </View>
  )

  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top + 8 }}>
      <FlatList
        data={results}
        keyExtractor={(r) => r.vendor.id}
        ListHeaderComponent={header}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ paddingBottom: 32 }}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        renderItem={({ item }) => <View style={{ paddingHorizontal: 20 }}><VendorRowItem row={item} onOpen={() => q && commit(q)} /></View>}
        ListEmptyComponent={
          <Empty
            icon={<SearchIcon size={28} color={C.brand} />}
            title="No vendors match"
            body={activeCount ? 'Try removing a filter or widening the distance.' : `Nothing for "${q}" yet. If you know a stall that serves it, add it so others can find it.`}
            action={<>
              <Btn variant="outline" title="Clear search and filters" onPress={clearAll} />
              <Btn variant="dark" title="Suggest a vendor" onPress={() => nav.navigate('Tabs', { screen: 'Add' })} />
            </>}
          />
        }
      />

      <Sheet open={sheet} onClose={() => setSheet(false)} title="Filters">
        <Group label="Minimum rating">
          {[0, 3, 3.5, 4, 4.5].map((n) => <Chip key={n} label={n ? `${n}★ +` : 'Any'} active={draft.minRating === n} onPress={() => setDraft({ ...draft, minRating: n })} />)}
        </Group>
        <Group label="Price (average dish)">
          {[{ b: 1, l: '₹ · under ₹60' }, { b: 2, l: '₹₹ · ₹60–110' }, { b: 3, l: '₹₹₹ · above ₹110' }].map(({ b, l }) => (
            <Chip key={b} label={l} active={draft.price.includes(b)} onPress={() => setDraft({ ...draft, price: draft.price.includes(b) ? draft.price.filter((x) => x !== b) : [...draft.price, b] })} />
          ))}
        </Group>
        <Group label="Distance">
          {[null, 1, 3, 5, 10].map((n) => <Chip key={String(n)} label={n ? `Within ${n} km` : 'Any'} active={draft.maxKm === n} onPress={() => setDraft({ ...draft, maxKm: n })} />)}
        </Group>
        <Group label="Category">
          <Chip label="All" active={!draft.category} onPress={() => setDraft({ ...draft, category: null })} />
          {CATEGORIES.map((c) => <Chip key={c.id} label={c.label} active={draft.category === c.id} onPress={() => setDraft({ ...draft, category: c.id })} />)}
        </Group>
        <Group label="Popularity">
          <Chip label="Well reviewed (6+ reviews)" active={draft.popularOnly} onPress={() => setDraft({ ...draft, popularOnly: !draft.popularOnly })} />
        </Group>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 22 }}>
          <Btn variant="outline" title="Reset" style={{ flex: 1 }} onPress={() => setDraft(EMPTY)} />
          <Btn title="Show results" style={{ flex: 2 }} onPress={() => { apply(draft); setSheet(false) }} />
        </View>
      </Sheet>
    </View>
  )
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={{ marginTop: 16 }}>
      <Text style={[font.h3, { fontSize: 14, marginBottom: 8 }]}>{label}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{children}</View>
    </View>
  )
}
