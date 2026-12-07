import { Bookmark } from '../components/icons'
import { FlatList, View } from 'react-native'
import { Text } from '../components/Text'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { VendorRowItem } from '../components/VendorCard'
import { Btn, Empty } from '../components/ui'
import { useVendorRows } from '../lib/hooks'
import { useStore } from '../lib/store'
import { useNav } from '../nav'
import { C, font } from '../theme'

export function Saved() {
  const nav = useNav()
  const insets = useSafeAreaInsets()
  const rows = useVendorRows()
  const saved = useStore((s) => s.saved)
  const list = saved.map((id) => rows.find((r) => r.vendor.id === id)).filter((r): r is NonNullable<typeof r> => !!r)
  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top + 8 }}>
      <FlatList
        data={list}
        keyExtractor={(r) => r.vendor.id}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32, gap: 10, flexGrow: 1 }}
        ListHeaderComponent={
          <View style={{ marginBottom: 6 }}>
            <Text style={font.h1} accessibilityRole="header">Saved{list.length ? ` · ${list.length}` : ''}</Text>
            {list.length > 0 && <Text style={font.small}>Most recently saved first. Kept on this device.</Text>}
          </View>
        }
        renderItem={({ item }) => <VendorRowItem row={item} />}
        ListEmptyComponent={
          <Empty icon={<Bookmark size={28} color={C.brand} />} title="No saved vendors yet" body="Tap the bookmark on any stall to keep a shortlist of places to try." action={<Btn title="Discover vendors" onPress={() => nav.navigate('Tabs', { screen: 'Home' })} />} />
        }
      />
    </View>
  )
}
