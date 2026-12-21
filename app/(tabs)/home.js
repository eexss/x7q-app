import { View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, T, Row, Card, Button, Meter, Mark } from '../../src/ui';
import { C } from '../../src/theme';
import { useStore } from '../../src/store';
import { fmt, dateAr } from '../../src/format';
import { outstanding, instStatus, isDone } from '../../src/domain/orders';
import { LIMITS } from '../../src/domain/plans';
import OrderCard from '../../src/components/OrderCard';

export default function Home() {
  const router = useRouter();
  const { state, today } = useStore();
  const orders = state.orders;
  const active = orders.filter((o) => !isDone(o));
  const upcoming = active
    .flatMap((o) => o.installments.filter((i) => !i.paid).map((i) => ({ ...i, order: o })))
    .sort((a, b) => a.due.localeCompare(b.due));
  const next = upcoming[0];
  const overdue = upcoming.filter((i) => instStatus(i, today) === 'overdue');
  const usedShort = outstanding(orders, 'short');
  const usedLong = outstanding(orders, 'long');

  return (
    <Screen>
      <Row style={{ justifyContent: 'space-between' }}>
        <View>
          <T size={14} color={C.mut}>أهلًا</T>
          <T w="b" size={22}>{state.user?.name}</T>
        </View>
        <Mark size={38} />
      </Row>

      {overdue.length > 0 && (
        <Pressable onPress={() => router.push('/help')}>
          <Card style={{ backgroundColor: C.badSoft, borderColor: '#F2C2BC' }}>
            <Row>
              <Ionicons name="alert-circle" size={22} color={C.bad} />
              <T w="s" color={C.bad} style={{ flex: 1 }}>عليك {overdue.length} قسط متأخر — لا غرامات، وإن تعسّرت اطلب مهلة</T>
            </Row>
          </Card>
        </Pressable>
      )}

      <Card tone="blue" style={{ padding: 20, gap: 4 }}>
        <T color="#C9D6FA" size={14}>القسط القادم</T>
        {next ? (
          <>
            <T w="b" size={36} color={C.white}>{fmt(next.amount)}</T>
            <T color="#E4EBFD">{dateAr(next.due)} · {next.order.merchant}</T>
            <Button title="ادفع الآن" kind="light" style={{ marginTop: 12 }} onPress={() => router.push(`/order/${next.order.id}`)} />
          </>
        ) : (
          <>
            <T w="b" size={24} color={C.white}>لا أقساط عليك</T>
            <T color="#E4EBFD">امسح رمز الدفع في أي متجر شريك لتبدأ</T>
          </>
        )}
      </Card>

      <Pressable onPress={() => router.push('/scan')} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
        <Card style={{ borderColor: C.blue2, borderWidth: 1.5 }}>
          <Row gap={14}>
            <View style={{ width: 48, height: 48, borderRadius: 14, backgroundColor: C.blue, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="qr-code" size={24} color={C.white} />
            </View>
            <View style={{ flex: 1 }}>
              <T w="s" size={17}>امسح رمز الدفع</T>
              <T size={14} color={C.mut}>من صفحة الدفع في المتجر</T>
            </View>
            <Ionicons name="chevron-back" size={20} color={C.mut} />
          </Row>
        </Card>
      </Pressable>

      <Card>
        <T w="s" size={16}>المتاح لك</T>
        <Limit label="4 دفعات بلا زيادة" used={usedShort} max={LIMITS.short} />
        <Limit label="مرابحة 6 و12 شهرًا" used={usedLong} max={LIMITS.long} />
      </Card>

      {active.length > 0 && <T w="s" size={17} style={{ marginTop: 6 }}>مشترياتك الحالية</T>}
      {active.slice(0, 3).map((o) => <OrderCard key={o.id} order={o} today={today} />)}
    </Screen>
  );
}

function Limit({ label, used, max }) {
  return (
    <View style={{ gap: 6, marginTop: 4 }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <T size={14} color={C.mut}>{label}</T>
        <T w="s" size={15}>{fmt(Math.max(0, max - used))}</T>
      </Row>
      <Meter value={max - used} max={max} />
    </View>
  );
}
