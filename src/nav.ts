import { useNavigation, type NavigatorScreenParams } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'

export type TabParams = {
  Home: undefined
  Search: { q?: string; category?: string; sort?: string; nonce?: number } | undefined
  Add: undefined
  Saved: undefined
  Profile: undefined
}

export type RootParams = {
  Tabs: NavigatorScreenParams<TabParams>
  Vendor: { id: string }
  Review: { id: string }
  About: undefined
  Analytics: undefined
}

export type Nav = NativeStackNavigationProp<RootParams>
export const useNav = () => useNavigation<Nav>()
