import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Header, T, Row, Card, Tag, Divider } from '../../src/ui';
import { C } from '../../src/theme';
import { useStore } from '../../src/store';
import { fmt, dateAr } from '../../src/format';
import { round2 } from '../../src/domain/money';
import { MiniBars } from '../../src/components/Charts';
import { paidByMonth } from '../../src/domain/features';

export default function History() {
  const router = useRouter();
  const { state } = useStore();
  const byMonth = paidByMonth(state.orders);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/account'));
  const rows = state.orders
    .flatMap((o) => o.installments.map((inst, i) => ({ ...inst, i, merchant: o.merchant, n: o.installments.length })).filter((x) => x.paid))
    .sort((a, b) => (b.paidAt || '').localeCompare(a.paidAt || ''));
  const total = round2(rows.reduce((s, r) => s + r.amount, 0));

  return (
    <Screen>
      <Header title="سجل المدفوعات" onBack={back}>
        <T color={C.onBlue} style={{ marginTop: 8 }}>إجمالي ما دفعته</T>
        <T w="b" size={32} color={C.white}>{fmt(total)}</T>
        {byMonth.length > 1 && <View style={{ marginTop: 8 }}><MiniBars items={byMonth} highlight="last" title="ما دفعته كل شهر" /></View>}
      </Header>
      {rows.length === 0 ? (
        <Card style={{ alignItems: 'center', paddingVertical: 28 }}>
          <Ionicons name="receipt-outline" size={30} color={C.mut} />
          <T color={C.mut} center>لا توجد مدفوعات بعد</T>
        </Card>
      ) : (
        <Card style={{ gap: 0, paddingVertical: 6 }}>
          {rows.map((r, k) => (
            <View key={k}>
              {k > 0 && <Divider />}
              <Row style={{ justifyContent: 'space-between', paddingVertical: 8 }}>
                <Row gap={10}>
                  <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name="arrow-up" size={18} color={C.ok} style={{ transform: [{ rotate: '45deg' }] }} />
                  </View>
                  <View>
                    <T w="s">{r.merchant}</T>
                    <T size={13} color={C.mut}>القسط {r.i + 1} من {r.n} · {dateAr(r.paidAt)}</T>
                  </View>
                </Row>
                <View style={{ alignItems: 'flex-start', gap: 2 }}>
                  <T w="b">{fmt(r.amount)}</T>
                  {r.i === 0 ? <Tag text="عند الشراء" tone="blue" /> : r.auto ? <Tag text="تلقائي" tone="ok" /> : <Tag text="يدوي" tone="mut" />}
                </View>
              </Row>
            </View>
          ))}
        </Card>
      )}
    </Screen>
  );
}
