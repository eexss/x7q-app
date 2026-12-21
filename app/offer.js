import { useEffect, useRef, useState } from 'react';
import { View, Pressable, Animated } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Screen, Header, T, Row, Card, Button, Divider, Choice } from '../src/ui';
import { C } from '../src/theme';
import { useStore } from '../src/store';
import { fmt, dateAr, CONTRACT_NAME } from '../src/format';
import { parseOrderQR } from '../src/domain/qr';
import { PLANS, buildSchedule } from '../src/domain/plans';
import { checkEligibility, STEP_TEXT, MURABAHA_STEPS, P4_STEPS } from '../src/domain/orders';
import { round2 } from '../src/domain/money';
import { confirmWithDevice } from '../src/auth';

const STEPS = { murabaha: MURABAHA_STEPS, payment_on_behalf: P4_STEPS };
const STEP_ICON = { promise: 'hand-right', purchase: 'cart', possession: 'cube', sale: 'swap-horizontal', note: 'document-lock', shipping: 'car', request: 'hand-right', paid_merchant: 'card' };

export default function Offer() {
  const { q } = useLocalSearchParams();
  const router = useRouter();
  const { state, today, buy, stamp } = useStore();
  const eligNow = (id) => checkEligibility(state.orders, parsed.total, id, today);
  const parsed = parseOrderQR(typeof q === 'string' ? q : '');
  const [planId, setPlanId] = useState(() => (parsed.ok && ['p4', 'p6', 'p12'].find((id) => eligNow(id).ok)) || 'p4');
  const [agree, setAgree] = useState(false);
  const [phase, setPhase] = useState('choose'); // choose | running | done
  const [doneSteps, setDoneSteps] = useState(0);
  const [orderId, setOrderId] = useState(null);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/home'));

  if (!parsed.ok) {
    return (
      <Screen>
        <Header title="رمز غير صالح" onBack={back} />
        <Row style={{ backgroundColor: C.badSoft, borderRadius: 14, padding: 14 }}>
          <Ionicons name="alert-circle" size={22} color={C.bad} />
          <T w="s" color={C.bad} style={{ flex: 1 }}>{parsed.error}</T>
        </Row>
        <Button title="امسح مرة أخرى" onPress={() => router.replace('/scan')} />
      </Screen>
    );
  }

  const { merchant, items, total } = parsed;
  const plan = PLANS[planId];
  const elig = (id) => checkEligibility(state.orders, total, id, today);
  const { grand, installments } = buildSchedule(total, planId, today);
  const owed = round2(grand - installments[0].amount);
  const steps = STEPS[plan.contract];
  const canBuy = elig(planId).ok && agree && phase === 'choose';

  const approve = async () => {
    if (!(await confirmWithDevice(`تأكيد الشراء ودفع ${fmt(installments[0].amount)}`))) return;
    setPhase('running');
    const stamps = [];
    for (let i = 0; i < steps.length; i++) {
      await new Promise((r) => setTimeout(r, 600));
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
      <Header onBack={phase === 'choose' ? back : undefined} style={{ gap: 4 }}>
        <T size={14} color={C.onBlue}>الشراء من</T>
        <T w="b" size={24} color={C.white}>{merchant}</T>
        {items.map(([name, price, qty], i) => (
          <Row key={i} style={{ justifyContent: 'space-between' }}>
            <T color={C.onBlue}>{name} × {qty}</T>
            <T w="s" color={C.white}>{fmt(round2(price * qty))}</T>
          </Row>
        ))}
        <View style={{ height: 1, backgroundColor: 'rgba(255,255,255,0.25)', marginVertical: 6 }} />
        <Row style={{ justifyContent: 'space-between' }}>
          <T w="s" color={C.white}>الإجمالي عند التاجر</T>
          <T w="b" size={22} color={C.white}>{fmt(total)}</T>
        </Row>
      </Header>

      {phase === 'choose' && (
        <>
          <T w="s" size={18}>اختر طريقة التقسيط</T>
          {Object.values(PLANS).map((p) => {
            const e = elig(p.id);
            const sch = buildSchedule(total, p.id, today);
            return (
              <Choice key={p.id} on={p.id === planId} disabled={!e.ok} onPress={() => { setPlanId(p.id); setAgree(false); }}>
                {(on) => (
                  <>
                    <Row style={{ justifyContent: 'space-between' }}>
                      <Row gap={8} style={{ flex: 1 }}>
                        <Ionicons name={on ? 'radio-button-on' : 'radio-button-off'} size={20} color={on ? C.white : C.blue} />
                        <View style={{ flex: 1 }}>
                          <T w="s" size={17} color={on ? C.white : C.ink}>{p.label}</T>
                          <T size={13} color={on ? C.onBlue : C.mut}>{CONTRACT_NAME[p.contract]} · {p.sub}</T>
                        </View>
                      </Row>
                      <View>
                        <T w="b" size={18} color={on ? C.white : C.blue}>{fmt(sch.installments[1].amount)}</T>
                        <T size={12} color={on ? C.onBlue : C.mut}>شهريًا</T>
                      </View>
                    </Row>
                    {e.ok
                      ? <T size={13} color={on ? C.onBlue : C.mut}>الثمن الإجمالي {fmt(sch.grand)}</T>
                      : <T size={13} color={C.bad}>يتجاوز المتاح لك ({fmt(e.available)})</T>}
                  </>
                )}
              </Choice>
            );
          })}

          <T w="s" size={18}>ماذا سيحدث عند موافقتك</T>
          <Card>
            {steps.map((k, i) => (
              <Row key={k} gap={10} style={{ alignItems: 'flex-start' }}>
                <View style={{ width: 30, height: 30, borderRadius: 10, backgroundColor: k === 'note' ? C.warnSoft : C.blueSoft, alignItems: 'center', justifyContent: 'center', marginTop: 2 }}>
                  <Ionicons name={STEP_ICON[k]} size={16} color={k === 'note' ? C.warn : C.blue} />
                </View>
                <View style={{ flex: 1 }}>
                  <T w="s">{i + 1}. {STEP_TEXT[k].t}</T>
                  <T size={13} color={C.mut}>{STEP_TEXT[k].d}</T>
                </View>
              </Row>
            ))}
          </Card>

          <Card>
            <T w="s" size={16}>ملخص العقد</T>
            <Line k="نوع العقد" v={CONTRACT_NAME[plan.contract]} />
            {plan.contract === 'murabaha' && <Line k="ربح Pay leeway (ثابت)" v={fmt(round2(grand - total))} />}
            <Line k="الثمن الإجمالي" v={fmt(grand)} strong />
            <Line k="تدفع اليوم" v={fmt(installments[0].amount)} />
            <Line k={`ثم ${installments.length - 1} أقساط شهرية`} v={`من ${dateAr(installments[1].due, false)}`} />
            <Divider />
            <Line k="سند لأمر عبر نافذ" v={fmt(owed)} icon="document-lock" color={C.warn} />
            <Line k="غرامة التأخير" v="لا يوجد" icon="shield-checkmark" color={C.ok} />
          </Card>

          <Pressable onPress={() => setAgree(!agree)} hitSlop={8}>
            <Row gap={10} style={{ alignItems: 'flex-start' }}>
              <Ionicons name={agree ? 'checkbox' : 'square-outline'} size={26} color={C.blue} />
              <T style={{ flex: 1 }}>قرأت خطوات العقد وأوافق عليها، وأوافق على توقيع سند لأمر بمبلغ {fmt(owed)}</T>
            </Row>
          </Pressable>

          <Button title={`وافق وادفع ${fmt(installments[0].amount)}`} onPress={approve} disabled={!canBuy} />
          <T size={12} color={C.mut} center>دفع تجريبي — لا تُخصم أي أموال ولا يُصدر سند حقيقي</T>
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
          <Button title="العودة للرئيسية" kind="secondary" onPress={() => router.replace('/home')} />
        </>
      )}
    </Screen>
  );
}

function Line({ k, v, strong, icon, color }) {
  return (
    <Row style={{ justifyContent: 'space-between' }}>
      <Row gap={6}>
        {icon && <Ionicons name={icon} size={16} color={color} />}
        <T color={color || C.mut}>{k}</T>
      </Row>
      <T w={strong ? 'b' : 's'} color={color || C.ink}>{v}</T>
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
