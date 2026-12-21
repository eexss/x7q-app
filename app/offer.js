import { useEffect, useRef, useState } from 'react';
import { View, Pressable, Animated } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Screen, T, Row, Card, Button, Divider, Tag } from '../src/ui';
import { C } from '../src/theme';
import { useStore } from '../src/store';
import { fmt, dateAr, CONTRACT_NAME } from '../src/format';
import { parseOrderQR } from '../src/domain/qr';
import { PLANS, buildSchedule } from '../src/domain/plans';
import { checkEligibility, STEP_TEXT } from '../src/domain/orders';
import { round2 } from '../src/domain/money';
import { confirmWithDevice } from '../src/auth';
import Back from '../src/components/Back';

const STEPS = { murabaha: ['promise', 'purchase', 'possession', 'sale', 'shipping'], payment_on_behalf: ['request', 'paid_merchant'] };

export default function Offer() {
  const { q } = useLocalSearchParams();
  const router = useRouter();
  const { state, today, buy, stamp } = useStore();
  const parsed = parseOrderQR(typeof q === 'string' ? q : '');
  const [planId, setPlanId] = useState(() => (parsed.ok && ['p4', 'p6', 'p12'].find((id) => checkEligibility(state.orders, parsed.total, id).ok)) || 'p4');
  const [agree, setAgree] = useState(false);
  const [phase, setPhase] = useState('choose'); // choose | running | done
  const [doneSteps, setDoneSteps] = useState(0);
  const [orderId, setOrderId] = useState(null);

  if (!parsed.ok) {
    return (
      <Screen>
        <Back />
        <Card style={{ backgroundColor: C.badSoft, borderColor: '#F2C2BC' }}>
          <T w="s" color={C.bad}>{parsed.error}</T>
        </Card>
        <Button title="امسح مرة أخرى" onPress={() => router.replace('/scan')} />
      </Screen>
    );
  }

  const { merchant, items, total } = parsed;
  const plan = PLANS[planId];
  const elig = (id) => checkEligibility(state.orders, total, id);
  const { grand, installments } = buildSchedule(total, planId, today);
  const steps = STEPS[plan.contract];
  const canBuy = elig(planId).ok && agree && phase === 'choose';

  const approve = async () => {
    if (!(await confirmWithDevice(`تأكيد الشراء ودفع ${fmt(installments[0].amount)}`))) return;
    setPhase('running');
    const stamps = [];
    for (let i = 0; i < steps.length; i++) {
      await new Promise((r) => setTimeout(r, 650));
      stamps.push(stamp());
      setDoneSteps(i + 1);
      Haptics.selectionAsync().catch(() => {});
    }
    const o = buy({ merchant, items, total, planId, stamps });
    setOrderId(o.id);
    setPhase('done');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  };

  return (
    <Screen>
      {phase === 'choose' && <Back />}
      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <T w="b" size={20}>{merchant}</T>
          <Tag text="متجر شريك" tone="blue" />
        </Row>
        {items.map(([name, price, qty], i) => (
          <Row key={i} style={{ justifyContent: 'space-between' }}>
            <T>{name} × {qty}</T>
            <T w="s">{fmt(round2(price * qty))}</T>
          </Row>
        ))}
        <Divider />
        <Row style={{ justifyContent: 'space-between' }}>
          <T w="s">الإجمالي عند التاجر</T>
          <T w="b" size={20}>{fmt(total)}</T>
        </Row>
      </Card>

      {phase === 'choose' && (
        <>
          <T w="s" size={18}>اختر طريقة التقسيط</T>
          {Object.values(PLANS).map((p) => {
            const e = elig(p.id);
            const sch = buildSchedule(total, p.id, today);
            const on = p.id === planId;
            return (
              <Pressable key={p.id} disabled={!e.ok} onPress={() => { setPlanId(p.id); setAgree(false); }}
                style={{ backgroundColor: C.card, borderRadius: 16, padding: 14, borderWidth: 2, borderColor: on ? C.blue : '#DDD8CB', opacity: e.ok ? 1 : 0.5, gap: 4 }}>
                <Row style={{ justifyContent: 'space-between' }}>
                  <View style={{ flex: 1 }}>
                    <T w="s" size={17}>{p.label}</T>
                    <T size={13} color={C.mut}>{CONTRACT_NAME[p.contract]} · {p.sub}</T>
                  </View>
                  <View>
                    <T w="b" size={18} color={C.blue}>{fmt(sch.installments[1].amount)}</T>
                    <T size={12} color={C.mut}>شهريًا</T>
                  </View>
                </Row>
                {e.ok
                  ? <T size={13} color={C.mut}>الثمن الإجمالي {fmt(sch.grand)}</T>
                  : <T size={13} color={C.bad}>يتجاوز المتاح لك ({fmt(e.available)})</T>}
              </Pressable>
            );
          })}

          <T w="s" size={18}>ماذا سيحدث عند موافقتك</T>
          <Card>
            {steps.map((k, i) => (
              <Row key={k} gap={10} style={{ alignItems: 'flex-start' }}>
                <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: C.blueSoft, alignItems: 'center', justifyContent: 'center', marginTop: 2 }}>
                  <T w="b" size={12} color={C.blue} center>{i + 1}</T>
                </View>
                <View style={{ flex: 1 }}>
                  <T w="s">{STEP_TEXT[k].t}</T>
                  <T size={13} color={C.mut}>{STEP_TEXT[k].d}</T>
                </View>
              </Row>
            ))}
          </Card>

          <Card>
            <T w="s" size={16}>ملخص العقد</T>
            <Line k="نوع العقد" v={CONTRACT_NAME[plan.contract]} />
            {plan.contract === 'murabaha' && <Line k="ربح Pay leeway (ثابت)" v={fmt(round2(grand - total))} />}
            <Line k="الثمن الإجمالي" v={fmt(grand)} />
            <Line k="تدفع اليوم" v={fmt(installments[0].amount)} />
            <Line k={`ثم ${installments.length - 1} أقساط شهرية`} v={`من ${dateAr(installments[1].due, false)}`} />
            <Line k="غرامة التأخير" v="لا يوجد" good />
          </Card>

          <Pressable onPress={() => setAgree(!agree)} hitSlop={8}>
            <Row gap={10}>
              <Ionicons name={agree ? 'checkbox' : 'square-outline'} size={26} color={C.blue} />
              <T style={{ flex: 1 }}>قرأت خطوات العقد وأوافق عليها</T>
            </Row>
          </Pressable>

          <Button title={`وافق وادفع ${fmt(installments[0].amount)}`} onPress={approve} disabled={!canBuy} />
          <T size={12} color={C.mut} center>دفع تجريبي — لا تُخصم أي أموال</T>
        </>
      )}

      {phase !== 'choose' && (
        <Card>
          <Row>
            {phase === 'done' && <Ionicons name="checkmark-circle" size={24} color={C.ok} />}
            <T w="s" size={18} color={phase === 'done' ? C.ok : C.ink}>{phase === 'done' ? 'تم الشراء' : 'جارٍ تنفيذ العقد…'}</T>
          </Row>
          {steps.map((k, i) => <StepLine key={k} title={STEP_TEXT[k].t} done={i < doneSteps} active={i === doneSteps && phase === 'running'} />)}
        </Card>
      )}

      {phase === 'done' && (
        <>
          <Button title="عرض أقساطي لهذا الشراء" onPress={() => router.replace(`/order/${orderId}`)} />
          <Button title="العودة للرئيسية" kind="ghost" onPress={() => router.replace('/home')} />
        </>
      )}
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

function StepLine({ title, done, active }) {
  const op = useRef(new Animated.Value(0.35)).current;
  useEffect(() => {
    Animated.timing(op, { toValue: done || active ? 1 : 0.35, duration: 250, useNativeDriver: true }).start();
  }, [done, active]);
  return (
    <Animated.View style={{ opacity: op }}>
      <Row gap={10}>
        <Ionicons name={done ? 'checkmark-circle' : active ? 'ellipse' : 'ellipse-outline'} size={22} color={done ? C.ok : C.blue} />
        <T w={done ? 's' : 'r'}>{title}</T>
      </Row>
    </Animated.View>
  );
}
