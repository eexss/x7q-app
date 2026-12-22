import { useState } from 'react';
import { View, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Header, T, Row, Card, Button, Tag, Divider, Meter } from '../../src/ui';
import { C } from '../../src/theme';
import { useStore } from '../../src/store';
import { fmt, dateAr, stampAr, CONTRACT_NAME, STATUS } from '../../src/format';
import { remaining, instStatus, isDone, noteStatus, STEP_TEXT } from '../../src/domain/orders';
import { PLANS } from '../../src/domain/plans';
import { round2 } from '../../src/domain/money';
import { confirmWithDevice } from '../../src/auth';
import { orderTag } from '../../src/components/OrderCard';
import { MiniRing } from '../../src/components/Charts';
import { toneColor } from '../../src/theme';
import { payTone, EARLY_DAYS } from '../../src/domain/features';
import { DueBanner } from '../../src/components/DueNotice';
import { dueInfo, isEnforced } from '../../src/domain/orders';

// Colour per installment state: green paid, amber due today, red late, blue upcoming.
const DOT = { paid: C.ok, due: C.warn, overdue: C.bad, upcoming: C.blue };

export default function OrderDetail() {
  const { id, paid: justPaid } = useLocalSearchParams();
  const router = useRouter();
  const { state, today, now, pay } = useStore();
  const [busy, setBusy] = useState(false);
  // Arriving from a payment on Home: show that it went through.
  const [paidMsg, setPaidMsg] = useState(justPaid ? `تم سداد ${fmt(Number(justPaid))} (دفع تجريبي)` : '');
  const order = state.orders.find((o) => o.id === id);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/orders'));

  if (!order) {
    return (
      <Screen>
        <Header title="الطلب" onBack={back} />
        <T center color={C.mut}>لم نجد هذا الطلب</T>
      </Screen>
    );
  }

  const left = remaining(order);
  const paid = round2(order.grand - left);
  const next = order.installments.find((i) => !i.paid);
  const enforced = isEnforced(order, now);
  const late = enforced || (next && dueInfo(next, now).stage === 'late');
  // The installment just paid, if it was paid early enough to count twice on the trust ladder.
  const lastPaid = [...order.installments].reverse().find((i) => i.paid);
  const earlyNote = lastPaid && lastPaid.paidAt && Math.round((Date.parse(lastPaid.due) - Date.parse(String(lastPaid.paidAt).slice(0, 10))) / 864e5) >= EARLY_DAYS
    ? 'دفعت مبكرًا: يُحسب هذا القسط مرتين في سلّم الثقة' : '';
  const murabaha = order.contract === 'murabaha';
  const noteOpen = order.note && noteStatus(order) === 'active';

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
      <Header onBack={back} style={{ gap: 4 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <T w="b" size={24} color={C.white} style={{ flex: 1 }}>{order.merchant}</T>
          {isDone(order) ? <Tag text="مكتمل" tone="white" /> : orderTag(order, today)}
        </Row>
        <T size={13} color={C.onBlue}>طلب {order.id} · {stampAr(order.created)}</T>
        <Row style={{ justifyContent: 'space-between', marginTop: 12, alignItems: 'center' }}>
          <View>
            <T color={C.onBlue}>المتبقي</T>
            <T w="b" size={30} color={C.white}>{fmt(left)}</T>
          </View>
          <MiniRing value={paid} max={order.grand} label="مدفوع" color={toneColor(payTone(paid, order.grand))} />
        </Row>
        <Meter value={paid} max={order.grand} color={toneColor(payTone(paid, order.grand))} track={C.line} />
        <Row style={{ justifyContent: 'space-between' }}>
          <T size={13} color={C.onBlue}>دفعت {fmt(paid)}</T>
          <T size={13} color={C.onBlue}>الإجمالي {fmt(order.grand)} · {PLANS[order.planId].label}</T>
        </Row>
      </Header>

      {!!paidMsg && (
        <View style={{ backgroundColor: C.okSoft, borderRadius: 16, padding: 14, gap: 6 }}>
          <Row>
            <Ionicons name="checkmark-circle" size={22} color={C.ok} />
            <T w="b" color={C.ok} style={{ flex: 1 }}>{paidMsg}</T>
          </Row>
          <T size={14} color={C.ok}>{left > 0 ? `المتبقي على هذا الطلب ${fmt(left)}` : 'اكتمل سداد هذا الطلب'}</T>
          {justPaid && earlyNote ? <T size={13} color={C.ok}>{earlyNote}</T> : null}
        </View>
      )}
      {!paidMsg && <DueBanner orders={[order]} now={now} />}
      {next && (
        <View style={{ gap: 8 }}>
          {/* Once the note applies, installments stop and only the whole rest can be paid. */}
          {!enforced && <Button title={`ادفع القسط التالي ${fmt(next.amount)}`} kind={late ? 'danger' : 'primary'} onPress={() => doPay(false)} loading={busy} />}
          {(enforced || left > next.amount) && <Button title={`سداد كامل المتبقي ${fmt(left)}`} kind={enforced ? 'danger' : 'secondary'} onPress={() => doPay(true)} disabled={busy} loading={enforced && busy} />}
          <T size={12} color={C.mut} center>دفع تجريبي — لا تُخصم أي أموال</T>
        </View>
      )}

      <T w="s" size={18}>جدول الأقساط</T>
      <Card style={{ gap: 0, paddingVertical: 6 }}>
        {order.installments.map((inst, i) => {
          const st = instStatus(inst, today);
          const [label, tone] = STATUS[st];
          return (
            <View key={i}>
              {i > 0 && <Divider />}
              <Row style={{ justifyContent: 'space-between', paddingVertical: 8 }}>
                <Row gap={10}>
                  <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: DOT[st], alignItems: 'center', justifyContent: 'center' }}>
                    {inst.paid ? <Ionicons name="checkmark" size={16} color={C.white} /> : <T size={12} w="b" color={C.white} center>{i + 1}</T>}
                  </View>
                  <View>
                    <T w="s">{fmt(inst.amount)}</T>
                    <T size={13} color={C.mut}>{inst.paid ? `دُفع ${dateAr(inst.paidAt, false)}` : dateAr(inst.due)}</T>
                  </View>
                </Row>
                <Row gap={6}>
                  {next && inst === next && (
                    <Pressable onPress={() => router.push({ pathname: '/hardship', params: { order: order.id } })} hitSlop={8}
                      style={{ backgroundColor: C.warnSoft, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 }}>
                      <Row gap={4}><Ionicons name="hand-left" size={13} color={C.warn} /><T w="s" size={13} color={C.warn}>مهلة</T></Row>
                    </Pressable>
                  )}
                  <Tag text={label} tone={tone} />
                </Row>
              </Row>
            </View>
          );
        })}
      </Card>

      {order.note && (
        <>
          <T w="s" size={18}>السند لأمر</T>
          <Card>
            <Row style={{ justifyContent: 'space-between' }}>
              <Row gap={10}>
                <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name={noteOpen ? 'document-lock' : 'document-text'} size={20} color={noteOpen ? C.blue : C.ok} />
                </View>
                <View>
                  <T w="s">سند رقم {order.note.id}</T>
                  <T size={13} color={C.mut}>عبر منصة نافذ (محاكاة) · {dateAr(order.note.issuedAt)}</T>
                </View>
              </Row>
              <Tag text={noteOpen ? 'ساري' : 'مُلغى بعد السداد'} tone={noteOpen ? 'blue' : 'ok'} />
            </Row>
            <Divider />
            <Line k="قيمة السند" v={fmt(order.note.amount)} />
            <T size={13} color={C.mut}>قيمة السند تساوي الدين المتبقي بعد الدفعة الأولى، بلا أي زيادة. يُلغى السند تلقائيًا عند سداد آخر قسط.</T>
          </Card>
        </>
      )}

      <T w="s" size={18}>العقد</T>
      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <T color={C.mut}>نوع العقد</T>
          <Tag text={CONTRACT_NAME[order.contract]} tone="blue" />
        </Row>
        <Line k="ثمن السلع عند التاجر" v={fmt(order.total)} />
        {murabaha && <Line k="ربح Pay leeway (معلوم وثابت)" v={fmt(round2(order.grand - order.total))} />}
        <Line k="غرامة التأخير" v="لا يوجد" good />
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
              <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: C.fill, marginTop: 2, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="checkmark" size={14} color={C.white} />
              </View>
              {i < order.contractLog.length - 1 && <View style={{ width: 2, flex: 1, minHeight: 28, backgroundColor: C.blueSoft }} />}
            </View>
            <View style={{ flex: 1, paddingBottom: 12 }}>
              <T w="s">{STEP_TEXT[x.step]?.t || x.step}</T>
              <T size={13} color={C.mut}>{stampAr(x.at)}</T>
            </View>
          </Row>
        ))}
        {order.hardship?.map((h, i) => (
          <Row key={'h' + i} gap={10} style={{ backgroundColor: C.warnSoft, borderRadius: 12, padding: 10, marginTop: 6 }}>
            <Ionicons name="hand-left" size={18} color={C.warn} />
            <T size={14} color={C.warn} style={{ flex: 1 }}>مهلة شهر بلا زيادة · {dateAr(h.at)}{h.reason ? ` · ${h.reason}` : ''}</T>
          </Row>
        ))}
      </Card>

      <T w="s" size={18}>المشتريات</T>
      <Card>
        {order.items.map(([name, price, qty], i) => (
          <Row key={i} style={{ justifyContent: 'space-between' }}>
            <T>{name} × {qty}</T>
            <T w="s">{fmt(round2(price * qty))}</T>
          </Row>
        ))}
      </Card>
    </Screen>
  );
}

function Line({ k, v, good }) {
  return (
    <Row style={{ justifyContent: 'space-between' }}>
      <T color={C.mut}>{k}</T>
      <T w="s" color={good ? C.ok : C.ink}>{v}</T>
    </Row>
  );
}
