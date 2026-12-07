import { useMemo, type ReactNode } from 'react'
import { ScrollView, View } from 'react-native'
import { Text } from '../components/Text'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Card, Header } from '../components/ui'
import { useStore } from '../lib/store'
import { useNav } from '../nav'
import { C, font } from '../theme'

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <Text style={[font.h3, { fontSize: 17, marginBottom: 6 }]}>{title}</Text>
      <Text style={[font.body, { color: C.ink }]}>{children}</Text>
    </Card>
  )
}

export function About() {
  const nav = useNav()
  const insets = useSafeAreaInsets()
  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top }}>
      <Header title="About this prototype" onBack={() => nav.goBack()} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 + insets.bottom, gap: 12 }}>
        <Block title="What this is">A working mobile app prototype of StreetBite, built to test the core loop: discover → evaluate → rate → save. Everything runs on your device. There is no server in this demo.</Block>
        <Block title="Demo data">All 26 vendors, their landmarks, coordinates, prices and the seeded reviews are fictional and marked "Demo". Locality names are real Bengaluru neighbourhoods so the pilot framing reads naturally. Before a real pilot, every listing must be replaced with verified, on-the-ground data.</Block>
        <Block title="How ratings are calculated">Every score is computed live from the reviews, never stored separately. The vendor average is a plain mean. Top rated uses a confidence-adjusted (Bayesian) score with a prior of 3.6 weighted as 4 reviews, so a stall with one 5★ review can't outrank one with forty 4.5★ reviews. Vendors with fewer than 3 ratings are labelled "few ratings".</Block>
        <Block title="Hygiene">Hygiene ratings are customer opinions, not inspections. No vendor is shown as certified, because no certification has been verified.</Block>
        <Block title="Trust and its limits">One review per person per vendor (submitting again edits it). The submit button locks while sending. Links and phone numbers are blocked in reviews. Any review can be reported, which hides it for you and queues it for moderation. New vendor suggestions stay pending until verified.{'\n\n'}Limitations: with no accounts, someone could reinstall and review again, and nothing proves a reviewer visited, so no review is labelled "verified visit". The pilot adds phone sign-in, rate limits and a moderation queue.</Block>
        <Block title="Device features">Location uses your phone's GPS when you allow it. Otherwise distances are measured from the centre of the locality you pick. Photos can come from the camera or the gallery and are resized on the device. "Get directions" hands off to your maps app, and Share uses the system share sheet.</Block>
      </ScrollView>
    </View>
  )
}

const FUNNEL = ['app_opened', 'location_selected', 'search_performed', 'filter_applied', 'vendor_profile_viewed', 'vendor_saved', 'maps_opened', 'review_started', 'review_submitted', 'vendor_suggested']
const MEANING: Record<string, string> = {
  app_opened: 'Session start: denominator for activation',
  location_selected: 'Onboarding completed (manual or GPS)',
  search_performed: 'Intent to find something specific',
  filter_applied: 'Refining choice, a sign of comparison',
  vendor_profile_viewed: 'Discovery reached a decision page',
  vendor_saved: 'Intent to visit later',
  maps_opened: 'Strong decision signal: heading there',
  review_started: 'Opened the rating form',
  review_submitted: 'Contribution: supply side of the loop',
  vendor_suggested: 'Coverage growth from users',
}

export function Analytics() {
  const nav = useNav()
  const insets = useSafeAreaInsets()
  const events = useStore((s) => s.events)
  const counts = useMemo(() => { const m = new Map<string, number>(); events.forEach((e) => m.set(e.name, (m.get(e.name) ?? 0) + 1)); return m }, [events])
  const max = Math.max(1, ...FUNNEL.map((f) => counts.get(f) ?? 0))
  const views = counts.get('vendor_profile_viewed') ?? 0
  const started = counts.get('review_started') ?? 0
  const submitted = counts.get('review_submitted') ?? 0
  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top }}>
      <Header title="Pilot analytics" onBack={() => nav.goBack()} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 + insets.bottom, gap: 12 }}>
        <Text style={font.small}>Events recorded from your own use of this prototype on this device. This demonstrates the tracking plan. It is not pilot data.</Text>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Card style={{ flex: 1 }}><Text style={{ fontSize: 28, fontWeight: '800' }}>{views ? `${Math.round((started / views) * 100)}%` : '–'}</Text><Text style={font.tiny}>Profile → review started</Text></Card>
          <Card style={{ flex: 1 }}><Text style={{ fontSize: 28, fontWeight: '800' }}>{started ? `${Math.round((submitted / started) * 100)}%` : '–'}</Text><Text style={font.tiny}>Review form completion</Text></Card>
        </View>
        <Card style={{ gap: 12 }}>
          {FUNNEL.map((f) => (
            <View key={f}>
              <View style={{ flexDirection: 'row' }}><Text style={{ flex: 1, fontWeight: '700', fontFamily: 'monospace', fontSize: 13 }}>{f}</Text><Text style={{ fontWeight: '800' }}>{counts.get(f) ?? 0}</Text></View>
              <View style={{ height: 7, borderRadius: 4, backgroundColor: C.soft, marginTop: 4, overflow: 'hidden' }}><View style={{ height: '100%', width: `${((counts.get(f) ?? 0) / max) * 100}%`, backgroundColor: C.brand }} /></View>
              <Text style={font.tiny}>{MEANING[f]}</Text>
            </View>
          ))}
        </Card>
        <Card>
          <Text style={[font.h3, { marginBottom: 8 }]}>Latest events</Text>
          {events.length === 0 ? <Text style={font.small}>No events yet.</Text> : [...events].reverse().slice(0, 30).map((e, i) => (
            <Text key={i} style={{ fontFamily: 'monospace', fontSize: 11, color: C.ink, marginBottom: 3 }} numberOfLines={1}>
              <Text style={{ color: C.faint }}>{new Date(e.at).toLocaleTimeString()} </Text><Text style={{ fontWeight: '700' }}>{e.name}</Text> {e.props ? JSON.stringify(e.props) : ''}
            </Text>
          ))}
        </Card>
      </ScrollView>
    </View>
  )
}
