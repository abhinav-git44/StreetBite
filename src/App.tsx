import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { DefaultTheme, NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { StatusBar } from 'expo-status-bar'
import { Bookmark, CirclePlus, Home as HomeIcon, Search, User } from './components/icons'
import { useEffect, useState } from 'react'
import { Platform, View, useWindowDimensions } from 'react-native'
import { Text } from './components/Text'
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context'
import { Wordmark } from './components/Logo'
import { ToastHost } from './components/ui'
import { hydrate, track, useStore, getState } from './lib/store'
import type { RootParams, TabParams } from './nav'
import { About, Analytics } from './screens/About'
import { Home } from './screens/Home'
import { Onboarding } from './screens/Onboarding'
import { Profile } from './screens/Profile'
import { ReviewForm } from './screens/ReviewForm'
import { Saved } from './screens/Saved'
import { SearchScreen } from './screens/Search'
import { Suggest } from './screens/Suggest'
import { VendorScreen } from './screens/Vendor'
import { C, font } from './theme'
import { useFonts } from 'expo-font'
// per-weight imports so only the five weights in the type scale are bundled
import { Manrope_400Regular } from '@expo-google-fonts/manrope/400Regular'
import { Manrope_500Medium } from '@expo-google-fonts/manrope/500Medium'
import { Manrope_600SemiBold } from '@expo-google-fonts/manrope/600SemiBold'
import { Manrope_700Bold } from '@expo-google-fonts/manrope/700Bold'
import { Manrope_800ExtraBold } from '@expo-google-fonts/manrope/800ExtraBold'
import { Pacifico_400Regular } from '@expo-google-fonts/pacifico/400Regular'

const Stack = createNativeStackNavigator<RootParams>()
const Tab = createBottomTabNavigator<TabParams>()

function Tabs() {
  const savedCount = useStore((s) => s.saved.length)
  const insets = useSafeAreaInsets()
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.brand,
        tabBarInactiveTintColor: C.muted,
        tabBarLabelStyle: { fontSize: 11, lineHeight: 15, fontFamily: 'Manrope_700Bold', paddingBottom: 2 },
        tabBarStyle: { borderTopColor: C.line, backgroundColor: '#fff', height: 68 + insets.bottom, paddingTop: 6, paddingBottom: 10 + insets.bottom },
      }}
    >
      <Tab.Screen name="Home" component={Home} options={{ tabBarIcon: ({ color, size }) => <HomeIcon color={color} size={size} /> }} />
      <Tab.Screen name="Search" component={SearchScreen} options={{ tabBarIcon: ({ color, size }) => <Search color={color} size={size} /> }} />
      <Tab.Screen
        name="Add"
        component={Suggest}
        options={{
          tabBarLabel: 'Suggest',
          tabBarAccessibilityLabel: 'Suggest a vendor',
          tabBarIcon: ({ color, size }) => <CirclePlus color={color} size={size} />,
        }}
      />
      <Tab.Screen name="Saved" component={Saved} options={{ tabBarBadge: savedCount || undefined, tabBarBadgeStyle: { backgroundColor: C.brand, fontSize: 10, fontFamily: 'Manrope_700Bold' }, tabBarIcon: ({ color, size }) => <Bookmark color={color} size={size} /> }} />
      <Tab.Screen name="Profile" component={Profile} options={{ tabBarIcon: ({ color, size }) => <User color={color} size={size} /> }} />
    </Tab.Navigator>
  )
}

const theme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: C.bg, primary: C.brand, text: C.ink, border: C.line, card: '#fff' } }

function Root() {
  const [fontsReady, fontError] = useFonts({ Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold, Manrope_800ExtraBold, Pacifico_400Regular })
  const [hydrated, setReady] = useState(false)
  // fonts that fail to load fall back to the system font rather than blocking the app
  const ready = hydrated && (fontsReady || !!fontError)
  const onboarded = useStore((s) => s.onboarded)
  useEffect(() => {
    hydrate().then(() => {
      setReady(true)
      if (getState().onboarded) track('app_opened', { first: false })
    })
  }, [])
  if (!ready)
    return <View style={{ flex: 1, backgroundColor: C.navy, alignItems: 'center', justifyContent: 'center' }}>{fontsReady && <Wordmark light size={30} tagline />}</View>
  return (
    <>
      <StatusBar style={onboarded ? 'dark' : 'light'} />
      {!onboarded ? (
        <Onboarding />
      ) : (
        <NavigationContainer theme={theme}>
          <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }}>
            <Stack.Screen name="Tabs" component={Tabs} />
            <Stack.Screen name="Vendor" component={VendorScreen} />
            <Stack.Screen name="Review" component={ReviewForm} options={{ presentation: Platform.OS === 'ios' ? 'modal' : 'card', animation: 'slide_from_bottom' }} />
            <Stack.Screen name="About" component={About} />
            <Stack.Screen name="Analytics" component={Analytics} />
          </Stack.Navigator>
        </NavigationContainer>
      )}
      <ToastHost />
    </>
  )
}

/** On a wide web screen, show the app inside a phone frame so reviewers see the mobile experience. */
function WebFrame({ children }: { children: React.ReactNode }) {
  const { width, height } = useWindowDimensions()
  if (Platform.OS !== 'web' || width < 560) return <>{children}</>
  const h = Math.min(880, height - 40)
  return (
    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 48, backgroundColor: C.peach, padding: 20 }}>
      {width > 980 && (
        <View style={{ width: 300, gap: 12 }}>
          <Wordmark size={26} tagline />
          <Text style={[font.h1, { marginTop: 8 }]}>Mobile app prototype</Text>
          <Text style={font.bodyL}>
            This is the React Native app running in your browser at phone size. On a phone, open it in Expo Go for native GPS, camera, haptics and share.
          </Text>
          <Text style={font.caption}>All vendors and reviews are fictional demo data. What you add stays in this browser.</Text>
        </View>
      )}
      <View style={{ width: 400, height: h, borderRadius: 44, borderWidth: 10, borderColor: C.ink, overflow: 'hidden', backgroundColor: C.bg, boxShadow: '0 30px 60px rgba(23,63,104,.25)' } as object}>
        {children}
      </View>
    </View>
  )
}

export default function App() {
  return (
    <SafeAreaProvider>
      <WebFrame>
        <View style={{ flex: 1 }}><Root /></View>
      </WebFrame>
    </SafeAreaProvider>
  )
}
