import { Pressable, View } from 'react-native'
import { MapPin, Star } from './icons'
import { Text } from './Text'
import type { VendorRow } from '../lib/hooks'
import { categoryOf, fmtDistance, localityOf, priceRange } from '../lib/ratings'
import { allReviews } from '../lib/store'
import { useNav } from '../nav'
import { C, R, font, shadow } from '../theme'
import { Cover, SaveButton } from './ui'

const firstPhoto = (id: string) => allReviews().find((r) => r.vendorId === id && r.photo)?.photo ?? null
const seedOf = (id: string) => parseInt(id.slice(1), 10)

/** Rating as in the brand guidelines: gold star, bold score, muted review count. Honest about thin data. */
export function RatingLine({ row, onImage = false }: { row: VendorRow; onImage?: boolean }) {
  const { stats } = row
  const wrap = onImage ? { backgroundColor: 'rgba(255,255,255,0.95)', borderRadius: R.sm, paddingHorizontal: 8, paddingVertical: 4, alignSelf: 'flex-start' as const } : { alignSelf: 'flex-start' as const }
  if (stats.count === 0)
    return (
      <View style={[wrap, !onImage && { backgroundColor: C.peach, borderRadius: R.sm, paddingHorizontal: 8, paddingVertical: 3 }]}>
        <Text style={{ fontSize: 12, fontWeight: '700', color: C.brandText }}>New · no ratings yet</Text>
      </View>
    )
  return (
    <View style={[wrap, { flexDirection: 'row', alignItems: 'center', gap: 4 }]}>
      <Star size={15} color={C.gold} fill={C.gold} strokeWidth={0} />
      <Text style={{ fontSize: 14, fontWeight: '800' }}>{stats.avg.toFixed(1)}</Text>
      <Text style={{ fontSize: 12, fontWeight: '500', color: C.sub }}>
        ({stats.count} {stats.count === 1 ? 'review' : 'reviews'}){stats.isNew ? ' · few ratings' : ''}
      </Text>
    </View>
  )
}
/** kept for existing imports */
export const RatingPill = RatingLine

function PopularChip({ dish }: { dish: string }) {
  return (
    <View style={{ alignSelf: 'flex-start', backgroundColor: C.peach, borderRadius: R.sm, paddingHorizontal: 8, paddingVertical: 3, maxWidth: '100%' }}>
      <Text style={{ fontSize: 12, fontWeight: '600', color: C.ink }} numberOfLines={1}>Popular: {dish}</Text>
    </View>
  )
}

export function VendorTile({ row, width = 252 }: { row: VendorRow; width?: number }) {
  const nav = useNav()
  const { vendor: v, km } = row
  return (
    <Pressable
      onPress={() => nav.navigate('Vendor', { id: v.id })}
      accessibilityRole="button"
      accessibilityLabel={`${v.name}, ${categoryOf(v.category).label}, ${row.stats.count ? `${row.stats.avg.toFixed(1)} stars from ${row.stats.count} ratings` : 'no ratings yet'}, ${fmtDistance(km)} away`}
      style={({ pressed }) => [{ width, backgroundColor: C.card, borderRadius: R.lg, overflow: 'hidden', transform: [{ scale: pressed ? 0.98 : 1 }] }, shadow]}
    >
      <View style={{ height: 136 }}>
        <Cover category={v.category} photo={firstPhoto(v.id)} seed={seedOf(v.id)} />
        <View style={{ position: 'absolute', top: 10, right: 10 }}><SaveButton vendorId={v.id} /></View>
        <View style={{ position: 'absolute', left: 10, bottom: 10 }}><RatingLine row={row} onImage /></View>
      </View>
      <View style={{ padding: 14, gap: 4 }}>
        <Text style={font.h3} numberOfLines={1}>{v.name}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <MapPin size={13} color={C.brand} />
          <Text style={font.caption} numberOfLines={1}>{localityOf(v.localityId).name} · {fmtDistance(km)} · {priceRange(v)}</Text>
        </View>
        <PopularChip dish={v.dishes[0].name} />
      </View>
    </Pressable>
  )
}

export function VendorRowItem({ row, onOpen }: { row: VendorRow; onOpen?: () => void }) {
  const nav = useNav()
  const { vendor: v, km } = row
  return (
    <Pressable
      onPress={() => { onOpen?.(); nav.navigate('Vendor', { id: v.id }) }}
      accessibilityRole="button"
      accessibilityLabel={`${v.name}, ${fmtDistance(km)} away`}
      style={({ pressed }) => [{ flexDirection: 'row', gap: 14, backgroundColor: C.card, borderRadius: R.lg, padding: 12, opacity: pressed ? 0.9 : 1 }, shadow]}
    >
      <View style={{ width: 104, height: 104, borderRadius: R.md, overflow: 'hidden' }}>
        <Cover category={v.category} photo={firstPhoto(v.id)} seed={seedOf(v.id)} />
      </View>
      <View style={{ flex: 1, gap: 4 }}>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <Text style={[font.h3, { flex: 1, fontSize: 17, lineHeight: 22 }]} numberOfLines={2}>{v.name}</Text>
          <SaveButton vendorId={v.id} small />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <MapPin size={13} color={C.brand} />
          <Text style={font.caption} numberOfLines={1}>{localityOf(v.localityId).name} · {fmtDistance(km)}</Text>
        </View>
        <RatingLine row={row} />
        <Text style={{ fontSize: 14, fontWeight: '600' }}>{priceRange(v)} <Text style={{ fontWeight: '500', color: C.sub, fontSize: 12 }}>· {categoryOf(v.category).label}</Text></Text>
        <PopularChip dish={v.dishes[0].name} />
      </View>
    </Pressable>
  )
}
