import { useEffect, useRef, useState } from 'react';
import { View, Pressable, TextInput, Animated, Easing, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Screen, Header, T, Row, Card, Button, Choice, Divider } from '../src/ui';
import CardFace from '../src/components/CardFace';
import WalletSheet, { WalletButton } from '../src/components/WalletSheet';
import RiskBanner from '../src/components/RiskBanner';
import { C, F } from '../src/theme';
import { useStore } from '../src/store';
import { fmt, dateAr } from '../src/format';
import { confirmWithDevice } from '../src/auth';
import { CARD_PLANS, CARD_PERKS } from '../src/data/cardPlans';
import { cardPrice } from '../src/domain/features';

const STEPS = ['الباقة', 'بياناتك', 'الدفع'];
const METHOD_NAME = { mada: 'مدى', visa: 'فيزا', mastercard: 'ماستركارد', applepay: 'Apple Pay' };

export default function Subscribe() {
  const router = useRouter();
  const { state, risk, trust, issueCard, updateUser, setCard } = useStore();
  const platinum = trust.id === 'diamond';
  const u = state.user || {};
  const [step, setStep] = useState(0); // 0..2, then 'processing', 'reveal'
  const [planId, setPlanId] = useState('monthly');
  const [phone, setPhone] = useState(u.phone || '');
  const [email, setEmail] = useState(u.email || '');
  const [confirmData, setConfirmData] = useState(false);
  const [methodId, setMethodId] = useState(state.defaultMethod || state.methods[0]?.id);
  const [terms, setTerms] = useState(false);
  const [err, setErr] = useState('');
  const [wallet, setWallet] = useState(false);
  const plan = CARD_PLANS.find((p) => p.id === planId);
  const back = () => (typeof step === 'number' && step > 0 ? setStep(step - 1) : router.canGoBack() ? router.back() : router.replace('/card'));

  if (risk.restricted && typeof step === 'number') {
    return (
      <Screen>
        <Header title="الاشتراك في البطاقة" onBack={back} />
        <RiskBanner risk={risk} />
      </Screen>
    );
  }

  const next = () => {
    setErr('');
    if (step === 1) {
      if (!/^05\d{8}$/.test(phone)) return setErr('رقم الجوال 10 أرقام ويبدأ بـ 05');
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setErr('البريد الإلكتروني غير صحيح');
      if (!confirmData) return setErr('أكّد صحة بياناتك للمتابعة');
      updateUser({ phone, email: email.trim() });
    }
    setStep(step + 1);
  };

  const pay = async () => {
    setErr('');
    if (!methodId) return setErr('أضف طريقة دفع من حسابك أولًا');
    if (!terms) return setErr('وافق على شروط الاشتراك للمتابعة');
    if (!(await confirmWithDevice(platinum ? 'إصدار البطاقة البلاتينية' : `الاشتراك ودفع ${fmt(plan.price)}`))) return;
    setStep('processing');
    await new Promise((r) => setTimeout(r, 1800));
    issueCard({ plan: plan.id, price: cardPrice(plan, trust), methodId });
    setStep('reveal');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  };

  if (step === 'processing') {
    return (
      <Screen blue scroll={false} style={{ justifyContent: 'center', alignItems: 'center', gap: 18 }}>
        <ActivityIndicator size="large" color={C.white} />
        <T w="s" size={18} color={C.white} center>نجهّز بطاقتك…</T>
        <T color={C.onBlue} center>نتحقق من الدفع ونصدر بطاقتك الرقمية</T>
      </Screen>
    );
  }

  if (step === 'reveal') {
    const card = state.card || {};
    return (
      <Reveal platinum={platinum}
        card={card}
        name={u.name}
        plan={plan}
        onWallet={() => setWallet(true)}
        onDone={() => router.replace('/card')}
        wallet={<WalletSheet visible={wallet} card={card} name={u.name} onDone={() => setCard({ inWallet: true })} onClose={() => { setWallet(false); router.replace('/card'); }} />}
      />
    );
  }

  return (
    <Screen>
      <Header title="الاشتراك في البطاقة" sub={`الخطوة ${step + 1} من 3 · ${STEPS[step]}`} onBack={back}>
        <Row gap={6} style={{ marginTop: 10 }}>
          {STEPS.map((s, i) => (
            <View key={s} style={{ flex: 1, gap: 4 }}>
              <View style={{ height: 5, borderRadius: 3, backgroundColor: i <= step ? C.white : 'rgba(255,255,255,0.3)' }} />
              <T size={12} w={i === step ? 'b' : 'r'} color={i <= step ? C.white : C.onBlue} center>{s}</T>
            </View>
          ))}
        </Row>
      </Header>

      {step === 0 && (
        <>
          <T w="b" size={18}>اختر باقتك</T>
          {CARD_PLANS.map((p) => (
            <Choice key={p.id} on={p.id === planId} onPress={() => setPlanId(p.id)}>
              {(on) => (
                <Row style={{ justifyContent: 'space-between' }}>
                  <Row gap={10}>
                    <Ionicons name={on ? 'radio-button-on' : 'radio-button-off'} size={22} color={on ? C.white : C.blue} />
                    <View>
                      <T w="b" size={17} color={on ? C.white : C.ink}>{p.name}</T>
                      <T size={13} color={on ? C.onBlue : C.mut}>{p.note}</T>
                    </View>
                  </Row>
                  <View>
                    <T w="b" size={20} color={on ? C.white : platinum ? C.ok : C.blue}>{platinum ? 'مجانًا' : fmt(p.price)}</T>
                    <T size={12} color={on ? C.onBlue : C.mut}>{p.per}</T>
                  </View>
                </Row>
              )}
            </Choice>
          ))}
          <Card style={{ gap: 10 }}>
            <T w="s">يشمل الاشتراك</T>
            {CARD_PERKS.map(([icon, fg, bg, t]) => (
              <Row key={t} gap={10}>
                <View style={{ width: 30, height: 30, borderRadius: 9, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name={icon} size={16} color={fg} />
                </View>
                <T>{t}</T>
              </Row>
            ))}
          </Card>
          <Button title="التالي" onPress={next} />
        </>
      )}

      {step === 1 && (
        <>
          <T w="b" size={18}>تأكيد بياناتك</T>
          <Card>
            <Line k="الاسم" v={u.name} />
            <Line k="رقم الهوية" v={'•••••• ' + (u.nationalId || '').slice(-4)} />
            <Row gap={6}><Ionicons name="shield-checkmark" size={15} color={C.ok} /><T size={13} color={C.ok}>موثّقة عبر نفاذ (محاكاة)</T></Row>
          </Card>
          <Field label="رقم الجوال (لإرسال رموز التحقق)" value={phone} onChangeText={(v) => setPhone(v.replace(/\D/g, '').slice(0, 10))} placeholder="05xxxxxxxx" keyboardType="number-pad" />
          <Field label="البريد الإلكتروني (للفواتير) — اختياري" value={email} onChangeText={setEmail} placeholder="name@example.com" keyboardType="email-address" autoCapitalize="none" />
          <Check on={confirmData} onPress={() => setConfirmData(!confirmData)} text="أقرّ بأن بياناتي صحيحة ومحدّثة" />
          {!!err && <T color={C.bad} size={14}>{err}</T>}
          <Button title="التالي" onPress={next} />
        </>
      )}

      {step === 2 && (
        <>
          <T w="b" size={18}>طريقة دفع الاشتراك</T>
          {state.methods.length === 0 ? (
            <Card style={{ alignItems: 'center' }}>
              <T color={C.mut} center>لا توجد طرق دفع</T>
              <Button title="إضافة طريقة دفع" kind="secondary" onPress={() => router.push('/account/payments')} style={{ alignSelf: 'stretch' }} />
            </Card>
          ) : state.methods.map((m) => (
            <Choice key={m.id} on={m.id === methodId} onPress={() => setMethodId(m.id)}>
              {(on) => (
                <Row gap={10}>
                  <Ionicons name={on ? 'radio-button-on' : 'radio-button-off'} size={20} color={on ? C.white : C.blue} />
                  <T w="s" color={on ? C.white : C.ink}>{METHOD_NAME[m.type]}</T>
                  <T color={on ? C.onBlue : C.mut} style={{ writingDirection: 'ltr' }}>{m.last4 ? '•••• ' + m.last4 : ''}</T>
                </Row>
              )}
            </Choice>
          ))}
          <Card>
            <T w="s">ملخص الاشتراك</T>
            <Line k="الباقة" v={plan.name} />
            <Line k="الرسوم" v={platinum ? 'مجانًا — رتبة ماسي' : `${fmt(plan.price)} ${plan.per}`} />
            <Line k="التجديد" v="تلقائي، ويمكنك الإلغاء متى شئت" />
            <Divider />
            <Row gap={8} style={{ alignItems: 'flex-start' }}>
              <Ionicons name="ribbon" size={18} color={C.ok} />
              <T size={13} color={C.ok} style={{ flex: 1 }}>رسوم الاشتراك ثابتة مقابل خدمات البطاقة، لا تزيد بزيادة مشترياتك ولا بمدة السداد، ولا فوائد على الأقساط. تُعرض صيغتها على الهيئة الشرعية.</T>
            </Row>
          </Card>
          <Check on={terms} onPress={() => setTerms(!terms)} text="قرأت شروط اشتراك البطاقة وأوافق عليها" link={() => router.push('/account/sharia?tab=terms')} />
          {!!err && <T color={C.bad} size={14}>{err}</T>}
          <Button title={platinum ? 'احصل على بطاقتك البلاتينية مجانًا' : `اشترك وادفع ${fmt(plan.price)}`} onPress={pay} />
          <T size={12} color={C.mut} center>دفع تجريبي — لا تُخصم أي أموال</T>
        </>
      )}
    </Screen>
  );
}

// The finale: the card flips in, a light sweeps across it, then the wallet button appears beneath it.
function Reveal({ card, name, plan, platinum, onWallet, onDone, wallet }) {
  const flip = useRef(new Animated.Value(0)).current;
  const sweep = useRef(new Animated.Value(0)).current;
  const rest = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.sequence([
      Animated.timing(flip, { toValue: 1, duration: 1100, easing: Easing.out(Easing.back(1.2)), useNativeDriver: true }),
      Animated.timing(sweep, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.timing(rest, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();
  }, []);
  const rotateY = flip.interpolate({ inputRange: [0, 1], outputRange: ['-180deg', '0deg'] });
  const scale = flip.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] });
  const sweepX = sweep.interpolate({ inputRange: [0, 1], outputRange: [-420, 420] });

  return (
    <Screen blue style={{ justifyContent: 'center', gap: 20, paddingTop: 40 }}>
      <View style={{ alignItems: 'center', gap: 6 }}>
        <Ionicons name="sparkles" size={30} color="#E8C772" />
        <T w="b" size={26} color={C.white} center>مبروك! بطاقتك جاهزة</T>
        <T color={C.onBlue} center>{platinum ? 'البطاقة البلاتينية مجانًا لرتبتك الماسية' : `اشتراك ${plan?.name} · قسّط في أي محل بلا زيادة`}</T>
      </View>

      <View style={{ paddingHorizontal: 6 }}>
        <View style={{ position: 'absolute', left: 30, right: 30, top: 30, bottom: -10, borderRadius: 30, backgroundColor: 'rgba(232,199,114,0.25)' }} />
        <Animated.View style={{ transform: [{ perspective: 900 }, { rotateY }, { scale }] }}>
          <View style={{ borderRadius: 22, overflow: 'hidden' }}>
            <CardFace last4={card.last4} expiry={card.expiry} name={name} plan platinum={platinum} />
            <Animated.View pointerEvents="none" style={{ position: 'absolute', top: -60, bottom: -60, width: 70, backgroundColor: 'rgba(255,255,255,0.28)', transform: [{ translateX: sweepX }, { rotate: '20deg' }] }} />
          </View>
        </Animated.View>
      </View>

      <Animated.View style={{ gap: 12, opacity: rest, transform: [{ translateY: rest.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }}>
        {card.inWallet ? (
          <Row gap={8} style={{ justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 14, padding: 12 }}>
            <Ionicons name="checkmark-circle" size={20} color={C.white} />
            <T w="s" color={C.white}>مضافة إلى Apple Wallet</T>
          </Row>
        ) : (
          <WalletButton onPress={onWallet} />
        )}
        <T size={13} color={C.onBlue} center>بعد إضافتها ادفع عبر Apple Pay بلمسة من جوالك أو ساعتك</T>
        <Button title="إدارة البطاقة" kind="light" onPress={onDone} />
        <Button title="لاحقًا" kind="ghostLight" onPress={onDone} />
      </Animated.View>
      {wallet}
    </Screen>
  );
}

function Line({ k, v }) {
  return (
    <Row style={{ justifyContent: 'space-between' }}>
      <T color={C.mut}>{k}</T>
      <T w="s" style={{ flexShrink: 1 }}>{v}</T>
    </Row>
  );
}

function Check({ on, onPress, text, link }) {
  return (
    <Row gap={10} style={{ alignItems: 'flex-start' }}>
      <Pressable onPress={onPress} hitSlop={8}><Ionicons name={on ? 'checkbox' : 'square-outline'} size={26} color={C.blue} /></Pressable>
      <T style={{ flex: 1 }} onPress={onPress}>{text}{link ? ' ' : ''}{link && <T color={C.blue} w="s" onPress={link}>(عرض الشروط)</T>}</T>
    </Row>
  );
}

function Field({ label, ...props }) {
  return (
    <View style={{ gap: 6 }}>
      <T w="m" size={14} color={C.mut}>{label}</T>
      <TextInput {...props} placeholderTextColor="#9A9FAD"
        style={{ minHeight: 52, borderRadius: 14, backgroundColor: C.card, paddingHorizontal: 14, fontSize: 16, fontFamily: F.r, color: C.ink, textAlign: 'left', writingDirection: 'ltr' }} />
    </View>
  );
}
