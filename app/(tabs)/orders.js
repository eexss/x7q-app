import { useState } from 'react';
import { View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Header, T, Row, Button, Card, Segments } from '../../src/ui';
import { C, shadow } from '../../src/theme';
import { useStore } from '../../src/store';
import { fmt, dateAr } from '../../src/format';
import { isDone, instStatus } from '../../src/domain/orders';
import { parseYmd } from '../../src/domain/dates';
import { round2 } from '../../src/domain/money';
import { confirmWithDevice } from '../../src/auth';
import OrderCard from '../../src/components/OrderCard';
import { MiniRing, MiniBars } from '../../src/components/Charts';
import { paymentSummary } from '../../src/domain/features';
import { toneColor } from '../../src/theme';
import { payTone } from '../../src/domain/features';

const ORDINAL = ['الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة', 'السادسة', 'السابعة', 'الثامنة', 'التاسعة', 'العاشرة', 'الحادية عشرة', 'الثانية عشرة'];
const daysBetween = (a, b) => Math.round((parseYmd(b) - parseYmd(a)) / 864e5);

export default function Orders() {
  const router = useRouter();
  const { state, today, pay } = useStore();
  const summary = paymentSummary(state.orders, today);
  const [view, setView] = useState('payments');
  const [tab, setTab] = useState('active');
  const [paidMsg, setPaidMsg] = useState('');

  const upcoming = state.orders
    .filter((o) => !isDone(o))
    .map((o) => ({ o, i: o.installments.findIndex((x) => !x.paid) }))
    .map(({ o, i }) => ({ o, i, inst: o.installments[i] }))
    .sort((a, b) => a.inst.due.localeCompare(b.inst.due));
  const dueNow = upcoming.filter((x) => x.inst.due <= today);
  const dueNowTotal = round2(dueNow.reduce((s, x) => s + x.inst.amount, 0));
  const allLeft = round2(state.orders.reduce((s, o) => s + o.installments.filter((x) => !x.paid).reduce((a, x) => a + x.amount, 0), 0));
  const list = state.orders.filter((o) => (tab === 'active' ? !isDone(o) : isDone(o)));

  const payOne = async ({ o, inst }) => {
    if (!(await confirmWithDevice(`تأكيد سداد ${fmt(inst.amount)}`))) return;
    pay(o.id, false);
    setPaidMsg(`تم سداد ${fmt(inst.amount)} لـ ${o.merchant} (دفع تجريبي)`);
  };
  const payDue = async () => {
    if (!(await confirmWithDevice(`تأكيد سداد ${fmt(dueNowTotal)}`))) return;
    dueNow.forEach(({ o }) => pay(o.id, false));
    setPaidMsg(`تم سداد ${fmt(dueNowTotal)} (دفع تجريبي)`);
  };

  return (
    <Screen tabs>
      <Header title="أقساطي" sub={`المتبقي عليك ${fmt(allLeft)}`} />
      <Segments options={[['payments', 'الدفعات'], ['orders', 'الطلبات']]} value={view} onChange={setView} />

      {!!paidMsg && (
        <Row style={{ backgroundColor: C.okSoft, borderRadius: 14, padding: 12 }}>
          <Ionicons name="checkmark-circle" size={20} color={C.ok} />
          <T w="s" color={C.ok} style={{ flex: 1 }}>{paidMsg}</T>
        </Row>
      )}

      {view === 'payments' && (
        <>
          <Card style={{ padding: 18 }}>
            <Row style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
              <View>
                <T color={C.mut}>{dueNowTotal > 0 ? 'مستحق الآن' : 'لا شيء مستحق اليوم'}</T>
                <T w="b" size={34} color={dueNowTotal > 0 ? C.ink : C.ok}>{fmt(dueNowTotal)}</T>
              </View>
              {dueNowTotal > 0 && <Button title="ادفع" onPress={payDue} style={{ minWidth: 110 }} />}
            </Row>
            <T size={14} color={C.mut}>كل الدفعات المتبقية: {fmt(allLeft)}</T>
            {summary.total > 0 && (
              <Row gap={16} style={{ marginTop: 6, alignItems: 'flex-end' }}>
                <MiniRing value={summary.paid} max={summary.total} label="مدفوع" color={toneColor(payTone(summary.paid, summary.total))} />
                <View style={{ flex: 1 }}><MiniBars items={summary.months} title="الأشهر القادمة" /></View>
              </Row>
            )}
            {state.autopay && (
              <Row gap={6}><Ionicons name="repeat" size={15} color="#7A3FC2" /><T size={13} color="#7A3FC2">الدفع التلقائي مفعّل</T></Row>
            )}
          </Card>

          <T w="b" size={18}>الدفعات القادمة</T>
          {upcoming.length === 0 && (
            <Card style={{ alignItems: 'center', paddingVertical: 26 }}>
              <Ionicons name="checkmark-done-circle" size={34} color={C.ok} />
              <T color={C.mut} center>لا توجد دفعات قادمة</T>
            </Card>
          )}
          {upcoming.map((x) => {
            const d = daysBetween(today, x.inst.due);
            const st = instStatus(x.inst, today);
            const chip = st === 'overdue' ? [`متأخر ${-d} يوم`, C.bad, C.badSoft] : st === 'due' ? ['مستحق اليوم', C.warn, C.warnSoft] : [`${d} يوم متبقي`, C.mut, C.chip];
            return (
              <View key={x.o.id} style={[{ backgroundColor: C.card, borderRadius: 18, padding: 14, gap: 10 }, shadow]}>
                <Row style={{ justifyContent: 'space-between' }}>
                  <T w="s" color={C.mut}>الدفعة {ORDINAL[x.i] || x.i + 1}</T>
                  <Row gap={4} style={{ backgroundColor: chip[2], borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 }}>
                    <Ionicons name="calendar-outline" size={14} color={chip[1]} />
                    <T w="s" size={13} color={chip[1]}>{chip[0]}</T>
                  </Row>
                </Row>
                <View style={{ height: 1, backgroundColor: C.line }} />
                <Row style={{ justifyContent: 'space-between' }}>
                  <Pressable onPress={() => router.push(`/order/${x.o.id}`)} style={{ flex: 1 }}>
                    <Row gap={10}>
                      <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                        <Ionicons name="storefront" size={20} color={C.icon} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <T w="s">{x.o.merchant}</T>
                        <T w="b" size={17}>{fmt(x.inst.amount)}</T>
                        <T size={12} color={C.mut}>{dateAr(x.inst.due)}</T>
                      </View>
                    </Row>
                  </Pressable>
                  <Button title="ادفع" onPress={() => payOne(x)} style={{ minWidth: 90, minHeight: 44 }} />
                </Row>
              </View>
            );
          })}
        </>
      )}

      {view === 'orders' && (
        <>
          <Segments options={[['active', 'الحالية'], ['done', 'المكتملة']]} value={tab} onChange={setTab} />
          {list.length === 0 ? (
            <Card style={{ alignItems: 'center', paddingVertical: 30 }}>
              <T color={C.mut} center>{tab === 'active' ? 'لا توجد مشتريات حالية' : 'لا توجد مشتريات مكتملة بعد'}</T>
              {tab === 'active' && <Button title="تسوّق الآن" onPress={() => router.push('/shop')} style={{ marginTop: 10, alignSelf: 'stretch' }} />}
            </Card>
          ) : (
            <View style={{ gap: 12 }}>{list.map((o) => <OrderCard key={o.id} order={o} today={today} />)}</View>
          )}
        </>
      )}
    </Screen>
  );
}
