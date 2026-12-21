import { useState } from 'react';
import { View, Pressable, Switch } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Header, T, Row, Card, Button, Tag, Divider } from '../src/ui';
import { MenuGroup, MenuItem } from '../src/components/Menu';
import CardFace from '../src/components/CardFace';
import WalletSheet, { WalletButton } from '../src/components/WalletSheet';
import RiskBanner from '../src/components/RiskBanner';
import { C, shadow, tint, soft } from '../src/theme';
import { useStore } from '../src/store';
import { fmt, dateAr } from '../src/format';
import { checkEligibility, outstanding, remaining } from '../src/domain/orders';
import { round2 } from '../src/domain/money';
import { confirmWithDevice } from '../src/auth';
import { CARD_PLANS, CARD_PERKS } from '../src/data/cardPlans';

// Sample in-store purchases for trying the card; places and amounts are made up.
const SAMPLE_SPENDS = [
  ['سوبرماركت الحي', 'cart', 286.4],
  ['صيدلية الشفاء', 'medkit', 94.5],
  ['محطة وقود', 'car', 120],
  ['مقهى القهوة المختصة', 'cafe', 42],
  ['مكتبة المعرفة', 'book', 158],
];

export default function CardScreen() {
  const router = useRouter();
  const { state, today, risk, limits, trust, setCard, cancelCard, buy, stamp } = useStore();
  const platinum = trust.id === 'diamond';
  const card = state.card || {};
  const [wallet, setWallet] = useState(false);
  const [msg, setMsg] = useState(null);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/home'));
  const available = round2(limits.short - outstanding(state.orders, 'short'));
  const spends = state.orders.filter((o) => o.source === 'card');
  const blocked = risk.restricted;

  const trySpend = async () => {
    if (blocked) return setMsg(['bad', 'البطاقة موقوفة لأن حسابك مقيّد مؤقتًا.']);
    if (card.frozen) return setMsg(['bad', 'البطاقة مجمّدة. ألغِ التجميد أولًا.']);
    const [place, , amount] = SAMPLE_SPENDS[Math.floor(Math.random() * SAMPLE_SPENDS.length)];
    if (!checkEligibility(state.orders, amount, 'p4', today).ok) return setMsg(['bad', `رُفضت العملية: ${fmt(amount)} تتجاوز المتاح لك`]);
    if (!(await confirmWithDevice(`الدفع في ${place} ${fmt(amount)}`))) return;
    buy({ merchant: place, items: [['مشتريات من المحل', amount, 1]], total: amount, planId: 'p4', stamps: [stamp(), stamp(), stamp()], source: 'card' });
    setMsg(['ok', `تم الدفع في ${place}: ${fmt(amount)}، مقسّطة على 4 بلا زيادة (محاكاة)`]);
  };

  if (!card.issued) {
    return (
      <Screen>
        <Header title={platinum ? 'بطاقة Pay leeway البلاتينية' : 'بطاقة Pay leeway'} sub="اشتراك يتيح لك التقسيط في أي محل" onBack={back} />
        <View style={{ paddingHorizontal: 10 }}><CardFace plan platinum={platinum} muted={blocked} /></View>
        <Row gap={10} style={{ backgroundColor: platinum ? C.okSoft : C.chip, borderRadius: 16, padding: 14, alignItems: 'flex-start' }}>
          <Ionicons name="diamond" size={20} color={platinum ? C.ok : '#0098EF'} />
          <T size={14} color={platinum ? C.ok : C.ink} style={{ flex: 1 }}>{platinum ? 'رتبتك ماسي: بطاقتك البلاتينية مجانًا بلا رسوم اشتراك.' : 'أصحاب الرتبة الماسية في سلّم الثقة يحصلون على البطاقة البلاتينية مجانًا.'}</T>
        </Row>
        <RiskBanner risk={risk} />
        <Card style={{ gap: 12 }}>
          {CARD_PERKS.map(([icon, fg, bg, t, d]) => (
            <Row key={t} gap={12}>
              <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={icon} size={20} color={C.icon} />
              </View>
              <View style={{ flex: 1 }}>
                <T w="s">{t}</T>
                <T size={13} color={C.mut}>{d}</T>
              </View>
            </Row>
          ))}
        </Card>
        <Row gap={10}>
          {CARD_PLANS.map((p) => (
            <View key={p.id} style={[{ flex: 1, backgroundColor: C.card, borderRadius: 16, padding: 14, gap: 2 }, shadow]}>
              <T w="s" color={C.mut}>{p.name}</T>
              <T w="b" size={20} color={platinum ? C.ok : C.blue}>{platinum ? 'مجانًا' : fmt(p.price)}</T>
              <T size={12} color={C.mut}>{p.per} · {p.note}</T>
            </View>
          ))}
        </Row>
        <Button title="اشترك الآن" onPress={() => router.push('/card-subscribe')} disabled={blocked} />
        <T size={12} color={C.mut} center>اشتراك وبطاقة تجريبيان — لا تُخصم أي أموال</T>
      </Screen>
    );
  }

  const sub = card.subscription || {};
  const plan = CARD_PLANS.find((p) => p.id === sub.plan);

  return (
    <Screen>
      <Header title="بطاقتي" onBack={back} />
      <View style={{ paddingHorizontal: 4 }}>
        <CardFace last4={card.last4} expiry={card.expiry} name={state.user?.name} frozen={card.frozen || blocked} badge={blocked ? 'موقوفة' : 'مجمّدة'} plan platinum={platinum} />
      </View>
      <RiskBanner risk={risk} />

      {card.inWallet ? (
        <Row gap={8} style={{ justifyContent: 'center', backgroundColor: C.okSoft, borderRadius: 14, padding: 12 }}>
          <Ionicons name="checkmark-circle" size={20} color={C.ok} />
          <T w="s" color={C.ok}>مضافة إلى Apple Wallet — ادفع عبر Apple Pay (محاكاة)</T>
        </Row>
      ) : (
        !blocked && <WalletButton onPress={() => setWallet(true)} />
      )}

      <Row gap={10}>
        <Quick icon={card.frozen ? 'play' : 'snow'} label={card.frozen ? 'إلغاء التجميد' : 'تجميد'} color={card.frozen ? C.ok : '#0E7490'} bg={card.frozen ? C.okSoft : '#DDF3F8'} onPress={() => setCard({ frozen: !card.frozen })} />
        <Quick icon="flash" label="تجربة دفع" color={C.blue} bg={C.blueSoft} onPress={trySpend} disabled={blocked} />
        <Quick icon="speedometer" label="الحد" color={C.ok} bg={C.okSoft} onPress={() => router.push('/account/limit')} />
      </Row>

      {msg && (
        <Row style={{ backgroundColor: msg[0] === 'ok' ? C.okSoft : C.badSoft, borderRadius: 14, padding: 12 }}>
          <Ionicons name={msg[0] === 'ok' ? 'checkmark-circle' : 'alert-circle'} size={20} color={msg[0] === 'ok' ? C.ok : C.bad} />
          <T w="s" size={14} color={msg[0] === 'ok' ? C.ok : C.bad} style={{ flex: 1 }}>{msg[1]}</T>
        </Row>
      )}

      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <T color={C.mut}>المتاح للبطاقة</T>
          <T w="b" size={20} color={blocked ? C.bad : C.ok}>{fmt(blocked ? 0 : available)}</T>
        </Row>
        <T size={13} color={C.mut}>تدفع ربع المبلغ عند الشراء، والباقي على 3 أشهر بلا أي زيادة.</T>
      </Card>

      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <Row gap={8}>
            <Ionicons name="diamond" size={18} color="#C9A24B" />
            <T w="s">اشتراكك</T>
          </Row>
          <Tag text={plan ? plan.name : '—'} tone="blue" />
        </Row>
        <Divider />
        <Line k="الرسوم" v={platinum ? 'مجانًا — رتبة ماسي' : plan ? `${fmt(plan.price)} ${plan.per}` : '—'} />
        <Line k="بدأ في" v={dateAr(sub.since)} />
        <Line k="يتجدد في" v={dateAr(sub.renews)} />
        {confirmCancel ? (
          <Row style={{ marginTop: 6 }}>
            <Button title="إلغاء الاشتراك" kind="danger" onPress={() => { cancelCard(); setConfirmCancel(false); }} style={{ flex: 1, minHeight: 44 }} />
            <Button title="تراجع" kind="secondary" onPress={() => setConfirmCancel(false)} style={{ flex: 1, minHeight: 44 }} />
          </Row>
        ) : (
          <Pressable onPress={() => setConfirmCancel(true)} style={{ alignSelf: 'flex-start', marginTop: 4 }}>
            <T size={13} color={C.bad}>إلغاء الاشتراك وإيقاف البطاقة</T>
          </Pressable>
        )}
      </Card>

      <MenuGroup title="إعدادات البطاقة">
        <MenuItem icon="globe" title="الدفع الإلكتروني" sub="الشراء من المواقع والتطبيقات" right={<Switch value={!!card.online} onValueChange={(v) => setCard({ online: v })} trackColor={{ true: C.blue }} />} />
        <MenuItem icon="radio" title="الدفع اللاتلامسي" sub="الدفع بلمسة في المحلات" right={<Switch value={!!card.contactless} onValueChange={(v) => setCard({ contactless: v })} trackColor={{ true: C.blue }} />} />
        <MenuItem icon="snow" fg="#0E7490" bg="#DDF3F8" title="تجميد البطاقة" sub="يوقف كل العمليات مؤقتًا" right={<Switch value={!!card.frozen} onValueChange={(v) => setCard({ frozen: v })} trackColor={{ true: '#0E7490' }} />} last />
      </MenuGroup>

      <T w="b" size={18}>عمليات البطاقة</T>
      {spends.length === 0 ? (
        <Card style={{ alignItems: 'center', paddingVertical: 22 }}>
          <Ionicons name="card-outline" size={28} color={C.mut} />
          <T color={C.mut} center>لا توجد عمليات بعد — جرّب «تجربة دفع»</T>
        </Card>
      ) : (
        <Card style={{ gap: 0, paddingVertical: 6 }}>
          {spends.map((o, k) => (
            <Pressable key={o.id} onPress={() => router.push(`/order/${o.id}`)}>
              {k > 0 && <Divider />}
              <Row style={{ justifyContent: 'space-between', paddingVertical: 8 }}>
                <Row gap={10}>
                  <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name={(SAMPLE_SPENDS.find((x) => x[0] === o.merchant) || [])[1] || 'storefront'} size={18} color={C.blue} />
                  </View>
                  <View>
                    <T w="s">{o.merchant}</T>
                    <T size={12} color={C.mut}>{dateAr(o.created)} · المتبقي {fmt(remaining(o))}</T>
                  </View>
                </Row>
                <View style={{ alignItems: 'flex-start', gap: 2 }}>
                  <T w="b">{fmt(o.total)}</T>
                  <Tag text="4 دفعات" tone="blue" />
                </View>
              </Row>
            </Pressable>
          ))}
        </Card>
      )}
      <T size={12} color={C.mut} center>بطاقة وعمليات تجريبية. البطاقة الحقيقية تُصدر عبر جهة مرخّصة لإصدار البطاقات.</T>

      <WalletSheet visible={wallet} card={card} name={state.user?.name} onDone={() => setCard({ inWallet: true })} onClose={() => setWallet(false)} />
    </Screen>
  );
}

function Line({ k, v }) {
  return (
    <Row style={{ justifyContent: 'space-between' }}>
      <T color={C.mut}>{k}</T>
      <T w="s">{v}</T>
    </Row>
  );
}

function Quick({ icon, label, color, bg, onPress, disabled }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} style={({ pressed }) => [{ flex: 1, backgroundColor: C.card, borderRadius: 16, paddingVertical: 12, alignItems: 'center', gap: 6, opacity: disabled ? 0.4 : pressed ? 0.85 : 1 }, shadow]}>
      <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: 'transparent', alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={20} color={C.icon} />
      </View>
      <T w="s" size={13} center>{label}</T>
    </Pressable>
  );
}
