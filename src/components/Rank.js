import { View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { T, Row, Meter } from '../ui';
import { C } from '../theme';
import { LEVEL_PERKS } from '../domain/features';
import { isDark } from '../theme';

// Small rank pill shown next to the member's name.
export function RankBadge({ trust, size = 'm' }) {
  const small = size === 's';
  return (
    <Row gap={4} style={{ backgroundColor: isDark() ? 'rgba(255,255,255,0.08)' : C.chip, borderRadius: 20, paddingHorizontal: small ? 8 : 10, paddingVertical: small ? 2 : 3, alignSelf: 'center' }}>
      <Ionicons name={trust.id === 'diamond' ? 'diamond' : 'medal'} size={small ? 12 : 14} color={C.icon} />
      <T w="s" size={small ? 11 : 12} color={C.ink}>{trust.name}</T>
    </Row>
  );
}

// How far to the next rank and what it brings. At the top it celebrates the Platinum card.
export function NextRank({ trust, onPress }) {
  if (!trust.next) {
    return (
      <Pressable onPress={onPress} style={{ backgroundColor: C.chip, borderRadius: 18, padding: 14, gap: 6 }}>
        <Row gap={8}>
          <Ionicons name="diamond" size={18} color={C.icon} />
          <T w="s" style={{ flex: 1 }}>وصلت لأعلى رتبة</T>
        </Row>
        <T size={13} color={C.mut}>بطاقتك البلاتينية مجانًا بلا رسوم اشتراك، وحدّك أعلى بـ 50%.</T>
      </Pressable>
    );
  }
  const next = trust.next;
  return (
    <Pressable onPress={onPress} style={{ backgroundColor: C.chip, borderRadius: 18, padding: 14, gap: 10 }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <T w="s" style={{ flex: 1 }}>الترقية إلى {next.name}</T>
        <T w="b" size={13} color={C.blue}>{trust.onTime} / {next.min}</T>
      </Row>
      <Meter value={trust.onTime - trust.min} max={next.min - trust.min} color={C.fill} />
      <T size={13} color={C.mut}>باقي {trust.toNext} قسط تدفعه في موعده</T>
      <Row gap={6}>
        <Ionicons name="flash" size={14} color={C.icon} />
        <T size={13} style={{ flex: 1 }}>ادفع مبكرًا لتترقّى أسرع: القسط المدفوع قبل موعده بثلاثة أيام يُحسب مرتين</T>
      </Row>
      <View style={{ gap: 4 }}>
        <T size={13} w="s" color={C.mut}>ستحصل على:</T>
        {LEVEL_PERKS[next.id].map((p) => (
          <Row key={p} gap={6}>
            <Ionicons name={p.includes('البلاتينية') ? 'card' : 'sparkles'} size={14} color={C.icon} />
            <T size={13} style={{ flex: 1 }}>{p}</T>
          </Row>
        ))}
      </View>
    </Pressable>
  );
}
