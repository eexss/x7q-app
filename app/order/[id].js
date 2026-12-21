import { useState } from 'react';
import { View, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, T, Row, Card, Button, Tag, Divider, Meter } from '../../src/ui';
import { C } from '../../src/theme';
import { useStore } from '../../src/store';
import { fmt, dateAr, stampAr, CONTRACT_NAME, STATUS } from '../../src/format';
import { remaining, instStatus, isDone, STEP_TEXT } from '../../src/domain/orders';
import { PLANS } from '../../src/domain/plans';
import { round2 } from '../../src/domain/money';
import { confirmWithDevice } from '../../src/auth';
import { orderTag } from '../../src/components/OrderCard';
import Back from '../../src/components/Back';

export default function OrderDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { state, today, pay } = useStore();
  const [busy, setBusy] = useState(false);
  const [paidMsg, setPaidMsg] = useState('');
  const order = state.orders.find((o) => o.id === id);

  if (!order) {
    return (
      <Screen>
        <Back />
        <T center color={C.mut}>لم نجد هذا الطلب</T>
      </Screen>
    );
  }

  const left = remaining(order);
  const next = order.installments.find((i) => !i.paid);
  const murabaha = order.contract === 'murabaha';

  const doPay = async (all) => {
    const amount = all ? left : next.amount;
    setBusy(true);
    const ok = await confirmWithDevice(`تأكيد سداد ${fmt(amount)}`);
    setBusy(false);
    if (!ok) return;
    pay(order.id, all);
    setPaidMsg(`تم سداد ${fmt(amount)} (دفع تجريبي)`);
  };

  return (
    <Screen>
      <Back />
      <Row style={{ justifyContent: 'space-between' }}>
        <View style={{ flex: 1 }}>
          <T w="b" size={24}>{order.merchant}</T>
          <T size={13} color={C.mut}>طلب {order.id} · {stampAr(order.created)}</T>
        </View>
        {orderTag(order, today)}
      </Row>

      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <T color={C.mut}>المتبقي</T>
          <T w="b" size={26}>{fmt(left)}</T>
        </Row>
        <Meter value={order.grand - left} max={order.grand} />
        <Row style={{ justifyContent: 'space-between' }}>
          <T size={13} color={C.mut}>الثمن الإجمالي {fmt(order.grand)}</T>
          <T size={13} color={C.mut}>{PLANS[order.planId].label}</T>
        </Row>
        {!!paidMsg && <Row><Ionicons name="checkmark-circle" size={18} color={C.ok} /><T w="s" color={C.ok}>{paidMsg}</T></Row>}
        {next && (
          <View style={{ gap: 8, marginTop: 6 }}>
            <Button title={`ادفع القسط التالي ${fmt(next.amount)}`} onPress={() => doPay(false)} loading={busy} />
            {left > next.amount && <Button title={`سداد كامل المتبقي ${fmt(left)}`} kind="secondary" onPress={() => doPay(true)} disabled={busy} />}
            <T size={12} color={C.mut} center>دفع تجريبي — لا تُخصم أي أموال</T>
          </View>
        )}
      </Card>

      <T w="s" size={18}>جدول الأقساط</T>
      <Card style={{ gap: 0, paddingVertical: 6 }}>
        {order.installments.map((inst, i) => {
          const [label, tone] = STATUS[instStatus(inst, today)];
          return (
            <View key={i}>
              {i > 0 && <Divider />}
              <Row style={{ justifyContent: 'space-between', paddingVertical: 8 }}>
                <Row gap={10}>
                  <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: inst.paid ? C.ok : C.line, alignItems: 'center', justifyContent: 'center' }}>
                    {inst.paid ? <Ionicons name="checkmark" size={16} color={C.white} /> : <T size={12} w="s" center>{i + 1}</T>}
                  </View>
                  <View>
                    <T w="s">{fmt(inst.amount)}</T>
                    <T size={13} color={C.mut}>{inst.paid ? `دُفع ${dateAr(inst.paidAt, false)}` : dateAr(inst.due)}</T>
                  </View>
                </Row>
                <Tag text={label} tone={tone} />
              </Row>
            </View>
          );
        })}
      </Card>

      {!isDone(order) && (
        <Pressable onPress={() => router.push({ pathname: '/help', params: { order: order.id } })}>
          <Row style={{ justifyContent: 'center', paddingVertical: 6 }}>
            <Ionicons name="hand-left-outline" size={18} color={C.blue} />
            <T w="s" color={C.blue}>أواجه صعوبة في السداد</T>
          </Row>
        </Pressable>
      )}

      <T w="s" size={18}>العقد</T>
      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <T color={C.mut}>نوع العقد</T>
          <Tag text={CONTRACT_NAME[order.contract]} tone="blue" />
        </Row>
        <Row style={{ justifyContent: 'space-between' }}>
          <T color={C.mut}>ثمن السلع عند التاجر</T>
          <T w="s">{fmt(order.total)}</T>
        </Row>
        {murabaha && (
          <Row style={{ justifyContent: 'space-between' }}>
            <T color={C.mut}>ربح Pay leeway (معلوم وثابت)</T>
            <T w="s">{fmt(round2(order.grand - order.total))}</T>
          </Row>
        )}
        <Row style={{ justifyContent: 'space-between' }}>
          <T color={C.mut}>غرامة التأخير</T>
          <T w="s" color={C.ok}>لا يوجد</T>
        </Row>
        <Divider />
        <T size={14} color={C.mut}>
          {murabaha
            ? 'اشترت Pay leeway السلعة من التاجر وقبضتها قبل أن تبيعها لك بثمن مقسّط معلوم. هذا الثمن لا يزيد أبدًا مهما تأخر السداد.'
            : 'سددت Pay leeway الثمن للتاجر نيابةً عنك، وتسدد أنت المبلغ نفسه على 4 دفعات بلا أي زيادة. تأخذ Pay leeway عمولتها من التاجر لا منك.'}
        </T>
      </Card>

      <T w="s" size={18}>سجل العقد</T>
      <Card style={{ gap: 0 }}>
        {order.contractLog.map((x, i) => (
          <Row key={x.step} gap={12} style={{ alignItems: 'flex-start' }}>
            <View style={{ alignItems: 'center', width: 22 }}>
              <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: C.blue, marginTop: 5 }} />
              {i < order.contractLog.length - 1 && <View style={{ width: 2, flex: 1, minHeight: 34, backgroundColor: C.blue2 }} />}
            </View>
            <View style={{ flex: 1, paddingBottom: 12 }}>
              <T w="s">{STEP_TEXT[x.step].t}</T>
              <T size={13} color={C.mut}>{stampAr(x.at)}</T>
            </View>
          </Row>
        ))}
        {order.hardship?.map((h, i) => (
          <Row key={'h' + i} gap={12}>
            <Ionicons name="hand-left" size={18} color={C.warn} />
            <T size={14} color={C.warn} style={{ flex: 1 }}>مهلة {h.months} {h.months === 1 ? 'شهر' : 'أشهر'} بلا زيادة · {dateAr(h.at)}</T>
          </Row>
        ))}
      </Card>

      <T w="s" size={18}>المشتريات</T>
      <Card>
        {order.items.map(([name, price, qty], i) => (
          <Row key={i} style={{ justifyContent: 'space-between' }}>
            <T>{name} × {qty}</T>
            <T w="s">{fmt(price * qty)}</T>
          </Row>
        ))}
      </Card>
    </Screen>
  );
}
