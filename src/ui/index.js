import { createContext, useContext, useEffect, useMemo, useRef } from 'react';
import { Text, View, Pressable, ScrollView, ActivityIndicator, PanResponder, Platform, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { C, F, W, R, shadow, isDark } from '../theme';
import { RIYAL } from '../domain/money';
import { useLang, trChildren, ROWDIR, TALIGN, WDIR, START, BACKCHEV, isEn } from '../i18n';

// Inside a top summary card, white text and on-blue text take that card's own colors,
// so the card can be a light blue (light mode) or a dark card (dark mode) without editing each screen.
const HeroCtx = createContext(false);
export const heroColor = (color) => (color === C.white ? C.onHero : color === C.onBlue ? C.onHero2 : color);

// System fonts may not have the new riyal sign yet, so each one is drawn in the bundled riyal font.
function withRiyal(node, bold) {
  const one = (s, k) => {
    if (typeof s !== 'string' || !s.includes(RIYAL)) return s;
    const parts = s.split(RIYAL);
    return parts.flatMap((p, i) => (i === 0 ? [p] : [<Text key={`${k}-${i}`} style={{ fontFamily: bold ? 'SaudiRiyal-Bold' : 'SaudiRiyal', fontWeight: 'normal' }}>{RIYAL}</Text>, p])).filter((p) => p !== '');
  };
  if (typeof node === 'string') return node.includes(RIYAL) ? one(node, 'r') : node;
  if (Array.isArray(node)) return node.flatMap((c, i) => one(c, 'r' + i));
  return node;
}

// Text follows the app language: right-to-left Arabic or left-to-right English.
// `exact` keeps the given color even inside a top card (used for white text on a blue fill).
export function T({ w = 'r', size = 16, color, center, style, children, exact, ...rest }) {
  useLang();
  if (useContext(HeroCtx) && !exact) color = heroColor(color);
  return (
    <Text
      {...rest}
      style={[{ fontFamily: F[w], fontWeight: w === 'b' && size >= 24 ? '700' : W[w], fontSize: size, color: color || C.ink, textAlign: center ? 'center' : TALIGN(), writingDirection: WDIR(), lineHeight: Math.round(size * 1.6) }, style]}
    >
      {withRiyal(trChildren(children), w === 'b' || w === 's')}
    </Text>
  );
}

export const Row = ({ style, children, gap = 10 }) => {
  useLang();
  return <View style={[{ flexDirection: ROWDIR(), alignItems: 'center', gap }, style]}>{children}</View>;
};

// A calm page on the beige (or dark) ground. `tabs` leaves room for the floating tab bar.
// Swipe back with a finger from the edge the language reads from: the right edge in Arabic, the left in English.
// On iPhone in English the system's own swipe does this, so ours only runs in Arabic there (and always on the web).
const BackCtx = createContext(null);
const EDGE = 32;

function useEdgeSwipe(backRef) {
  const { width } = useWindowDimensions();
  return useMemo(() => {
    const on = () => !!backRef.current && (!isEn() || Platform.OS === 'web');
    const fromEdge = (x) => (isEn() ? x <= EDGE : x >= width - EDGE);
    // x0 is only filled in once the gesture is granted, so the start point comes from where the finger is now minus how far it moved.
    const ok = (g) => fromEdge(g.moveX - g.dx) && Math.abs(g.dx) > 12 && Math.abs(g.dx) > Math.abs(g.dy) * 2 && (isEn() ? g.dx > 0 : g.dx < 0);
    return PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, g) => on() && ok(g),
      onPanResponderRelease: (_, g) => { if (Math.abs(g.dx) > 60 && backRef.current) backRef.current(); },
      onPanResponderTerminationRequest: () => false,
    }).panHandlers;
  }, [width, backRef]);
}

export function Screen({ children, scroll = true, style, blue, tabs }) {
  useLang();
  const backRef = useRef(null);
  const swipe = useEdgeSwipe(backRef);
  const bg = blue ? C.blue : C.ground;
  const pad = { padding: 20, paddingBottom: tabs ? 130 : 48, gap: 18 };
  if (!scroll) {
    return (
      <BackCtx.Provider value={backRef}>
        <SafeAreaView style={{ flex: 1, backgroundColor: bg }} edges={['top']} {...swipe}>
          <View style={[{ flex: 1, padding: 20, backgroundColor: bg }, style]}>{children}</View>
        </SafeAreaView>
      </BackCtx.Provider>
    );
  }
  return (
    <BackCtx.Provider value={backRef}>
      <SafeAreaView style={{ flex: 1, backgroundColor: bg }} edges={['top']} {...swipe}>
        <ScrollView style={{ flex: 1, backgroundColor: bg }} contentContainerStyle={[pad, { flexGrow: 1 }, style]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
      </SafeAreaView>
    </BackCtx.Provider>
  );
}

// A plain page title. Anything passed inside appears in one rounded summary card.
export function Header({ title, sub, onBack, children, style }) {
  useLang();
  const backRef = useContext(BackCtx);
  useEffect(() => {
    if (!backRef) return undefined;
    backRef.current = onBack || null;
    return () => { backRef.current = null; };
  }, [backRef, onBack]);
  return (
    <View style={{ gap: 6 }}>
      {onBack && (
        <Pressable onPress={onBack} hitSlop={12} style={{ alignSelf: START(), marginBottom: 2 }}>
          <Row gap={2}><Ionicons name={BACKCHEV()} size={20} color={C.blue} /><T w="s" size={15} color={C.blue}>رجوع</T></Row>
        </Pressable>
      )}
      {!!title && <T w="b" size={27}>{title}</T>}
      {!!sub && <T size={15} color={C.mut}>{sub}</T>}
      {!!children && (
        <HeroCtx.Provider value>
          <View style={[{ backgroundColor: C.homeCard, borderRadius: 26, padding: 22, gap: 6, marginTop: title || onBack ? 8 : 0 }, style]}>{children}</View>
        </HeroCtx.Provider>
      )}
    </View>
  );
}

export const Card = ({ style, children, tone }) => {
  const box = <View style={[cardStyle(), tone === 'blue' && { backgroundColor: C.homeCard }, tone === 'soft' && { backgroundColor: C.blueSoft, shadowOpacity: 0, elevation: 0 }, style]}>{children}</View>;
  return tone === 'blue' ? <HeroCtx.Provider value>{box}</HeroCtx.Provider> : box;
};

export function Button({ title, onPress, kind = 'primary', disabled, loading, style, icon }) {
  const bg = { primary: C.fill, secondary: C.blueSoft, ghost: 'transparent', ghostLight: 'transparent', danger: C.bad, light: isDark() ? C.chip : C.white }[kind];
  const fg = { primary: C.white, secondary: C.blue, ghost: C.blue, ghostLight: C.white, danger: C.white, light: isDark() ? C.ink : C.blue }[kind];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      style={({ pressed }) => [{ minHeight: 54, borderRadius: R.btn, paddingHorizontal: 20, justifyContent: 'center', backgroundColor: bg, opacity: disabled ? 0.4 : pressed ? 0.85 : 1 }, style]}
    >
      {loading ? <ActivityIndicator color={fg} /> : (
        <Row gap={8} style={{ justifyContent: 'center' }}>
          {icon}
          <HeroCtx.Provider value={false}><T w="s" size={16} color={fg} center>{title}</T></HeroCtx.Provider>
        </Row>
      )}
    </Pressable>
  );
}

// A selectable option: solid blue when chosen, plain card otherwise (no outlines).
export function Choice({ on, onPress, disabled, children, style }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [cardStyle(), { padding: 18, gap: 6, opacity: disabled ? 0.45 : pressed ? 0.9 : 1 }, on && { backgroundColor: C.fill }, style]}
    >
      {typeof children === 'function' ? children(on) : children}
    </Pressable>
  );
}

// Options side by side, as one pill switch: a soft track, a raised pill behind the choice,
// the chosen word in blue. Colors follow light and dark mode.
export function Segments({ options, value, onChange }) {
  return (
    <Row gap={4} style={{ backgroundColor: C.segTrack, borderRadius: 26, padding: 4 }}>
      {options.map(([k, label]) => {
        const on = value === k;
        return (
          <Pressable key={k} onPress={() => onChange(k)} accessibilityRole="button" accessibilityState={{ selected: on }}
            style={[{ flex: 1, minHeight: 44, borderRadius: 22, justifyContent: 'center', paddingHorizontal: 8 }, on && { backgroundColor: C.segPill, shadowColor: '#000', shadowOpacity: isDark() ? 0 : 0.08, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: on ? 2 : 0 }]}>
            <T w={on ? 's' : 'm'} size={15} color={on ? C.blue : C.mut} center>{label}</T>
          </Pressable>
        );
      })}
    </Row>
  );
}

export function Tag({ text, tone = 'mut' }) {
  const hero = useContext(HeroCtx);
  const map = { ok: [C.okSoft, C.ok], warn: [C.warnSoft, C.warn], bad: [C.badSoft, C.bad], blue: [C.blueSoft, C.blue], mut: [C.chip, C.mut], white: hero ? [C.heroTrack, C.onHero] : ['rgba(255,255,255,0.2)', C.white] };
  const [bg, fg] = map[tone];
  return (
    <View style={{ backgroundColor: bg, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3, alignSelf: 'flex-start' }}>
      <T w="m" size={12} color={fg}>{text}</T>
    </View>
  );
}

export function Meter({ value, max, color, track }) {
  if (useContext(HeroCtx)) { color = color === C.white ? C.fill : color; if (track && track.startsWith('rgba(255')) track = C.heroTrack; }
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  return (
    <View style={{ height: 8, borderRadius: 4, backgroundColor: track || C.line, overflow: 'hidden', flexDirection: ROWDIR() }}>
      <View style={{ width: `${pct}%`, backgroundColor: color || C.fill, borderRadius: 4 }} />
    </View>
  );
}

// The Pay leeway mark, redrawn from the logo: the tail is the logo blue at 55% opacity,
// so the background shows through it exactly as in the transparent logo file.
// `light` draws it in white for blue backgrounds.
export function Mark({ size = 40, light }) {
  return (
    <Svg width={size * 0.7} height={size} viewBox="0 0 380 540">
      <Path d="M0 377 L224 377 L224 513 Q224 540 198 529 L8 390 Q0 384 0 377 Z" fill={light ? C.white : '#0146E0'} fillOpacity={0.55} />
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

export const Divider = () => <View style={{ height: 1, backgroundColor: C.line, marginVertical: 6 }} />;

const cardStyle = () => ({ backgroundColor: C.card, borderRadius: R.card, padding: 20, gap: 10, ...shadow });
