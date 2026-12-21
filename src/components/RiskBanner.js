import { View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { T, Row } from '../ui';
import { C } from '../theme';
import { MAX_GRACES, RECENT_ORDERS, RESTRICTED_FACTOR } from '../domain/orders';

// Explains, in plain words, why the card is blocked and the limit reduced, and how to lift it.
export default function RiskBanner({ risk, compact }) {
  const router = useRouter();
  if (!risk?.restricted) return null;
  const lines = [];
  if (risk.reasons.includes('overdue')) lines.push(`عليك ${risk.overdue} قسط متأخر. سدّده ليُرفع التقييد.`);
  if (risk.reasons.includes('graces')) lines.push(`طلبت ${risk.graceInLast5} مهل في آخر ${RECENT_ORDERS} مشتريات، والحد المسموح ${MAX_GRACES}. يُرفع التقييد عندما تقل المهل في آخر ${RECENT_ORDERS} مشتريات.`);
  return (
    <Pressable onPress={() => router.push('/account/limit')} style={{ backgroundColor: C.badSoft, borderRadius: 16, padding: 14, gap: 6 }}>
      <Row gap={8}>
        <Ionicons name="shield-half" size={22} color={C.bad} />
        <T w="b" color={C.bad} style={{ flex: 1 }}>حسابك مقيّد مؤقتًا</T>
      </Row>
      {!compact && <T size={14}>لا يمكن استخدام البطاقة أو الاشتراك بها، وخُفّض حدّك الائتماني إلى {Math.round(RESTRICTED_FACTOR * 100)}%.</T>}
      {lines.map((l) => (
        <Row key={l} gap={6} style={{ alignItems: 'flex-start' }}>
          <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: C.bad, marginTop: 9 }} />
          <T size={13} color={C.ink} style={{ flex: 1 }}>{l}</T>
        </Row>
      ))}
    </Pressable>
  );
}
