import * as Haptics from 'expo-haptics'
import { Bookmark, ChevronLeft, Star, X } from './icons'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ActivityIndicator, Animated, Image, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native'
import { Text } from './Text'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Svg, { Circle, Defs, Pattern, RadialGradient, Rect, Stop } from 'react-native-svg'
import type { CategoryId } from '../data/types'
import { categoryOf } from '../lib/ratings'
import { toggleSave, useStore } from '../lib/store'
import { C, R, font, shadow } from '../theme'

export function haptic(kind: 'light' | 'success' | 'warn' = 'light') {
  if (Platform.OS === 'web') return
  try {
    if (kind === 'success') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    else if (kind === 'warn') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)
    else Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
  } catch { /* haptics unavailable */ }
}

/* ---------- stars ---------- */

export function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 1 }} accessibilityLabel={`${value.toFixed(1)} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => {
        const fill = Math.max(0, Math.min(1, value - i + 1))
        return (
          <View key={i} style={{ width: size, height: size }}>
            <Star size={size} color="#D4D4D4" fill="#D4D4D4" strokeWidth={0} style={StyleSheet.absoluteFill as object} />
            <View style={{ position: 'absolute', top: 0, left: 0, bottom: 0, width: size * fill, overflow: 'hidden' }}>
              <Star size={size} color={C.gold} fill={C.gold} strokeWidth={0} />
            </View>
          </View>
        )
      })}
    </View>
  )
}

const WORDS = ['', 'Poor', 'Below average', 'Okay', 'Good', 'Excellent']
export function StarInput({ value, onChange, size = 34, label }: { value: number; onChange: (n: number) => void; size?: number; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <View style={{ flexDirection: 'row' }} accessibilityRole="radiogroup" accessibilityLabel={label}>
        {[1, 2, 3, 4, 5].map((i) => (
          <Pressable
            key={i}
            accessibilityRole="radio"
            accessibilityState={{ checked: value === i }}
            accessibilityLabel={`${label} ${i} star${i > 1 ? 's' : ''}`}
            onPress={() => { haptic(); onChange(i) }}
            hitSlop={4}
            style={({ pressed }) => ({ padding: 3, transform: [{ scale: pressed ? 0.88 : 1 }] })}
          >
            <Star size={size} strokeWidth={1.6} color={i <= value ? C.gold : C.starEmpty} fill={i <= value ? C.gold : 'transparent'} />
          </Pressable>
        ))}
      </View>
      <Text style={[font.small, { fontWeight: '600' }]}>{WORDS[value]}</Text>
    </View>
  )
}

/* ---------- illustrated cover ---------- */

export function Cover({ category, photo, big = false, seed = 0, style }: { category: CategoryId; photo?: string | null; big?: boolean; seed?: number; style?: StyleProp<ViewStyle> }) {
  const [broken, setBroken] = useState(false)
  const c = categoryOf(category)
  if (photo && !broken) {
    return <Image source={{ uri: photo }} onError={() => setBroken(true)} style={[{ width: '100%', height: '100%' }, style as object]} resizeMode="cover" />
  }
  const rot = ((seed * 37) % 30) - 15
  const gid = `g-${category}-${big ? 'b' : 's'}`
  return (
    <View style={[{ width: '100%', height: '100%', overflow: 'hidden', backgroundColor: c.colors[1] }, style]} accessible={false}>
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill as object}>
        <Defs>
          <RadialGradient id={gid} cx="30%" cy="20%" r="100%">
            <Stop offset="0" stopColor={c.colors[0]} />
            <Stop offset="1" stopColor={c.colors[1]} />
          </RadialGradient>
          <Pattern id={`p-${gid}`} width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
            <Circle cx="4" cy="4" r="2" fill="#fff" fillOpacity={0.14} />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${gid})`} />
        <Rect width="100%" height="100%" fill={`url(#p-${gid})`} />
      </Svg>
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: big ? 110 : 52, transform: [{ rotate: `${rot}deg` }, { translateY: big ? -8 : -4 }] }}>{c.glyph}</Text>
      </View>
    </View>
  )
}

/* ---------- small pieces ---------- */

export function DemoTag() {
  return <View style={s.demo}><Text style={s.demoTxt}>DEMO</Text></View>
}

export function SaveButton({ vendorId, dark = false, small = false }: { vendorId: string; dark?: boolean; small?: boolean }) {
  const saved = useStore((st) => st.saved.includes(vendorId))
  const size = small ? 36 : 40
  return (
    <Pressable
      onPress={(e) => {
        e.stopPropagation?.()
        const now = toggleSave(vendorId)
        haptic(now ? 'success' : 'light')
        toast(now ? 'Saved. Find it under Saved' : 'Removed from saved')
      }}
      accessibilityRole="button"
      accessibilityLabel={saved ? 'Remove from saved' : 'Save vendor'}
      accessibilityState={{ selected: saved }}
      hitSlop={6}
      style={({ pressed }) => [{ width: size, height: size, borderRadius: 99, alignItems: 'center', justifyContent: 'center', backgroundColor: dark ? 'rgba(0,0,0,0.38)' : small ? C.soft : 'rgba(255,255,255,0.95)', transform: [{ scale: pressed ? 0.9 : 1 }] }]}
    >
      <Bookmark size={18} color={saved ? C.brand : dark ? '#fff' : C.ink} fill={saved ? C.brand : 'transparent'} />
    </Pressable>
  )
}

export function Header({ title, onBack, right }: { title: string; onBack?: () => void; right?: ReactNode }) {
  return (
    <View style={s.header}>
      {onBack && (
        <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel="Back" hitSlop={8} style={s.iconBtn}>
          <ChevronLeft size={24} color={C.ink} />
        </Pressable>
      )}
      <Text style={[font.h2, { flex: 1 }]} numberOfLines={1} accessibilityRole="header">{title}</Text>
      {right}
    </View>
  )
}

export function Empty({ icon, title, body, action }: { icon: ReactNode; title: string; body: string; action?: ReactNode }) {
  return (
    <View style={{ alignItems: 'center', paddingHorizontal: 24, paddingVertical: 48 }}>
      <View style={{ width: 64, height: 64, borderRadius: 18, backgroundColor: C.peach, alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>{icon}</View>
      <Text style={[font.h3, { textAlign: 'center' }]}>{title}</Text>
      <Text style={[font.small, { textAlign: 'center', marginTop: 4, maxWidth: 280 }]}>{body}</Text>
      {action && <View style={{ marginTop: 18, gap: 8, alignItems: 'center' }}>{action}</View>}
    </View>
  )
}

type BtnVariant = 'primary' | 'secondary' | 'dark' | 'outline' | 'ghost' | 'danger'
/** Buttons: primary = Street Orange, secondary = Deep Navy, outline = surface with Warm Sand border. */
export function Btn({ title, onPress, variant = 'primary', disabled, loading, icon, style, big, testID }: {
  title: string; onPress?: () => void; variant?: BtnVariant; disabled?: boolean; loading?: boolean; icon?: ReactNode; style?: StyleProp<ViewStyle>; big?: boolean; testID?: string
}) {
  const bg = { primary: C.brand, secondary: C.navy, dark: C.navy, outline: '#fff', ghost: 'transparent', danger: C.errorText }[variant]
  const fg = variant === 'outline' || variant === 'ghost' ? C.ink : '#fff'
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: !!(disabled || loading), busy: !!loading }}
      style={({ pressed }) => [
        { minHeight: big ? 54 : 46, paddingHorizontal: 20, borderRadius: R.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: disabled ? C.starEmpty : bg, opacity: pressed ? 0.86 : 1 },
        variant === 'outline' && { borderWidth: 1.5, borderColor: C.line },
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={fg} /> : icon}
      <Text style={{ color: disabled ? C.sub : fg, fontWeight: '700', fontSize: big ? 16 : 14 }}>{title}</Text>
    </Pressable>
  )
}

export function Chip({ label, active, onPress, icon, tone = 'brand' }: { label: string; active?: boolean; onPress?: () => void; icon?: ReactNode; tone?: 'brand' | 'navy' }) {
  return (
    <Pressable
      onPress={() => { haptic(); onPress?.() }}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!active }}
      style={({ pressed }) => [s.chip, active && s.chipOn, active && tone === 'navy' && { backgroundColor: C.navy, borderColor: C.navy }, { opacity: pressed ? 0.8 : 1 }]}
    >
      {icon}
      <Text style={{ fontSize: 14, fontWeight: active ? '700' : '600', color: active ? '#fff' : C.ink }}>{label}</Text>
    </Pressable>
  )
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[s.card, style]}>{children}</View>
}

/* ---------- bottom sheet ---------- */

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const insets = useSafeAreaInsets()
  if (Platform.OS === 'web') {
    // On web the app is shown inside a phone frame, so the sheet must stay inside it (Modal would cover the page).
    if (!open) return null
    return (
      <View style={[StyleSheet.absoluteFill, { zIndex: 50, justifyContent: 'flex-end' }]}>
        <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.4)' }]} onPress={onClose} accessibilityLabel="Close" />
        <View style={[s.sheet, { paddingBottom: 20 }]} accessibilityViewIsModal role="dialog" aria-label={title}>
          <View style={s.grabber} />
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
            <Text style={[font.h2, { flex: 1 }]}>{title}</Text>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" style={s.iconBtn}><X size={20} color={C.ink} /></Pressable>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>{children}</ScrollView>
        </View>
      </View>
    )
  }
  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.4)' }]} onPress={onClose} accessibilityLabel="Close" />
        <View style={[s.sheet, { paddingBottom: 20 + insets.bottom }]} accessibilityViewIsModal>
          <View style={s.grabber} />
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
            <Text style={[font.h2, { flex: 1 }]}>{title}</Text>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" hitSlop={8} style={s.iconBtn}><X size={20} color={C.ink} /></Pressable>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>{children}</ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}

/* ---------- toast ---------- */

let pushToast: ((m: string) => void) | null = null
export function toast(m: string) { pushToast?.(m) }

export function ToastHost() {
  const [msg, setMsg] = useState<string | null>(null)
  const op = useRef(new Animated.Value(0)).current
  const insets = useSafeAreaInsets()
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>
    pushToast = (m) => {
      setMsg(m)
      Animated.timing(op, { toValue: 1, duration: 160, useNativeDriver: Platform.OS !== 'web' }).start()
      clearTimeout(t)
      t = setTimeout(() => Animated.timing(op, { toValue: 0, duration: 200, useNativeDriver: Platform.OS !== 'web' }).start(() => setMsg(null)), 2200)
    }
    return () => { pushToast = null }
  }, [op])
  if (!msg) return null
  return (
    <Animated.View pointerEvents="none" style={[s.toast, { bottom: 92 + insets.bottom, opacity: op }]} accessibilityLiveRegion="polite">
      <Text style={{ color: '#fff', fontWeight: '700', fontSize: 14 }}>{msg}</Text>
    </Animated.View>
  )
}

export const s = StyleSheet.create({
  demo: { backgroundColor: C.peach, borderRadius: 99, paddingHorizontal: 8, paddingVertical: 2 },
  demoTxt: { fontSize: 10, fontWeight: '600', color: C.brandText, letterSpacing: 0.3 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 20, paddingVertical: 10, minHeight: 56 },
  iconBtn: { width: 40, height: 40, borderRadius: 99, alignItems: 'center', justifyContent: 'center', marginLeft: -8 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 38, paddingHorizontal: 16, borderRadius: 99, borderWidth: 1, borderColor: C.line, backgroundColor: '#fff' },
  chipOn: { backgroundColor: C.brand, borderColor: C.brand },
  card: { backgroundColor: C.card, borderRadius: R.lg, padding: 16, ...(shadow as object) },
  sheet: { backgroundColor: '#fff', borderTopLeftRadius: 26, borderTopRightRadius: 26, paddingHorizontal: 20, paddingTop: 10, maxHeight: '88%' },
  grabber: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: C.line, marginBottom: 10 },
  toast: { position: 'absolute', alignSelf: 'center', backgroundColor: C.navy, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12, maxWidth: '90%' },
})
