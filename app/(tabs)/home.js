import { useEffect, useRef, useState } from 'react';
import { View, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Header, T, Row, Card, Button, Meter, Mark } from '../../src/ui';
import { C, isDark, tint, soft } from '../../src/theme';
import { useStore } from '../../src/store';
import { fmt, dateAr } from '../../src/format';
import { outstanding, instStatus, isDone } from '../../src/domain/orders';
import { LIMITS } from '../../src/domain/plans';
import OrderCard from '../../src/components/OrderCard';
import CardFace from '../../src/components/CardFace';
import RiskBanner from '../../src/components/RiskBanner';
import { RankBadge } from '../../src/components/Rank';
import { ROWDIR, CHEV, isEn } from '../../src/i18n';
import { MiniRing } from '../../src/components/Charts';
import { toneColor } from '../../src/theme';
import { limitTone, dueWithin } from '../../src/domain/features';

export default function Home() {
  const router = useRouter();
  const { state, today, risk, limits, trust } = useStore();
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
        <UpcomingCarousel items={dueWithin(state.orders, today, null).slice(0, 12)} onPay={() => router.push('/pay')} onOpen={(id) => router.push(`/order/${id}`)} />
      ) : (
        <Header style={{ gap: 2, backgroundColor: C.homeCard }}>
          <T color={C.onBlue} size={14}>القسط القادم</T>
          <T w="b" size={26} color={C.white}>لا أقساط عليك</T>
          <T color={C.onBlue}>امسح رمز الدفع في أي متجر شريك لتبدأ</T>
        </Header>
      )}

      <RiskBanner risk={risk} compact />
      {overdue.length > 0 && !risk.restricted && (
        <Pressable onPress={() => router.push(`/hardship?order=${overdue[0].order.id}`)}>
          <Card style={{ backgroundColor: C.badSoft }}>
            <Row>
              <Ionicons name="alert-circle" size={22} color={C.bad} />
              <T w="s" color={C.bad} style={{ flex: 1 }}>عليك {overdue.length} قسط متأخر — لا غرامات، وإن تعسّرت اضغط هنا لطلب مهلة شهر</T>
            </Row>
          </Card>
        </Pressable>
      )}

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

// Two actions in one rounded track, like the segmented control: the main one is the raised white pill.
function PillPair({ main, other, style }) {
  const track = isDark() ? C.ground : C.segTrack;
  return (
    <Row gap={4} style={[{ backgroundColor: track, borderRadius: 28, padding: 4 }, style]}>
      <Pressable onPress={main[1]} accessibilityRole="button"
        style={({ pressed }) => ({ flex: 1, minHeight: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: C.segPill, opacity: pressed ? 0.85 : 1,
          shadowColor: '#0B1633', shadowOpacity: isDark() ? 0 : 0.1, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2 })}>
        <T w="b" size={16} color={C.ink}>{main[0]}</T>
      </Pressable>
      <Pressable onPress={other[1]} accessibilityRole="button"
        style={({ pressed }) => ({ flex: 1, minHeight: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}>
        <T w="s" size={16} color={C.mut}>{other[0]}</T>
      </Pressable>
    </Row>
  );
}

// The coming installments, one card each, swiped sideways. Arabic starts from the right, English from the left.
function UpcomingCarousel({ items, onPay, onOpen }) {
  const [w, setW] = useState(0);
  const [page, setPage] = useState(0);
  const ref = useRef(null);
  const ar = !isEn();
  const pages = ar ? [...items].reverse() : items; // in Arabic the first card sits at the far right
  const toIndex = (x) => { const k = Math.round(x / Math.max(w, 1)); return ar ? pages.length - 1 - k : k; };
  const start = () => { if (ar && w) ref.current?.scrollTo({ x: w * (pages.length - 1), animated: false }); };
  useEffect(start, [w, pages.length, ar]);

  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ gap: 10 }}>
      {w > 0 && (
        <ScrollView ref={ref} horizontal pagingEnabled showsHorizontalScrollIndicator={false} scrollEventThrottle={16}
          onContentSizeChange={start}
          onScroll={(e) => setPage(toIndex(e.nativeEvent.contentOffset.x))}>
          {pages.map((x) => (
            <View key={`${x.orderId}-${x.k}`} style={{ width: w }}>
              <Card tone="blue" style={{ gap: 2, borderRadius: 26, padding: 22, marginHorizontal: 0 }}>
                <Row style={{ justifyContent: 'space-between' }}>
                  <T color={C.onBlue} size={14}>{x.isNext && x === items[0] ? 'القسط القادم' : `الدفعة ${x.k + 1} من ${x.n}`}</T>
                  <T color={C.onBlue} size={13}>{items.indexOf(x) + 1} / {items.length}</T>
                </Row>
                <T w="b" size={38} color={C.white}>{fmt(x.amount)}</T>
                <T color={C.onBlue}>{dateAr(x.due)} · {x.merchant}</T>
                <PillPair style={{ marginTop: 14 }}
                  main={['ادفع الآن', onPay]} other={['تفاصيل الطلب', () => onOpen(x.orderId)]} />
              </Card>
            </View>
          ))}
        </ScrollView>
      )}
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
