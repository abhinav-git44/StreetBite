import { useRoute, type RouteProp } from '@react-navigation/native'
import { AlertTriangle, BadgeInfo, Bookmark, Camera, ChevronLeft, Clock, Flag, MapPin, Navigation, PenLine, Share2, ShieldAlert, Star, Utensils } from '../components/icons'
import { useEffect, useMemo, useState } from 'react'
import { ActivityIndicator, Image, Pressable, ScrollView, View } from 'react-native'
import { Text } from '../components/Text'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg'
import { Btn, Card, Chip, Cover, DemoTag, Empty, Sheet, Stars, haptic, toast } from '../components/ui'
import type { Review } from '../data/types'
import { useHiddenIds, useVendorRows } from '../lib/hooks'
import { categoryOf, DIMENSIONS, fmtDistance, localityOf, MIN_REVIEWS_FOR_SCORE, priceRange, timeAgo, vendorById } from '../lib/ratings'
import { allReviews, markVisited, setState, toggleSave, track, useStore } from '../lib/store'
import { isWeb, mapsWebUrl, openDirections, shareText } from '../lib/device'
import { useNav, type RootParams } from '../nav'
import { C, R, font } from '../theme'

const REASONS = ['Looks fake or spam', 'Offensive or abusive', 'Not about this vendor', 'Contains personal information', 'Other']

export function VendorScreen() {
  const nav = useNav()
  const insets = useSafeAreaInsets()
  const { id } = useRoute<RouteProp<RootParams, 'Vendor'>>().params
  const vendor = vendorById(id)
  const row = useVendorRows().find((r) => r.vendor.id === id)
  const myReviews = useStore((s) => s.myReviews)
  const reports = useStore((s) => s.reports)
  const coords = useStore((s) => s.coords)
  const loc = useStore((s) => s.localityId)
  const hidden = useHiddenIds()
  const [sort, setSort] = useState<'newest' | 'highest' | 'lowest'>('newest')
  const [photosOnly, setPhotosOnly] = useState(false)
  const [reporting, setReporting] = useState<Review | null>(null)
  const [reason, setReason] = useState<string | null>(null)
  const [showAll, setShowAll] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!vendor) return
    markVisited(vendor.id)
    track('vendor_profile_viewed', { vendorId: vendor.id })
    const t = setTimeout(() => setLoading(false), 300)
    return () => clearTimeout(t)
  }, [vendor])

  const reviews = useMemo(() => {
    let rs = allReviews().filter((r) => r.vendorId === id)
    if (photosOnly) rs = rs.filter((r) => r.photo)
    const cmp = { newest: (a: Review, b: Review) => (b.createdAt > a.createdAt ? 1 : -1), highest: (a: Review, b: Review) => b.overall - a.overall, lowest: (a: Review, b: Review) => a.overall - b.overall }[sort]
    return [...rs].sort(cmp)
  }, [id, myReviews, sort, photosOnly]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!vendor || !row)
    return (
      <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top }}>
        <Empty icon={<AlertTriangle color={C.brand} />} title="Vendor not found" body="This listing may have been removed or merged." action={<Btn title="Back to home" onPress={() => nav.navigate('Tabs', { screen: 'Home' })} />} />
      </View>
    )

  const { stats, km } = row
  const cat = categoryOf(vendor.category)
  const mine = myReviews.find((r) => r.vendorId === id)
  const photos = allReviews().filter((r) => r.vendorId === id && r.photo && !hidden.has(r.id)).map((r) => r.photo!)
  const visible = showAll ? reviews : reviews.slice(0, 6)

  const openMaps = async () => {
    track('maps_opened', { vendorId: id })
    if (isWeb) return // on web the button is a real link (see DirectionsButton)
    const ok = await openDirections(vendor.name, vendor.lat, vendor.lng)
    if (!ok) toast('Could not open a maps app on this device')
  }
  const share = async () => {
    track('vendor_shared', { vendorId: id })
    const msg = `${vendor.name} (${cat.label}) in ${localityOf(vendor.localityId).name}, Bengaluru${stats.count ? `: ${stats.avg.toFixed(1)}★ from ${stats.count} ratings` : ''} on StreetBite (demo listing)`
    const r = await shareText(msg)
    if (r === 'copied') toast('Copied. Paste it into WhatsApp or anywhere')
    else if (r === 'failed') toast('Sharing is not available here')
  }
  const submitReport = () => {
    if (!reporting || !reason) return
    setState((s) => ({ ...s, reports: [...s.reports, { reviewId: reporting.id, reason, at: new Date().toISOString() }] }))
    track('review_reported', { reviewId: reporting.id, reason })
    haptic('warn')
    toast('Thanks. Review hidden and sent for moderation')
    setReporting(null)
    setReason(null)
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 110 + insets.bottom }} showsVerticalScrollIndicator={false}>
        <View style={{ height: 290 }}>
          <Cover category={vendor.category} photo={photos[0]} big seed={parseInt(vendor.id.slice(1), 10)} />
          <Svg style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }} width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 10 10">
            <Defs>
              <LinearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#000" stopOpacity={0.28} />
                <Stop offset="0.35" stopColor="#000" stopOpacity={0} />
                <Stop offset="0.55" stopColor="#000" stopOpacity={0.05} />
                <Stop offset="1" stopColor="#000" stopOpacity={0.72} />
              </LinearGradient>
            </Defs>
            <Rect width="10" height="10" fill="url(#fade)" />
          </Svg>
          <View style={{ position: 'absolute', top: insets.top + 8, left: 12, right: 12, flexDirection: 'row', gap: 8 }}>
            <Pressable onPress={() => nav.goBack()} accessibilityRole="button" accessibilityLabel="Back" style={roundBtn}><ChevronLeft size={24} color="#fff" /></Pressable>
            <View style={{ flex: 1 }} />
            {!photos.length && <View style={{ alignSelf: 'center', backgroundColor: 'rgba(0,0,0,0.35)', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4 }}><Text style={{ fontSize: 11, fontWeight: '700', color: '#fff' }}>Illustration · no photos yet</Text></View>}
          </View>
          <View style={{ position: 'absolute', left: 16, right: 16, bottom: 16 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={{ color: 'rgba(255,255,255,0.92)', fontWeight: '700', fontSize: 14 }}>{cat.glyph} {cat.label}</Text>
              <View style={{ backgroundColor: C.peach, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 }}><Text style={{ fontSize: 10, fontWeight: '600', color: C.brandText, letterSpacing: 0.3 }}>DEMO LISTING</Text></View>
            </View>
            <Text style={[font.h1, { color: '#fff' }]} accessibilityRole="header">{vendor.name}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
              <MapPin size={14} color="#fff" /><Text style={{ color: 'rgba(255,255,255,0.92)', fontSize: 14, flex: 1 }} numberOfLines={1}>{localityOf(vendor.localityId).name} · {fmtDistance(km)} away · {vendor.landmark.replace('Demo location · ', '')}</Text>
            </View>
          </View>
        </View>

        <View style={{ padding: 20, gap: 16 }}>
          <Card style={{ paddingVertical: 14, gap: 14 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              {stats.count ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 }}>
                  <Star size={18} color={C.gold} fill={C.gold} strokeWidth={0} />
                  <Text style={{ fontWeight: '800', fontSize: 18 }}>{stats.avg.toFixed(1)}</Text>
                  <Text style={font.caption}>({stats.count} {stats.count === 1 ? 'review' : 'reviews'}){stats.isNew ? ' · early score' : ''}</Text>
                </View>
              ) : <Text style={[font.small, { flex: 1, fontWeight: '700', color: C.brandDark }]}>New · no ratings yet</Text>}
              <Text style={{ fontWeight: '700', fontSize: 16 }}>{priceRange(vendor)}</Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <DirectionsButton lat={vendor.lat} lng={vendor.lng} onPress={openMaps} />
              <SaveAction vendorId={vendor.id} />
              <ActionBtn label="Share" icon={<Share2 size={18} color={C.ink} />} onPress={share} a11y="Share vendor" />
            </View>
          </Card>

          <Card>
            {loading ? <ActivityIndicator color={C.brand} style={{ paddingVertical: 30 }} /> : stats.count === 0 ? (
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <View style={{ width: 48, height: 48, borderRadius: 12, backgroundColor: C.cream, alignItems: 'center', justifyContent: 'center' }}><Star color={C.brand} /></View>
                <View style={{ flex: 1 }}>
                  <Text style={[font.h3, { fontSize: 18 }]}>No ratings yet</Text>
                  <Text style={font.small}>This stall was added recently. If you've eaten here, your rating will be the first one people see.</Text>
                </View>
              </View>
            ) : (
              <>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 18 }}>
                  <View>
                    <Text style={{ fontSize: 44, fontWeight: '800', lineHeight: 50 }} testID="avg">{stats.avg.toFixed(1)}</Text>
                    <Stars value={stats.avg} size={15} />
                    <Text style={[font.small, { marginTop: 4 }]}>{stats.count} {stats.count === 1 ? 'rating' : 'ratings'}</Text>
                  </View>
                  <View style={{ flex: 1, gap: 4 }}>
                    {[5, 4, 3, 2, 1].map((n) => (
                      <View key={n} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Text style={[font.tiny, { width: 10, fontWeight: '700', color: C.muted }]}>{n}</Text>
                        <View style={{ flex: 1, height: 7, borderRadius: 4, backgroundColor: C.soft, overflow: 'hidden' }}>
                          <View style={{ height: '100%', width: `${(stats.distribution[n - 1] / stats.count) * 100}%`, backgroundColor: C.gold, borderRadius: 4 }} />
                        </View>
                        <Text style={[font.tiny, { width: 18, textAlign: 'right', color: C.muted }]}>{stats.distribution[n - 1]}</Text>
                      </View>
                    ))}
                  </View>
                </View>
                {stats.isNew && (
                  <Text style={{ marginTop: 12, backgroundColor: C.soft, borderRadius: 12, padding: 12, fontSize: 13, color: C.sub }}>
                    Only {stats.count} {stats.count === 1 ? 'rating' : 'ratings'} so far, so treat this score as early. Vendors appear in Top rated at {MIN_REVIEWS_FOR_SCORE}+.
                  </Text>
                )}
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 16, rowGap: 12, columnGap: 18 }}>
                  {DIMENSIONS.map((d) => {
                    const sv = stats.dims[d.id as keyof typeof stats.dims]
                    const color = sv.avg >= 4 ? C.ok : sv.avg >= 3 ? C.gold : C.error
                    return (
                      <View key={d.id} style={{ width: '46%', flexGrow: 1 }}>
                        <View style={{ flexDirection: 'row' }}>
                          <Text style={{ flex: 1, fontWeight: '700', fontSize: 14 }}>{d.label}{d.id === 'hygiene' ? '*' : ''}</Text>
                          <Text style={{ fontWeight: '800', fontSize: 14 }}>{sv.count ? sv.avg.toFixed(1) : '–'}</Text>
                        </View>
                        <View style={{ height: 7, borderRadius: 4, backgroundColor: C.soft, marginTop: 5, overflow: 'hidden' }}>
                          <View style={{ height: '100%', width: `${(sv.avg / 5) * 100}%`, backgroundColor: color, borderRadius: 4 }} />
                        </View>
                        <Text style={[font.tiny, { marginTop: 2 }]}>{sv.count} ratings</Text>
                      </View>
                    )
                  })}
                </View>
              </>
            )}
            <View style={{ marginTop: 14, flexDirection: 'row', gap: 10, backgroundColor: C.warnBg, borderWidth: 1, borderColor: C.warnLine, borderRadius: 12, padding: 12 }}>
              <ShieldAlert size={18} color={C.warnInk} />
              <Text style={{ flex: 1, fontSize: 13, lineHeight: 18, color: C.warnInk }}>
                <Text style={{ fontWeight: '800' }}>*Hygiene is customer opinion, not an inspection.</Text> StreetBite has not verified any food-safety licence or certification for this vendor. Food safety status: <Text style={{ fontWeight: '800' }}>Not verified</Text>.
              </Text>
            </View>
          </Card>

          <Card style={{ padding: 0, overflow: 'hidden' }}>
            <MiniMap seed={parseInt(vendor.id.slice(1), 10)} />
            <View style={{ padding: 16, gap: 12 }}>
              <Row icon={<MapPin size={17} color={C.brand} />}><Text style={{ fontWeight: '800' }}>{localityOf(vendor.localityId).name}, Bengaluru{'\n'}</Text><Text style={{ color: C.muted }}>{vendor.landmark}</Text></Row>
              <Row icon={<Clock size={17} color={C.brand} />}>{vendor.hours ?? <Text style={{ color: C.muted }}>Timings not known yet. Street stalls vary.</Text>}</Row>
              <Row icon={<Navigation size={17} color={C.brand} />}>{fmtDistance(km)} from {coords ? 'your location' : `${localityOf(loc ?? 'jayanagar').name} centre`}</Row>
              <Text style={font.tiny}>Demo coordinates, not the location of a real stall.</Text>
            </View>
          </Card>

          <Card>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Utensils size={18} color={C.ink} /><Text style={font.h3}>Popular dishes</Text></View>
            {vendor.dishes.map((d, i) => {
              const n = allReviews().filter((r) => r.vendorId === id && r.dish === d.name).length
              return (
                <View key={d.name} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 11, borderTopWidth: i ? 1 : 0, borderTopColor: C.soft, marginTop: i ? 0 : 8 }}>
                  <Text style={{ flex: 1, fontWeight: '700', fontSize: 15 }}>{d.name}</Text>
                  {n > 0 && <Text style={[font.tiny, { marginRight: 10, color: C.muted }]}>tried by {n}</Text>}
                  <Text style={{ fontWeight: '800', fontSize: 15 }}>₹{d.price}</Text>
                </View>
              )
            })}
            <Text style={[font.tiny, { marginTop: 4 }]}>Prices are approximate and reported by users.</Text>
          </Card>


          {photos.length > 0 && (
            <Card>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Camera size={18} color={C.ink} /><Text style={font.h3}>Photos from visitors</Text></View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, marginTop: 10 }}>
                {photos.map((p, i) => <Image key={i} source={{ uri: p }} style={{ width: 120, height: 120, borderRadius: 12 }} accessibilityLabel="Visitor food photo" />)}
              </ScrollView>
            </Card>
          )}

          <View style={{ marginTop: 8 }}>
            <Text style={font.h2} accessibilityRole="header">Reviews</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, marginTop: 10, marginBottom: 12 }}>
              <Chip label="Newest" active={sort === 'newest'} onPress={() => setSort('newest')} />
              <Chip label="Highest" active={sort === 'highest'} onPress={() => setSort('highest')} />
              <Chip label="Lowest" active={sort === 'lowest'} onPress={() => setSort('lowest')} />
              <Chip label="With photos" active={photosOnly} onPress={() => setPhotosOnly(!photosOnly)} icon={<Camera size={14} color={photosOnly ? '#fff' : C.ink} />} />
            </ScrollView>
            {reviews.length === 0 ? (
              <Card><Empty icon={<PenLine size={26} color={C.brand} />} title={photosOnly ? 'No photo reviews yet' : 'Be the first to review'} body={photosOnly ? 'Add a photo with your review to help others decide.' : 'Your review helps others decide where to eat.'} /></Card>
            ) : (
              <View style={{ gap: 10 }}>
                {visible.map((r) => {
                  const rep = reports.find((x) => x.reviewId === r.id)
                  if (rep)
                    return (
                      <View key={r.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff', borderRadius: R.lg, padding: 14 }}>
                        <Flag size={16} color={C.muted} />
                        <Text style={[font.small, { flex: 1 }]}>You reported this review ({rep.reason.toLowerCase()}). It's hidden for you and queued for moderation.</Text>
                        <Pressable onPress={() => setState((s) => ({ ...s, reports: s.reports.filter((x) => x.reviewId !== r.id) }))} accessibilityRole="button" hitSlop={8}><Text style={{ fontWeight: '800' }}>Undo</Text></Pressable>
                      </View>
                    )
                  return <ReviewCard key={r.id} r={r} onReport={() => setReporting(r)} onEdit={() => nav.navigate('Review', { id })} />
                })}
                {reviews.length > 6 && !showAll && <Btn variant="outline" title={`Show all ${reviews.length} reviews`} onPress={() => setShowAll(true)} />}
              </View>
            )}
          </View>

          <View style={{ flexDirection: 'row', gap: 10, backgroundColor: '#fff', borderRadius: R.lg, padding: 14 }}>
            <BadgeInfo size={18} color={C.faint} />
            <Text style={[font.small, { flex: 1 }]}>Listing status: <Text style={{ fontWeight: '800', color: C.ink }}>Listed (demo)</Text>. Not claimed by the vendor. Spot something wrong? Mention it in a review.</Text>
          </View>
        </View>
      </ScrollView>

      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingTop: 10, paddingBottom: 10 + insets.bottom, backgroundColor: 'rgba(255,248,236,0.96)', borderTopWidth: 1, borderTopColor: C.line }}>
        <Btn big title={mine ? 'Edit your review' : 'Rate this vendor'} icon={<PenLine size={18} color="#fff" />} onPress={() => nav.navigate('Review', { id })} testID="rate-cta" />
      </View>

      <Sheet open={!!reporting} onClose={() => { setReporting(null); setReason(null) }} title="Report review">
        <Text style={[font.small, { fontSize: 14, marginBottom: 12 }]}>Why are you reporting this review? It will be hidden for you and checked by a moderator.</Text>
        <View style={{ gap: 8 }}>
          {REASONS.map((r) => (
            <Pressable key={r} onPress={() => setReason(r)} accessibilityRole="radio" accessibilityState={{ checked: reason === r }} accessibilityLabel={r} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 50, paddingHorizontal: 14, borderRadius: R.md, borderWidth: 1.5, borderColor: reason === r ? C.brand : C.line, backgroundColor: reason === r ? C.cream : '#fff' }}>
              <View style={{ width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: reason === r ? C.brand : C.faint, alignItems: 'center', justifyContent: 'center' }}>{reason === r && <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: C.brand }} />}</View>
              <Text style={{ fontWeight: '700', fontSize: 15 }}>{r}</Text>
            </Pressable>
          ))}
        </View>
        <Btn title="Submit report" disabled={!reason} onPress={submitReport} style={{ marginTop: 18 }} />
      </Sheet>
    </View>
  )
}

function ActionBtn({ label, icon, onPress, a11y, active }: { label: string; icon: React.ReactNode; onPress?: () => void; a11y?: string; active?: boolean }) {
  return (
    <Pressable onPress={() => { haptic(); onPress?.() }} accessibilityRole="button" accessibilityLabel={a11y ?? label} accessibilityState={{ selected: !!active }}
      style={({ pressed }) => ({ flex: 1, minHeight: 48, borderRadius: R.md, borderWidth: 1.5, borderColor: active ? C.brand : C.line, backgroundColor: active ? C.peach : '#fff', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6, opacity: pressed ? 0.8 : 1 })}>
      {icon}<Text style={{ fontWeight: '800', fontSize: 14, color: C.ink }}>{label}</Text>
    </Pressable>
  )
}

function SaveAction({ vendorId }: { vendorId: string }) {
  const saved = useStore((s) => s.saved.includes(vendorId))
  return (
    <ActionBtn label={saved ? 'Saved' : 'Save'} a11y={saved ? 'Remove from saved' : 'Save vendor'} active={saved}
      icon={<Bookmark size={18} color={saved ? C.brand : C.ink} fill={saved ? C.brand : 'transparent'} />}
      onPress={() => { const now = toggleSave(vendorId); haptic(now ? 'success' : 'light'); toast(now ? 'Saved. Find it under Saved' : 'Removed from saved') }} />
  )
}

/** On phones this opens the maps app; in a browser it is a real link, because pop-ups are often blocked. */
function DirectionsButton({ lat, lng, onPress }: { lat: number; lng: number; onPress: () => void }) {
  if (!isWeb) return <ActionBtn label="Directions" icon={<Navigation size={18} color={C.ink} />} onPress={onPress} a11y="Get directions" />
  const link = { href: mapsWebUrl(lat, lng), hrefAttrs: { target: '_blank', rel: 'noopener noreferrer' } } as object
  return (
    <View {...link} onClick={onPress} accessibilityRole="link" accessibilityLabel="Get directions"
      style={{ flex: 1, minHeight: 48, borderRadius: R.md, borderWidth: 1.5, borderColor: C.line, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6 }}>
      <Navigation size={18} color={C.ink} /><Text style={{ fontWeight: '800', fontSize: 14, color: C.ink }}>Directions</Text>
    </View>
  )
}

const roundBtn = { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.38)', alignItems: 'center' as const, justifyContent: 'center' as const }

function Row({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return <View style={{ flexDirection: 'row', gap: 10 }}>{icon}<Text style={{ flex: 1, fontSize: 14, lineHeight: 20, color: C.ink }}>{children}</Text></View>
}

function ReviewCard({ r, onReport, onEdit }: { r: Review; onReport: () => void; onEdit: () => void }) {
  const isMine = r.authorId === 'me'
  return (
    <View style={{ backgroundColor: '#fff', borderRadius: R.lg, padding: 14, borderWidth: isMine ? 2 : 0, borderColor: 'rgba(244,119,33,0.45)' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontWeight: '800', color: C.sub }}>{r.author[0]}</Text></View>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <Text style={font.h3}>{isMine ? `${r.author} (you)` : r.author}</Text>{r.demo && <DemoTag />}
          </View>
          <Text style={font.tiny}>{timeAgo(r.createdAt)}{r.updatedAt ? ' · edited' : ''}{r.dish ? ` · tried ${r.dish}` : ''}</Text>
        </View>
        <Stars value={r.overall} />
      </View>
      {Object.keys(r.dims).length > 0 && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
          {DIMENSIONS.filter((d) => r.dims[d.id as keyof typeof r.dims]).map((d) => (
            <Text key={d.id} style={{ fontSize: 12, backgroundColor: C.soft, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, color: C.muted }}>{d.label} <Text style={{ fontWeight: '800', color: C.ink }}>{r.dims[d.id as keyof typeof r.dims]}</Text></Text>
          ))}
        </View>
      )}
      {!!r.text && <Text style={[font.body, { marginTop: 10 }]}>{r.text}</Text>}
      {r.photo && <Image source={{ uri: r.photo }} style={{ width: 150, height: 150, borderRadius: 12, marginTop: 10 }} accessibilityLabel="Food photo from reviewer" />}
      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}>
        <Text style={[font.tiny, { flex: 1 }]}>{isMine ? 'Published · not yet moderated' : r.demo ? 'Sample review for demonstration' : ''}</Text>
        {isMine ? (
          <Pressable onPress={onEdit} accessibilityRole="button" hitSlop={8} style={{ minHeight: 36, justifyContent: 'center', paddingHorizontal: 6 }}><Text style={{ fontWeight: '800' }}>Edit</Text></Pressable>
        ) : (
          <Pressable onPress={onReport} accessibilityRole="button" accessibilityLabel="Report review" hitSlop={8} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 36, paddingHorizontal: 6 }}><Flag size={13} color={C.muted} /><Text style={[font.small, { fontWeight: '700' }]}>Report</Text></Pressable>
        )}
      </View>
    </View>
  )
}

function MiniMap({ seed }: { seed: number }) {
  const a = (seed * 53) % 40
  return (
    <Svg width="100%" height={120} viewBox="0 0 340 120" preserveAspectRatio="xMidYMid slice">
      <Rect width="340" height="120" fill="#EDE8DF" />
      <Rect x={20 + a} y="10" width="70" height="36" rx="6" fill="#DCE8D2" />
      <Rect x={200 - a} y="72" width="90" height="38" rx="6" fill="#DCE8D2" />
      <Path d={`M0 ${55 + a / 4} L340 ${46 + a / 3}`} stroke="#fff" strokeWidth={14} />
      <Path d={`M${120 + a} 0 L${150 + a / 2} 120`} stroke="#fff" strokeWidth={10} />
      <Path d="M0 98 L340 104" stroke="#fff" strokeWidth={6} />
      <G transform={`translate(${150 + a / 2 - 2} ${44 + a / 4})`}>
        <Circle r="18" fill={C.brand} fillOpacity={0.18} />
        <Path d="M0 -16 c-8 0 -12 6 -12 11 c0 8 12 19 12 19 s12 -11 12 -19 c0 -5 -4 -11 -12 -11z" fill={C.brand} />
        <Circle cy="-5" r="4" fill="#fff" />
      </G>
    </Svg>
  )
}
