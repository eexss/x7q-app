import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { T, Row } from '../ui';
import { C } from '../theme';
import { fmt, dateAr } from '../format';
import { ROWDIR } from '../i18n';
import { toneColor } from '../theme';
import { payTone } from '../domain/features';

// Grows from 0 to 1 over `ms` when the screen opens: the charts fill in instead of appearing at once.
function useGrow(ms = 700, key = '') {
  const [p, setP] = useState(0);
  useEffect(() => {
    let frame, start;
    const step = (t) => {
      if (start === undefined) start = t;
      const x = Math.min(1, (t - start) / ms);
      setP(1 - (1 - x) ** 3);
      if (x < 1) frame = requestAnimationFrame(step);
    };
    setP(0);
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [key]);
  return p;
}

// Paid against remaining, as a ring with the paid share in the middle.
export function PaidRing({ summary, size = 128 }) {
  const p = useGrow(800, summary.total);
  const stroke = 14;
  const r = (size - stroke) / 2;
  const len = 2 * Math.PI * r;
  const shown = summary.ratio * p;
  const tone = toneColor(payTone(summary.paid, summary.total));
  return (
    <Row gap={18} style={{ alignItems: 'center' }}>
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={C.line} strokeWidth={stroke} fill="none" />
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={tone} strokeWidth={stroke} fill="none"
            strokeDasharray={`${len} ${len}`} strokeDashoffset={len * (1 - shown)} strokeLinecap="round" />
        </Svg>
        <T w="b" size={24} center>{Math.round(shown * 100)}%</T>
        <T size={11} color={C.mut} center>مدفوع</T>
      </View>
      <View style={{ flex: 1, gap: 10 }}>
        <Legend color={tone} label="دفعت" value={fmt(summary.paid)} />
        <Legend color={C.line} label="المتبقي" value={fmt(summary.remaining)} />
        <View style={{ height: 1, backgroundColor: C.line }} />
        <Legend label="الإجمالي" value={fmt(summary.total)} />
      </View>
    </Row>
  );
}

function Legend({ color, label, value }) {
  return (
    <Row gap={8} style={{ justifyContent: 'space-between' }}>
      <Row gap={6}>
        {color ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color }} /> : <View style={{ width: 10 }} />}
        <T size={13} color={C.mut}>{label}</T>
      </Row>
      <T w="s" size={14}>{value}</T>
    </Row>
  );
}

// One bar per coming month; the heaviest month stands out.
export function MonthBars({ months, height = 120 }) {
  const p = useGrow(700, months.map((m) => m.key + m.amount).join());
  const max = Math.max(...months.map((m) => m.amount), 1);
  return (
    <View style={{ flexDirection: ROWDIR(), alignItems: 'flex-end', gap: 10, height: height + 44 }}>
      {months.map((m) => {
        const top = m.amount === max;
        return (
          <View key={m.key} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
            <T size={10} color={top ? C.ink : C.mut} center numberOfLines={1}>{Math.round(m.amount).toLocaleString('en-US')}</T>
            <View style={{ width: '70%', maxWidth: 34, height: Math.max(6, (m.amount / max) * height * p), borderRadius: 10, backgroundColor: top ? C.fill : C.blueSoft }} />
            <T size={11} color={top ? C.ink : C.mut} center numberOfLines={1}>{dateAr(m.key + '-01').split(' ')[1]}</T>
          </View>
        );
      })}
    </View>
  );
}

// Each unfinished purchase as a progress bar.
export function PurchaseBars({ orders }) {
  const p = useGrow(700, orders.length);
  return (
    <View style={{ gap: 12 }}>
      {orders.map((o) => (
        <View key={o.id} style={{ gap: 6 }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <T w="s" size={14}>{o.merchant}</T>
            <T size={12} color={C.mut}>{fmt(o.paid)} من {fmt(o.total)}</T>
          </Row>
          <View style={{ height: 8, borderRadius: 4, backgroundColor: C.line, overflow: 'hidden', flexDirection: ROWDIR() }}>
            <View style={{ width: `${(o.paid / o.total) * 100 * p}%`, backgroundColor: C.fill, borderRadius: 4 }} />
          </View>
        </View>
      ))}
    </View>
  );
}

// Compact ring for inside a card: a share of a whole, with the percentage in the middle.
export function MiniRing({ value, max, size = 54, color, track, label }) {
  const p = useGrow(700, `${value}/${max}`);
  const stroke = 6;
  const r = (size - stroke) / 2;
  const len = 2 * Math.PI * r;
  const share = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0;
  return (
    <View style={{ alignItems: 'center', gap: 2 }}>
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={track || C.line} strokeWidth={stroke} fill="none" />
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={color || C.fill} strokeWidth={stroke} fill="none"
            strokeDasharray={`${len} ${len}`} strokeDashoffset={len * (1 - share * p)} strokeLinecap="round" />
        </Svg>
        <T w="s" size={Math.round(size * 0.2)} center>{Math.round(share * p * 100)}%</T>
      </View>
      {!!label && <T size={10} color={C.mut} center>{label}</T>}
    </View>
  );
}

// Compact bar strip: one thin bar per period, the latest or chosen one stands out, short labels under it.
export function MiniBars({ items, height = 40, highlight = 'max', color, title }) {
  const p = useGrow(600, items.map((m) => m.key + m.amount).join());
  const max = Math.max(...items.map((m) => m.amount), 1);
  const hi = highlight === 'last' ? items.length - 1 : items.findIndex((m) => m.amount === max);
  if (!items.length) return null;
  return (
    <View style={{ gap: 4 }}>
      {!!title && <T size={11} color={C.mut}>{title}</T>}
      <View style={{ flexDirection: ROWDIR(), alignItems: 'flex-end', gap: 6, height }}>
        {items.map((m, k) => (
          <View key={m.key} style={{ flex: 1, height: Math.max(4, (m.amount / max) * height * p), borderRadius: 4, backgroundColor: k === hi ? (color || C.fill) : C.blueSoft }} />
        ))}
      </View>
      <View style={{ flexDirection: ROWDIR(), gap: 6 }}>
        {items.map((m, k) => (
          <T key={m.key} size={9} color={k === hi ? C.ink : C.mut} center style={{ flex: 1 }} numberOfLines={1}>{dateAr(m.key + '-01').split(' ')[1]}</T>
        ))}
      </View>
    </View>
  );
}
