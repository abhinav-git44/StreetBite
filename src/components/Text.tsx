import { createContext, forwardRef, useContext } from 'react'
import { StyleSheet, Text as RNText, TextInput as RNTextInput, type TextInputInstance, type TextInputProps, type TextProps, type TextStyle } from 'react-native'
import { C, F } from '../theme'

const BY_WEIGHT: Record<string, string> = {
  '100': F.regular, '200': F.regular, '300': F.regular, '400': F.regular, normal: F.regular,
  '500': F.medium, '600': F.semibold, '700': F.bold, bold: F.bold, '800': F.extrabold, '900': F.extrabold,
}

/** Maps fontWeight to the matching Manrope file, because custom fonts don't synthesise weights reliably. */
function withFont(style: TextProps['style'], fallbackWeight?: string) {
  const flat = (StyleSheet.flatten(style) ?? {}) as TextStyle
  if (flat.fontFamily) return style // explicit family (logo script, monospace) wins
  const w = flat.fontWeight ? String(flat.fontWeight) : fallbackWeight
  if (!w) return style // no weight: inherit the parent's family (nested text)
  return [style, { fontFamily: BY_WEIGHT[w] ?? F.regular, fontWeight: undefined }]
}

const Nested = createContext(false)

/** App-wide Text: Manrope, Charcoal by default. Text inside Text inherits colour and font from its parent. */
export function Text(props: TextProps) {
  const nested = useContext(Nested)
  const { style, children, ...rest } = props
  const st = nested ? withFont(style) : withFont([{ color: C.ink }, style], '400')
  return <RNText {...rest} style={st}><Nested.Provider value>{children}</Nested.Provider></RNText>
}

export const TextInput = forwardRef<TextInputInstance, TextInputProps>(function TextInput({ style, ...rest }, ref) {
  return <RNTextInput ref={ref} placeholderTextColor={C.muted} {...rest} style={withFont([{ color: C.ink }, style], '500')} />
})
