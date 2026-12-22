import { useState } from 'react';
import { View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Header, T, Row, Card, Button, Tag, Segments, Divider } from '../src/ui';
import { C, shadow } from '../src/theme';
import { useStore } from '../src/store';
import { fmt, dateAr, CONTRACT_NAME } from '../src/format';
import { isDone, remaining, instStatus } from '../src/domain/orders';
import { PLANS } from '../src/domain/plans';
import { round2 } from '../src/domain/money';
import { parseYmd } from '../src/domain/dates';
import { dueWithin } from '../src/domain/features';
import { confirmWithDevice } from '../src/auth';
import { orderTag } from '../src/components/OrderCard';
import { MiniRing } from '../src/components/Charts';
import { toneColor } from '../src/theme';
import { payTone } from '../src/domain/features';
import { DueBanner } from '../src/components/DueNotice';
import { isEnforced } from '../src/domain/orders';

const daysBetween = (a, b) => Math.round((parseYmd(b) - parseYmd(a)) / 864e5);

// How far away a payment is, as a coloured tag.
function whenTag(due, today) {
  const d = daysBetween(today, due);
  if (d < 0) return <Tag text={`متأخر ${-d} يوم`} tone="bad" />;
  if (d === 0) return <Tag text="مستحق اليوم" tone="warn" />;
  return <Tag text={`بعد ${d} يوم`} tone="blue" />;
}

// One installment in an order's schedule.
function instTag(i, today) {
  if (i.paid) return <Tag text="مدفوع" tone="ok" />;
  if (i.graced) return <Tag text="مُمهل" tone="warn" />;
  const s = instStatus(i, today);
  if (s === 'overdue') return <Tag text="متأخر" tone="bad" />;
  if (s === 'due') return <Tag text="مستحق اليوم" tone="warn" />;
  return <Tag text="قادم" tone="mut" />;
}

// The full picture of one purchase, shown when its row is opened.
function Details({ order, today, onOpen }) {
  const left = remaining(order);
  const paid = round2(order.grand - left);
  return (
    <View style={{ gap: 12, marginTop: 4 }}>
      <Divider />
      <Row gap={14}>
        <MiniRing value={paid} max={order.grand} label="مدفوع" color={toneColor(payTone(paid, order.grand))} />
        <View style={{ flex: 1, gap: 4 }}>
          <Line k="نوع العقد" v={CONTRACT_NAME[order.contract]} />
          <Line k="الخطة" v={PLANS[order.planId].label} />
          <Line k="الإجمالي" v={fmt(order.grand)} />
          <Line k="المدفوع" v={fmt(paid)} />
          <Line k="المتبقي" v={fmt(left)} strong />
        </View>
      </Row>
      <T w="s" size={14} color={C.mut}>جدول الأقساط</T>
      <View style={{ gap: 8 }}>
        {order.installments.map((i, k) => (
          <Row key={k} style={{ justifyContent: 'space-between' }}>
            <Row gap={10} style={{ flex: 1 }}>
              <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: i.paid ? C.okSoft : C.chip, alignItems: 'center', justifyContent: 'center' }}>
                {i.paid ? <Ionicons name="checkmark" size={14} color={C.ok} /> : <T w="s" size={12} color={C.mut}>{k + 1}</T>}
              </View>
              <View>
                <T w="s" size={15}>{fmt(i.amount)}</T>
                <T size={12} color={C.mut}>{i.paid ? `دُفع ${dateAr(i.paidAt)}` : dateAr(i.due)}</T>
              </View>
            </Row>
            {instTag(i, today)}
          </Row>
        ))}
      </View>
      <Pressable onPress={onOpen} accessibilityRole="link">
        <Row gap={4} style={{ alignSelf: 'flex-start' }}>
          <T w="s" size={14} color={C.blue}>كل تفاصيل الطلب</T>
        </Row>
      </Pressable>
    </View>
  );
}

function Line({ k, v, strong }) {
  return (
    <Row style={{ justifyContent: 'space-between' }}>
      <T size={13} color={C.mut}>{k}</T>
      <T w={strong ? 'b' : 's'} size={13}>{v}</T>
    </Row>
  );
}

// A payment (or a purchase) that opens to show its schedule and details.
function Item({ order, inst, today, open, onToggle, onPay, onOpen }) {
  return (
    <View style={{ backgroundColor: C.card, borderRadius: 18, padding: 16, gap: 8, ...shadow }}>
      <Pressable onPress={onToggle} accessibilityRole="button" accessibilityState={{ expanded: open }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <View style={{ flex: 1, gap: 2 }}>
            <T w="s" size={16}>{order.merchant}</T>
            <T size={13} color={C.mut}>
              {inst ? `الدفعة ${inst.k + 1} من ${inst.n} · ${dateAr(inst.due)}` : `${PLANS[order.planId].label} · ${fmt(order.grand)}`}
            </T>
          </View>
          <View style={{ alignItems: 'flex-end', gap: 4 }}>
            {inst ? <T w="b" size={17}>{fmt(inst.amount)}</T> : orderTag(order, today)}
            {inst && whenTag(inst.due, today)}
          </View>
          <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={C.mut} style={{ marginStart: 10 }} />
        </Row>
      </Pressable>
      {inst && open && (inst.isNext
        ? <Button title={`ادفع ${fmt(inst.amount)}`} kind="primary" onPress={() => onPay(order, inst.amount)} />
        : <T size={12} color={C.mut}>تُدفع بعد سداد الدفعة التي قبلها</T>)}
      {open && <Details order={order} today={today} onOpen={onOpen} />}
    </View>
  );
}

export default function Pay() {
  const router = useRouter();
  const { state, today, now, pay } = useStore();
  const [tab, setTab] = useState('active');
  const [range, setRange] = useState('d7');
  const [open, setOpen] = useState(null);
  const [paidMsg, setPaidMsg] = useState('');
  const back = () => (router.canGoBack() ? router.back() : router.replace('/home'));
  const byId = Object.fromEntries(state.orders.map((o) => [o.id, o]));

  const nearest = dueWithin(state.orders, today, null).find((x) => x.isNext);
  const days = range === 'd7' ? 7 : range === 'd30' ? 30 : null;
  const due = days ? dueWithin(state.orders, today, days) : [];
  const dueTotal = round2(due.reduce((s, x) => s + x.amount, 0));
  const active = state.orders.filter((o) => !isDone(o));
  const done = state.orders.filter((o) => isDone(o));
  // For "all active purchases": each purchase with its next payment.
  const allUnpaid = dueWithin(active, today, null);
  const activeRows = allUnpaid.filter((x) => x.isNext);
  const allLeft = round2(allUnpaid.reduce((s, x) => s + x.amount, 0));

  // Pay several installments in one go: `list` holds dueWithin rows; each order is paid in order, oldest first.
  const payMany = async (list, label) => {
    const total = round2(list.reduce((s, x) => s + x.amount, 0));
    if (!list.length || !(await confirmWithDevice(`تأكيد سداد ${fmt(total)}`))) return;
    list.forEach((x) => pay(x.orderId, false));
    setOpen(null);
    setPaidMsg(`تم سداد ${fmt(total)} (دفع تجريبي)`);
  };
  const doPay = async (order, amount) => {
    const all = isEnforced(order, now); // after the note: the whole rest at once
    if (all) amount = remaining(order);
    if (!(await confirmWithDevice(`تأكيد سداد ${fmt(amount)}`))) return;
    pay(order.id, all);
    setPaidMsg(`تم سداد ${fmt(amount)} لـ ${order.merchant} (دفع تجريبي)`);
  };
  const toggle = (key) => setOpen((o) => (o === key ? null : key));
  const goOrder = (id) => router.push(`/order/${id}`);

  return (
    <Screen>
      <Header title="ادفع" onBack={back} />
      <Segments options={[['active', 'نشطة'], ['done', 'مكتملة']]} value={tab} onChange={(v) => { setTab(v); setOpen(null); }} />

      {!!paidMsg && (
        <Row style={{ backgroundColor: C.okSoft, borderRadius: 14, padding: 12 }}>
          <Ionicons name="checkmark-circle" size={20} color={C.ok} />
          <T w="s" color={C.ok} style={{ flex: 1 }}>{paidMsg}</T>
        </Row>
      )}

      {tab === 'active' && <DueBanner orders={state.orders} now={now} />}
      {tab === 'active' ? (
        <>
          {nearest ? (
            <Card style={{ gap: 6 }}>
              <Pressable onPress={() => toggle('nearest')} accessibilityRole="button" accessibilityState={{ expanded: open === 'nearest' }} style={{ gap: 6 }}>
                <Row style={{ justifyContent: 'space-between' }}>
                  <T size={14} color={C.mut}>أقرب دفعة</T>
                  <Row gap={8}>
                    {whenTag(nearest.due, today)}
                    <Ionicons name={open === 'nearest' ? 'chevron-up' : 'chevron-down'} size={18} color={C.mut} />
                  </Row>
                </Row>
                <T w="b" size={34}>{fmt(nearest.amount)}</T>
                <T size={14} color={C.mut}>{nearest.merchant} · الدفعة {nearest.k + 1} من {nearest.n} · {dateAr(nearest.due)}</T>
              </Pressable>
              <Button title={`ادفع ${fmt(nearest.amount)}`} kind="primary" style={{ marginTop: 8 }} onPress={() => doPay(byId[nearest.orderId], nearest.amount)} />
              {open === 'nearest' && <Details order={byId[nearest.orderId]} today={today} onOpen={() => goOrder(nearest.orderId)} />}
            </Card>
          ) : (
            <Card style={{ alignItems: 'center', gap: 6 }}>
              <Ionicons name="checkmark-done-circle" size={34} color={C.ok} />
              <T w="s">لا دفعات عليك</T>
            </Card>
          )}

          <Segments options={[['d7', 'خلال 7 أيام'], ['d30', 'خلال 30 يومًا'], ['all', 'كل النشطة']]} value={range} onChange={(v) => { setRange(v); setOpen(null); }} />

          {days ? (
            <>
              <Row style={{ justifyContent: 'space-between' }}>
                <T size={14} color={C.mut}>{due.length} دفعة</T>
                <T w="s" size={14}>المجموع {fmt(dueTotal)}</T>
              </Row>
              {due.length === 0 && <T center color={C.mut}>لا دفعات مستحقة في هذه المدة</T>}
              {due.length > 1 && <Button title={`سداد كل المستحقات ${fmt(dueTotal)}`} kind="secondary" onPress={() => payMany(due)} />}
              {due.map((x) => (
                <Item key={`${x.orderId}-${x.k}`} order={byId[x.orderId]} inst={x} today={today}
                  open={open === `${x.orderId}-${x.k}`} onToggle={() => toggle(`${x.orderId}-${x.k}`)} onPay={doPay} onOpen={() => goOrder(x.orderId)} />
              ))}
            </>
          ) : (
            <>
              <Row style={{ justifyContent: 'space-between' }}>
                <T size={14} color={C.mut}>{activeRows.length} عملية نشطة</T>
                <T w="s" size={14}>المتبقي {fmt(allLeft)}</T>
              </Row>
              {activeRows.length > 0 && <Button title={`سداد كل المتبقي ${fmt(allLeft)}`} kind="secondary" onPress={() => payMany(allUnpaid)} />}
              {activeRows.length === 0 && <T center color={C.mut}>لا عمليات نشطة</T>}
              {activeRows.map((x) => (
                <Item key={x.orderId} order={byId[x.orderId]} inst={x} today={today}
                  open={open === x.orderId} onToggle={() => toggle(x.orderId)} onPay={doPay} onOpen={() => goOrder(x.orderId)} />
              ))}
            </>
          )}
        </>
      ) : (
        <>
          {done.length === 0 && <T center color={C.mut}>لا عمليات مكتملة بعد</T>}
          {done.map((o) => (
            <Item key={o.id} order={o} today={today} open={open === o.id} onToggle={() => toggle(o.id)} onOpen={() => goOrder(o.id)} />
          ))}
        </>
      )}
    </Screen>
  );
}
