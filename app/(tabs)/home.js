import { useCallback, useEffect, useRef, useState } from 'react';
import { View, Pressable, ScrollView, Animated } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Header, T, Row, Card, Button, Meter, Mark } from '../../src/ui';
import { C, isDark, tint, soft } from '../../src/theme';
import { useStore } from '../../src/store';
import { fmt, dateAr, CONTRACT_NAME } from '../../src/format';
import { outstanding, instStatus, isDone, remaining } from '../../src/domain/orders';
import { PLANS } from '../../src/domain/plans';
import { round2 } from '../../src/domain/money';
import { LIMITS } from '../../src/domain/plans';
import OrderCard from '../../src/components/OrderCard';
import CardFace from '../../src/components/CardFace';
import RiskBanner from '../../src/components/RiskBanner';
import { RankBadge } from '../../src/components/Rank';
import { ROWDIR, CHEV, isEn } from '../../src/i18n';
import { MiniRing } from '../../src/components/Charts';
import { confirmWithDevice } from '../../src/auth';
import { toneColor } from '../../src/theme';
import { limitTone, dueWithin, payTone } from '../../src/domain/features';
import { DueBanner, DueTag, isLateStage } from '../../src/components/DueNotice';
import { dueInfo, isEnforced } from '../../src/domain/orders';

export default function Home() {
  const router = useRouter();
  const { state, today, now, risk, limits, trust } = useStore();
  // Counts how often Home lost focus; the cards close when it changes.
  const [leftHome, setLeftHome] = useState(0);
  // Bumped when Home is left and again when it comes back, so the carousel also finds its place after being hidden.
  useFocusEffect(useCallback(() => { setLeftHome((n) => n + 1); return () => setLeftHome((n) => n + 1); }, []));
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
    <Screen tabs>
      <Row style={{ justifyContent: 'space-between' }}>
        <View>
          <T size={15} color={C.mut}>أهلًا</T>
          <Row gap={8}>
            <T w="b" size={24}>{state.user?.name}</T>
            <RankBadge trust={trust} size="s" />
          </Row>
        </View>
        <Mark size={34} />
      </Row>
      {next ? (
        <UpcomingCarousel items={dueWithin(state.orders, today, null).slice(0, 12)} orders={state.orders} today={today} reset={leftHome} onOpen={(id) => router.push(`/order/${id}`)} />
      ) : (
        <Header style={{ gap: 2, backgroundColor: C.homeCard }}>
          <T color={C.onBlue} size={14}>القسط القادم</T>
          <T w="b" size={26} color={C.white}>لا أقساط عليك</T>
          <T color={C.onBlue}>امسح رمز الدفع في أي متجر شريك لتبدأ</T>
        </Header>
      )}

      <RiskBanner risk={risk} compact />
      <DueBanner orders={state.orders} now={now} />

      <Pressable onPress={() => router.push('/scan')} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
        <Card tone="blue" style={{ backgroundColor: C.homeCard }}>
          <Row gap={14}>
            <View style={{ width: 48, height: 48, borderRadius: 14, backgroundColor: 'transparent', alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="qr-code" size={24} color={C.icon} />
            </View>
            <View style={{ flex: 1 }}>
              <T w="s" size={17} color={C.white}>امسح رمز الدفع</T>
              <T size={14} color={C.onBlue}>من صفحة الدفع في المتجر</T>
            </View>
            <Ionicons name={CHEV()} size={20} color={C.onHero} />
          </Row>
        </Card>
      </Pressable>

      <View style={{ flexDirection: ROWDIR(), gap: 8 }}>
        {[
          ['medal', trust.name, 'سلّم الثقة', trust.color, trust.bg, '/account/trust'],
          ['people', 'الجمعية', 'ادخار بلا فوائد', '#7A3FC2', '#F1E7FD', '/jamiya'],
          ['cart', 'شراء جماعي', 'خصم للمجموعة', C.blue, C.blueSoft, '/group/g1'],
          ['heart', 'الصدقة', state.charity?.on ? fmt(state.charity.total) : 'قرّب قسطك', '#15784A', '#E1F3E8', '/account/charity'],
        ].map(([icon, t, sub, fg, bg, to]) => (
          <Pressable key={to} onPress={() => router.push(to)} style={({ pressed }) => ({ flex: 1, backgroundColor: C.card, borderRadius: 16, paddingVertical: 12, paddingHorizontal: 4, alignItems: 'center', gap: 4, opacity: pressed ? 0.8 : 1 })}>
            <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: 'transparent', alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name={icon} size={20} color={C.icon} />
            </View>
            <T w="s" size={13} center numberOfLines={1}>{t}</T>
            <T size={10} color={C.mut} center numberOfLines={1}>{sub}</T>
          </Pressable>
        ))}
      </View>

      <Pressable onPress={() => router.push('/card')} style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}>
        {state.card?.issued ? (
          <View style={{ gap: 8 }}>
            <Row style={{ justifyContent: 'space-between' }}>
              <T w="b" size={17}>بطاقتي</T>
              <Row gap={4}><T w="s" size={14} color={C.blue}>إدارة البطاقة</T><Ionicons name={CHEV()} size={16} color={C.icon} /></Row>
            </Row>
            <CardFace last4={state.card.last4} expiry={state.card.expiry} name={state.user?.name} frozen={state.card.frozen || risk.restricted} badge={risk.restricted ? 'موقوفة' : 'مجمّدة'} plan platinum={trust.id === 'diamond'} />
          </View>
        ) : (
          <Card>
            <Row gap={14}>
              <View style={{ width: 64, height: 42, borderRadius: 8, backgroundColor: C.blueDeep, alignItems: 'center', justifyContent: 'center' }}>
                <Mark size={22} light />
              </View>
              <View style={{ flex: 1 }}>
                <T w="s" size={16}>بطاقة Pay leeway</T>
                <T size={13} color={C.mut}>أضفها لـ Apple Wallet وقسّط مشترياتك من أي محل</T>
              </View>
              <Ionicons name={CHEV()} size={20} color={C.mut} />
            </Row>
          </Card>
        )}
      </Pressable>

      <Card>
        <T w="s" size={16}>المتاح لك</T>
        <Limit label="4 دفعات بلا زيادة" used={usedShort} max={limits.short} />
        <Limit label="مرابحة 6 و12 شهرًا" used={usedLong} max={limits.long} />
      </Card>

      {active.length > 0 && <T w="s" size={17} style={{ marginTop: 6 }}>مشترياتك الحالية</T>}
      {active.slice(0, 3).map((o) => <OrderCard key={o.id} order={o} today={today} />)}
    </Screen>
  );
}

// Two choices in one rounded track. A blue pill slides to the one you tap, like a segmented control.
// "Pay now" opens the pay page; "Purchase details" opens a short summary inside the card.
function PillPair({ value, onChange, options, style, alert }) {
  const [w, setW] = useState(0);
  const pos = useRef(new Animated.Value(0)).current;
  const k = options.findIndex((o) => o[0] === value);
  const half = (w - 8) / 2;
  // Row order follows the language, so the first option sits on the right in Arabic.
  const offset = (idx) => (isEn() ? idx : options.length - 1 - idx) * half;
  useEffect(() => {
    Animated.spring(pos, { toValue: offset(k), useNativeDriver: false, speed: 18, bounciness: 6 }).start();
  }, [k, half]);
  const track = isDark() ? C.ground : C.segTrack;
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={[{ backgroundColor: track, borderRadius: 28, padding: 4 }, style]}>
      {w > 0 && (
        <Animated.View pointerEvents="none" style={{ position: 'absolute', top: 4, bottom: 4, left: 4, width: half, borderRadius: 24, backgroundColor: alert && value === 'pay' ? C.bad : C.fill, transform: [{ translateX: pos }] }} />
      )}
      <Row gap={0}>
        {options.map(([key, label]) => {
          const on = key === value;
          return (
            <Pressable key={key} onPress={() => onChange(key)} accessibilityRole="button" accessibilityState={{ selected: on }}
              style={{ flex: 1, minHeight: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' }}>
              <T w={on ? 'b' : 's'} size={16} color={on ? '#FFFFFF' : alert && key === 'pay' ? C.bad : C.mut} exact>{label}</T>
            </Pressable>
          );
        })}
      </Row>
    </View>
  );
}

// A short summary of the purchase, shown inside the card when "Purchase details" is chosen.
function BriefDetails({ order, today, onOpen }) {
  const left = remaining(order);
  const paid = round2(order.grand - left);
  const leftCount = order.installments.filter((i) => !i.paid).length;
  const next = order.installments.find((i) => !i.paid);
  const line = (k, v) => (
    <Row style={{ justifyContent: 'space-between' }}>
      <T size={13} color={C.onBlue}>{k}</T>
      <T w="s" size={13} color={C.white}>{v}</T>
    </Row>
  );
  return (
    <View style={{ gap: 10 }}>
      <Row gap={14}>
        <MiniRing value={paid} max={order.grand} label="مدفوع" color={toneColor(payTone(paid, order.grand))} />
        <View style={{ flex: 1, gap: 4 }}>
          {line('الخطة', `${CONTRACT_NAME[order.contract]} · ${PLANS[order.planId].label}`)}
          {line('المدفوع', `${fmt(paid)} من ${fmt(order.grand)}`)}
          {line('المتبقي', fmt(left))}
          {line('أقساط متبقية', `${leftCount}${next ? ` · التالي ${dateAr(next.due, false)}` : ''}`)}
        </View>
      </Row>
      <Pressable onPress={onOpen} accessibilityRole="link" hitSlop={8} style={{ alignSelf: 'flex-start' }}>
        <T w="s" size={14} color={C.blue}>كل تفاصيل الطلب</T>
      </Pressable>
    </View>
  );
}

// One panel under the pill that opens, closes and switches between "details" and "pay" smoothly.
// Its height glides to whatever the shown content measures, so switching never collapses one panel
// while opening another (that was the jump), and it never snaps to zero before the new content is measured.
function Expand({ open, which, render, onShown }) {
  const [shown, setShown] = useState(open ? which : null);
  const [h, setH] = useState(0);
  const height = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(open ? 1 : 0)).current;

  useEffect(() => {
    if (open) {
      setShown(which);
      fade.setValue(0);
      Animated.timing(fade, { toValue: 1, duration: 220, useNativeDriver: false }).start();
    } else {
      Animated.parallel([
        Animated.timing(height, { toValue: 0, duration: 240, useNativeDriver: false }),
        Animated.timing(fade, { toValue: 0, duration: 180, useNativeDriver: false }),
      ]).start(({ finished }) => { if (finished) setShown(null); });
    }
  }, [open, which]);

  useEffect(() => { onShown?.(shown != null); }, [shown]);
  useEffect(() => {
    if (open && h > 0) Animated.timing(height, { toValue: h, duration: 240, useNativeDriver: false }).start();
  }, [h, open]);

  if (shown == null) return null;
  return (
    <Animated.View style={{ height, overflow: 'hidden' }}>
      <Animated.View style={{ position: 'absolute', left: 0, right: 0, top: 0, opacity: fade }}
        onLayout={(e) => { const nh = Math.ceil(e.nativeEvent.layout.height); if (Math.abs(nh - h) > 1) setH(nh); }}>
        {render(shown)}
      </Animated.View>
    </Animated.View>
  );
}

// Card colors for the saved payment methods (demo cards with made-up last digits).
const METHOD_LOOK = {
  mada: { name: 'مدى', bg: '#0E7A4B' },
  visa: { name: 'فيزا', bg: '#1A2F7A' },
  mastercard: { name: 'ماستركارد', bg: '#2B2B33' },
  applepay: { name: 'Apple Pay', bg: '#111111' },
  plcard: { name: 'بطاقة Pay leeway', bg: '#0146E0' },
};

// Pay right here: pick one of your cards, then the pay button asks for Face ID. No new page opens.
function InlinePay({ x, order }) {
  const router = useRouter();
  const { state, now, pay, setDefaultMethod } = useStore();
  const enforced = isEnforced(order, now);
  const late = enforced || dueInfo(x, now).stage === 'late';
  // Once the note applies, installments stop: the whole rest of the purchase is paid at once.
  const amount = enforced ? remaining(order) : x.amount;
  const cards = [
    ...state.methods.map((m) => ({ id: m.id, type: m.type, last4: m.last4 })),
    ...(state.card?.issued && !state.card.frozen ? [{ id: 'plcard', type: 'plcard', last4: state.card.last4 }] : []),
  ];
  // Apple Pay is always offered (simulated here), unless it is already a saved method.
  if (!cards.some((c) => c.type === 'applepay')) cards.push({ id: 'applepay', type: 'applepay', last4: '' });
  const [method, setMethod] = useState(state.defaultMethod || cards[0]?.id);
  const [busy, setBusy] = useState(false);
  if (!x.isNext && !enforced) {
    return <T size={13} color={C.onBlue} style={{ marginTop: 12 }}>تُدفع بعد سداد الدفعة التي قبلها</T>;
  }
  const doPay = async () => {
    setBusy(true);
    const ok = await confirmWithDevice(`تأكيد سداد ${fmt(amount)}`); // Face ID on the phone
    setBusy(false);
    if (!ok) return;
    if (state.methods.some((m) => m.id === method) && method !== state.defaultMethod) setDefaultMethod(method);
    pay(x.orderId, enforced);
    router.push(`/order/${x.orderId}?paid=${amount}`);
  };
  return (
    <View style={{ gap: 12 }}>
      <T w="s" size={13} color={C.onBlue}>اختر البطاقة</T>
      <View style={{ flexDirection: ROWDIR(), flexWrap: 'wrap', gap: 8 }}>
        {cards.map((c) => {
          const on = c.id === method;
          const look = METHOD_LOOK[c.type] || METHOD_LOOK.mada;
          return (
            <Pressable key={c.id} onPress={() => setMethod(c.id)} accessibilityRole="radio" accessibilityState={{ checked: on }}
              style={{ width: 94, height: 62, borderRadius: 12, padding: 2, borderWidth: 2, borderColor: on ? C.fill : 'transparent' }}>
              <View style={{ flex: 1, borderRadius: 10, backgroundColor: look.bg, padding: 8, justifyContent: 'space-between', opacity: on ? 1 : 0.75 }}>
                <Row style={{ justifyContent: 'space-between' }}>
                  {c.type === 'applepay'
                    ? <Row gap={2}><Ionicons name="logo-apple" size={14} color="#FFFFFF" /><T w="s" size={12} color="#FFFFFF" exact>Pay</T></Row>
                    : <T w="s" size={11} color="#FFFFFF" exact numberOfLines={1} style={{ flexShrink: 1 }}>{look.name}</T>}
                  {on && <Ionicons name="checkmark-circle" size={15} color="#FFFFFF" />}
                </Row>
                <T w="s" size={12} color="#FFFFFF" exact>{c.last4 ? `•••• ${c.last4}` : ' '}</T>
              </View>
            </Pressable>
          );
        })}
      </View>
      {enforced && <T size={13} color={C.bad}>طُبّق السند لأمر: توقف التقسيط، والمطلوب كامل المتبقي دفعة واحدة.</T>}
      <Button title={enforced ? `سداد كامل المتبقي ${fmt(amount)}` : method === 'applepay' ? `ادفع ${fmt(amount)} بـ Apple Pay` : `ادفع ${fmt(amount)}`} kind={late ? 'danger' : 'primary'} loading={busy} onPress={doPay} />
      <T size={12} color={C.onBlue} center>تأكيد الدفع ببصمة الوجه · دفع تجريبي لا تُخصم فيه أموال</T>
    </View>
  );
}

// One coming installment as a card: the amount, date and the two-choice pill.
// Its panel is drawn under the carousel (see below), so opening it never changes the carousel's own height.
function UpcomingCard({ x, items, choice, joined, onChoose }) {
  const { now, state } = useStore();
  const order = state.orders.find((o) => o.id === x.orderId);
  const info = order && isEnforced(order, now) ? { stage: 'enforced' } : dueInfo(x, now);
  const late = isLateStage(info.stage);
  return (
    <Card tone="blue" style={[{ gap: 2, borderRadius: 26, borderBottomLeftRadius: joined ? 0 : 26, borderBottomRightRadius: joined ? 0 : 26, padding: 22, marginHorizontal: 0 }, joined && { shadowOpacity: 0, elevation: 0 }]}>
      <Row style={{ justifyContent: 'space-between' }}>
        <T color={C.onBlue} size={14}>{x.isNext && x === items[0] ? 'القسط القادم' : `الدفعة ${x.k + 1} من ${x.n}`}</T>
        <T color={C.onBlue} size={13}>{items.indexOf(x) + 1} / {items.length}</T>
      </Row>
      <Row gap={8}>
        {late && <Ionicons name="alert-circle" size={26} color={C.bad} />}
        <T w="b" size={38} color={late ? C.bad : C.white}>{fmt(x.amount)}</T>
      </Row>
      <T color={C.onBlue}>{dateAr(x.due)} · {x.merchant}</T>
      <View style={{ marginTop: 6 }}><DueTag info={info} /></View>
      <PillPair style={{ marginTop: 14 }} value={choice.mode} onChange={onChoose} alert={late}
        options={[['details', 'تفاصيل الطلب'], ['pay', 'ادفع الآن']]} />
    </Card>
  );
}

const keyOf = (x) => `${x.orderId}-${x.k}`;

// The coming installments, one card each, swiped sideways. Arabic starts from the right, English from the left.
// Each card keeps its choice while you swipe; only the card on screen shows its panel, which folds and unfolds
// smoothly under it. Leaving Home closes them all.
function UpcomingCarousel({ items, orders, today, reset, onOpen }) {
  const [w, setW] = useState(0);
  const [page, setPage] = useState(0);
  const [choices, setChoices] = useState({});
  const [panelShown, setPanelShown] = useState(false);
  const ref = useRef(null);
  const ar = !isEn();
  const pages = ar ? [...items].reverse() : items; // in Arabic the first card sits at the far right
  const toIndex = (x) => { const k = Math.round(x / Math.max(w, 1)); return ar ? pages.length - 1 - k : k; };
  const start = () => { if (ar && w) ref.current?.scrollTo({ x: w * (pages.length - 1), animated: false }); };
  useEffect(start, [w, pages.length, ar]);
  // Back on Home after another page: everything closed, and the carousel shows the first card again.
  useEffect(() => { setChoices({}); setPage(0); start(); }, [reset]);

  const get = (x) => choices[keyOf(x)] || { mode: 'pay', open: false };
  const choose = (x, m) => {
    const c = get(x);
    const next = m === c.mode && c.open ? { mode: 'pay', open: false } : { mode: m, open: true };
    setChoices((all) => ({ ...all, [keyOf(x)]: next }));
  };
  const cur = items[page];
  const curChoice = cur ? get(cur) : { mode: 'pay', open: false };
  const curOrder = cur && orders.find((o) => o.id === cur.orderId);
  const byKey = Object.fromEntries(items.map((x) => [keyOf(x), x]));

  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ gap: 10 }}>
      <View>
        {w > 0 && (
          <ScrollView ref={ref} horizontal pagingEnabled showsHorizontalScrollIndicator={false} scrollEventThrottle={16}
            onContentSizeChange={start}
            onScroll={(e) => { const k = toIndex(e.nativeEvent.contentOffset.x); setPage((p) => (p === k ? p : k)); }}>
            {pages.map((x) => (
              <View key={keyOf(x)} style={{ width: w }}>
                <UpcomingCard x={x} items={items} choice={get(x)} joined={panelShown && x === cur} onChoose={(m) => choose(x, m)} />
              </View>
            ))}
          </ScrollView>
        )}
        <View style={{ marginTop: -2 }}>
        <Expand open={curChoice.open && !!curOrder} which={cur ? `${keyOf(cur)}|${curChoice.mode}` : ''} onShown={setPanelShown}
          render={(which) => {
            const [k, mode] = which.split('|');
            const x = byKey[k];
            const order = x && orders.find((o) => o.id === x.orderId);
            if (!x || !order) return null;
            return (
              <Card tone="blue" style={{ borderTopLeftRadius: 0, borderTopRightRadius: 0, borderRadius: 26, paddingTop: 0, paddingHorizontal: 22, paddingBottom: 22, gap: 0, shadowOpacity: 0, elevation: 0 }}>
                {mode === 'details'
                  ? <BriefDetails order={order} today={today} onOpen={() => onOpen(x.orderId)} />
                  : <InlinePay x={x} order={order} />}
              </Card>
            );
          }} />
        </View>
      </View>
      {items.length > 1 && (
        <Row gap={6} style={{ justifyContent: 'center' }}>
          {items.slice(0, 12).map((_, i) => (
            <View key={i} style={{ width: i === page ? 16 : 6, height: 6, borderRadius: 3, backgroundColor: i === page ? C.fill : C.line }} />
          ))}
        </Row>
      )}
    </View>
  );
}

function Limit({ label, used, max }) {
  const tone = toneColor(limitTone(max - used, max));
  return (
    <Row gap={12} style={{ marginTop: 4 }}>
      <MiniRing value={max - used} max={max} size={44} />
      <View style={{ flex: 1, gap: 6 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <T size={14} color={C.mut}>{label}</T>
          <T w="b" size={15} color={tone}>{fmt(Math.max(0, max - used))}</T>
        </Row>
        <Meter value={max - used} max={max} color={tone} />
      </View>
    </Row>
  );
}
