import { useRef } from 'react';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Defs, LinearGradient, Stop, Rect, Circle, Path } from 'react-native-svg';
import { T, Row, Mark } from '../ui';

let seq = 0;

// The premium card: deep navy into the logo's blue, a fine diagonal pattern, a gold chip and a masked number.
// A frozen card turns grey with a snow badge; `muted` is the faded preview before subscribing.
// `platinum` is the top-rank card: brushed graphite and silver, given free to Diamond members.
export default function CardFace({ last4, expiry, name, frozen, muted, plan, platinum, badge = 'مجمّدة' }) {
  const g = frozen ? ['#9AA2B5', '#6F778B', '#565E72'] : platinum ? ['#22262E', '#5B616D', '#A9AEB8'] : ['#071541', '#0A2C9A', '#0146E0'];
  const chip = platinum ? ['#F4F5F7', '#B9BDC6', '#E3E5EA'] : ['#F3D98B', '#C9A24B', '#E8C772'];
  const id = useRef('cardg' + ++seq).current; // unique per card so gradients never clash
  return (
    <View style={{ aspectRatio: 1.586, borderRadius: 22, overflow: 'hidden', opacity: muted ? 0.6 : 1, shadowColor: '#061440', shadowOpacity: 0.35, shadowRadius: 18, shadowOffset: { width: 0, height: 10 }, elevation: 10 }}>
      <Svg width="100%" height="100%" viewBox="0 0 316 200" preserveAspectRatio="none" style={{ position: 'absolute' }}>
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={g[0]} />
            <Stop offset="0.55" stopColor={g[1]} />
            <Stop offset="1" stopColor={g[2]} />
          </LinearGradient>
          <LinearGradient id={id + 'c'} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={chip[0]} />
            <Stop offset="0.5" stopColor={chip[1]} />
            <Stop offset="1" stopColor={chip[2]} />
          </LinearGradient>
        </Defs>
        <Rect width="316" height="200" fill={`url(#${id})`} />
        {[...Array(9)].map((_, i) => (
          <Path key={i} d={`M${-60 + i * 48} 200 L${40 + i * 48} 0`} stroke="rgba(255,255,255,0.045)" strokeWidth="14" />
        ))}
        <Circle cx="290" cy="-10" r="90" fill={platinum ? 'rgba(255,255,255,0.12)' : 'rgba(103,139,218,0.18)'} />
        <Circle cx="20" cy="210" r="70" fill="rgba(255,255,255,0.05)" />
        <Rect x="24" y="78" width="40" height="30" rx="6" fill={`url(#${id}c)`} opacity={frozen ? 0.5 : 1} />
        <Path d="M24 93 H64 M37 78 V108 M51 78 V108" stroke="rgba(120,90,20,0.45)" strokeWidth="1" />
      </Svg>
      <View style={{ flex: 1, padding: 20, justifyContent: 'space-between' }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Row gap={8}>
            <Mark size={30} light />
            <View>
              <T w="b" size={17} color="#fff" style={{ writingDirection: 'ltr', lineHeight: 20 }}>Pay leeway</T>
              {!!(plan || platinum) && <T w="m" size={10} color={platinum ? '#E9EBEF' : '#E8C772'} style={{ writingDirection: 'ltr', textAlign: 'left', letterSpacing: 2, lineHeight: 13 }}>{platinum ? 'PLATINUM' : 'PLUS'}</T>}
            </View>
          </Row>
          {frozen ? (
            <Row gap={4} style={{ backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 }}>
              <Ionicons name={badge === 'مجمّدة' ? 'snow' : 'pause-circle'} size={14} color="#fff" /><T w="s" size={12} color="#fff">{badge}</T>
            </Row>
          ) : (
            <Ionicons name="wifi" size={22} color="rgba(255,255,255,0.85)" style={{ transform: [{ rotate: '90deg' }] }} />
          )}
        </Row>
        <View style={{ gap: 4 }}>
          <T w="s" size={19} color="#fff" style={{ writingDirection: 'ltr', textAlign: 'left', letterSpacing: 2 }}>{last4 ? `••••  ••••  ••••  ${last4}` : '••••  ••••  ••••  ••••'}</T>
          <Row style={{ justifyContent: 'space-between' }}>
            <T w="m" size={13} color="rgba(255,255,255,0.92)">{name || 'بطاقة رقمية'}</T>
            <T size={13} color="rgba(255,255,255,0.92)" style={{ writingDirection: 'ltr' }}>{expiry || 'MM/YY'}</T>
          </Row>
        </View>
      </View>
    </View>
  );
}
