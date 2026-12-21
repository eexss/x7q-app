import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { T, Row, Tag, Meter } from '../ui';
import { C } from '../theme';
import { fmt, CONTRACT_NAME, dateAr } from '../format';
import { remaining, instStatus, isDone } from '../domain/orders';
import { PLANS } from '../domain/plans';

export function orderTag(order, today) {
  if (isDone(order)) return <Tag text="مكتمل" tone="ok" />;
  if (order.installments.some((i) => instStatus(i, today) === 'overdue')) return <Tag text="متأخر" tone="bad" />;
  if (order.hardship?.length) return <Tag text="مُمهل" tone="warn" />;
  return <Tag text="نشط" tone="blue" />;
}

export default function OrderCard({ order, today }) {
  const router = useRouter();
  const paid = order.grand - remaining(order);
  const next = order.installments.find((i) => !i.paid);
  return (
    <Pressable
      onPress={() => router.push(`/order/${order.id}`)}
      style={({ pressed }) => ({ backgroundColor: C.card, borderRadius: 18, padding: 16, gap: 8, borderWidth: 1, borderColor: '#DDD8CB', opacity: pressed ? 0.85 : 1 })}
    >
      <Row style={{ justifyContent: 'space-between' }}>
        <View style={{ flex: 1 }}>
          <T w="s" size={17}>{order.merchant}</T>
          <T size={13} color={C.mut}>{CONTRACT_NAME[order.contract]} · {PLANS[order.planId].label}</T>
        </View>
        {orderTag(order, today)}
      </Row>
      <Meter value={paid} max={order.grand} />
      <Row style={{ justifyContent: 'space-between' }}>
        <T size={13} color={C.mut}>دفعت {fmt(paid)} من {fmt(order.grand)}</T>
        {next && <T size={13} color={C.mut}>القادم {dateAr(next.due, false)}</T>}
      </Row>
    </Pressable>
  );
}
