import { Text, View, Pressable, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { C, F, R } from '../theme';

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

export function Screen({ children, scroll = true, style, edges = ['top'] }) {
  const Body = scroll ? ScrollView : View;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.ground }} edges={edges}>
      <Body
        style={scroll ? undefined : [{ flex: 1, padding: 18 }, style]}
        contentContainerStyle={scroll ? [{ padding: 18, paddingBottom: 40, gap: 14 }, style] : undefined}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </Body>
    </SafeAreaView>
  );
}

export const Card = ({ style, children, tone }) => (
  <View style={[s.card, tone === 'blue' && { backgroundColor: C.blue, borderColor: C.blue }, style]}>{children}</View>
);

export function Button({ title, onPress, kind = 'primary', disabled, loading, style, icon }) {
  const bg = { primary: C.blue, secondary: C.white, ghost: 'transparent', danger: C.bad, light: C.white }[kind];
  const fg = { primary: C.white, secondary: C.blue, ghost: C.blue, danger: C.white, light: C.blue }[kind];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      style={({ pressed }) => [
        s.btn,
        { backgroundColor: bg, opacity: disabled ? 0.4 : pressed ? 0.85 : 1 },
        kind === 'secondary' && { borderWidth: 1.5, borderColor: C.blue },
        style,
      ]}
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

export function Tag({ text, tone = 'mut' }) {
  const map = { ok: [C.okSoft, C.ok], warn: [C.warnSoft, C.warn], bad: [C.badSoft, C.bad], blue: [C.blueSoft, C.blue], mut: ['#ECE9E1', C.mut] };
  const [bg, fg] = map[tone];
  return (
    <View style={{ backgroundColor: bg, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 2, alignSelf: 'flex-start' }}>
      <T w="m" size={12} color={fg}>{text}</T>
    </View>
  );
}

export function Meter({ value, max, color = C.blue }) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  return (
    <View style={{ height: 8, borderRadius: 4, backgroundColor: C.line, overflow: 'hidden', flexDirection: 'row-reverse' }}>
      <View style={{ width: `${pct}%`, backgroundColor: color }} />
    </View>
  );
}

// The Pay leeway mark, redrawn from the logo.
export function Mark({ size = 40 }) {
  return (
    <Svg width={size * 0.7} height={size} viewBox="0 0 380 540">
      <Path d="M0 377 L224 377 L224 513 Q224 540 198 529 L8 390 Q0 384 0 377 Z" fill={C.blue2} />
      <Path d="M0 35 Q0 0 35 0 L190 0 A188.5 188.5 0 0 1 190 377 L0 377 Z" fill={C.blue} />
    </Svg>
  );
}

export function Logo({ size = 40 }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: size * 0.25, alignSelf: 'center' }}>
      <Mark size={size} />
      <View>
        <Text style={{ fontSize: size * 0.62, fontWeight: '800', color: C.blue, lineHeight: size * 0.68 }}>Pay</Text>
        <Text style={{ fontSize: size * 0.4, fontWeight: '700', color: C.blue, lineHeight: size * 0.46 }}>leeway</Text>
      </View>
    </View>
  );
}

export const Divider = () => <View style={{ height: 1, backgroundColor: C.line, marginVertical: 4 }} />;

const s = StyleSheet.create({
  card: { backgroundColor: C.card, borderRadius: R.card, padding: 16, gap: 8, borderWidth: 1, borderColor: '#DDD8CB' },
  btn: { minHeight: 52, borderRadius: R.btn, paddingHorizontal: 18, justifyContent: 'center' },
});
