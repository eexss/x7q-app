import { Text, View, Pressable, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { C, F, R, shadow } from '../theme';

// Right-to-left text without flipping the whole app (works the same in Expo Go).
export function T({ w = 'r', size = 16, color = C.ink, center, style, children, ...rest }) {
  return (
    <Text
      {...rest}
      style={[{ fontFamily: F[w], fontSize: size, color, textAlign: center ? 'center' : 'right', writingDirection: 'rtl', lineHeight: Math.round(size * 1.55) }, style]}
    >
      {children}
    </Text>
  );
}

export const Row = ({ style, children, gap = 8 }) => (
  <View style={[{ flexDirection: 'row-reverse', alignItems: 'center', gap }, style]}>{children}</View>
);

// Every screen sits under a blue status-bar area; `blue` makes the whole screen blue.
export function Screen({ children, scroll = true, style, blue }) {
  const bg = blue ? C.blue : C.ground;
  if (!scroll) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.blue }} edges={['top']}>
        <View style={[{ flex: 1, padding: 18, backgroundColor: bg }, style]}>{children}</View>
      </SafeAreaView>
    );
  }
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.blue }} edges={['top']}>
      <ScrollView
        style={{ flex: 1, backgroundColor: bg }}
        bounces={false}
        contentContainerStyle={[{ padding: 18, paddingBottom: 40, gap: 14, flexGrow: 1 }, style]}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

// Full-width blue band at the top of a screen.
export function Header({ title, sub, onBack, children, style }) {
  return (
    <View style={[{ backgroundColor: C.blue, marginHorizontal: -18, marginTop: -18, paddingHorizontal: 18, paddingTop: 14, paddingBottom: 22, borderBottomLeftRadius: 26, borderBottomRightRadius: 26, gap: 6 }, style]}>
      {onBack && (
        <Pressable onPress={onBack} hitSlop={12} style={{ alignSelf: 'flex-end', marginBottom: 4 }}>
          <Row gap={4}><Ionicons name="chevron-forward" size={22} color={C.white} /><T w="s" color={C.white}>رجوع</T></Row>
        </Pressable>
      )}
      {!!title && <T w="b" size={26} color={C.white}>{title}</T>}
      {!!sub && <T size={14} color={C.onBlue}>{sub}</T>}
      {children}
    </View>
  );
}

export const Card = ({ style, children, tone }) => (
  <View style={[s.card, tone === 'blue' && { backgroundColor: C.blue }, tone === 'soft' && { backgroundColor: C.blueSoft, ...noShadow }, style]}>{children}</View>
);

export function Button({ title, onPress, kind = 'primary', disabled, loading, style, icon }) {
  const bg = { primary: C.blue, secondary: C.blueSoft, ghost: 'transparent', ghostLight: 'transparent', danger: C.bad, light: C.white }[kind];
  const fg = { primary: C.white, secondary: C.blue, ghost: C.blue, ghostLight: C.white, danger: C.white, light: C.blue }[kind];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      style={({ pressed }) => [s.btn, { backgroundColor: bg, opacity: disabled ? 0.4 : pressed ? 0.85 : 1 }, style]}
    >
      {loading ? <ActivityIndicator color={fg} /> : (
        <Row gap={8} style={{ justifyContent: 'center' }}>
          {icon}
          <T w="s" size={16} color={fg} center>{title}</T>
        </Row>
      )}
    </Pressable>
  );
}

// A selectable option: solid blue when chosen, plain white otherwise (no outlines).
export function Choice({ on, onPress, disabled, children, style }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [s.card, { padding: 14, gap: 4, opacity: disabled ? 0.45 : pressed ? 0.9 : 1 }, on && { backgroundColor: C.blue }, style]}
    >
      {typeof children === 'function' ? children(on) : children}
    </Pressable>
  );
}

// Two or three options side by side, like a segmented control.
export function Segments({ options, value, onChange }) {
  return (
    <Row gap={6} style={{ backgroundColor: C.blueSoft, borderRadius: 14, padding: 4 }}>
      {options.map(([k, label]) => (
        <Pressable key={k} onPress={() => onChange(k)} style={{ flex: 1, minHeight: 42, borderRadius: 11, justifyContent: 'center', backgroundColor: value === k ? C.blue : 'transparent' }}>
          <T w="s" size={15} color={value === k ? C.white : C.blue} center>{label}</T>
        </Pressable>
      ))}
    </Row>
  );
}

export function Tag({ text, tone = 'mut' }) {
  const map = { ok: [C.okSoft, C.ok], warn: [C.warnSoft, C.warn], bad: [C.badSoft, C.bad], blue: [C.blueSoft, C.blue], mut: ['#EDF0F7', C.mut], white: ['rgba(255,255,255,0.2)', C.white] };
  const [bg, fg] = map[tone];
  return (
    <View style={{ backgroundColor: bg, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 2, alignSelf: 'flex-start' }}>
      <T w="m" size={12} color={fg}>{text}</T>
    </View>
  );
}

export function Meter({ value, max, color = C.blue, track = C.line }) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  return (
    <View style={{ height: 8, borderRadius: 4, backgroundColor: track, overflow: 'hidden', flexDirection: 'row-reverse' }}>
      <View style={{ width: `${pct}%`, backgroundColor: color, borderRadius: 4 }} />
    </View>
  );
}

// The Pay leeway mark, redrawn from the logo. `light` draws it in white for blue backgrounds.
export function Mark({ size = 40, light }) {
  return (
    <Svg width={size * 0.7} height={size} viewBox="0 0 380 540">
      <Path d="M0 377 L224 377 L224 513 Q224 540 198 529 L8 390 Q0 384 0 377 Z" fill={light ? 'rgba(255,255,255,0.55)' : '#678BDA'} />
      <Path d="M0 35 Q0 0 35 0 L190 0 A188.5 188.5 0 0 1 190 377 L0 377 Z" fill={light ? C.white : C.blueDeep} />
    </Svg>
  );
}

export function Logo({ size = 40, light }) {
  const color = light ? C.white : C.blueDeep;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: size * 0.25, alignSelf: 'center' }}>
      <Mark size={size} light={light} />
      <View>
        <Text style={{ fontSize: size * 0.62, fontWeight: '800', color, lineHeight: size * 0.68 }}>Pay</Text>
        <Text style={{ fontSize: size * 0.4, fontWeight: '700', color, lineHeight: size * 0.46 }}>leeway</Text>
      </View>
    </View>
  );
}

export const Divider = () => <View style={{ height: 1, backgroundColor: C.line, marginVertical: 4 }} />;

const noShadow = { shadowOpacity: 0, elevation: 0 };
const s = StyleSheet.create({
  card: { backgroundColor: C.card, borderRadius: R.card, padding: 16, gap: 8, ...shadow },
  btn: { minHeight: 52, borderRadius: R.btn, paddingHorizontal: 18, justifyContent: 'center' },
});
