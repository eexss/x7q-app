import { useState } from 'react';
import { View, Linking, Switch, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle } from 'react-native-svg';
import { Screen, Header, T, Row, Card, Button, Logo } from '../../src/ui';
import { MenuGroup, MenuItem } from '../../src/components/Menu';
import { C, shadow } from '../../src/theme';
import { useStore } from '../../src/store';
import { fmt, dateAr } from '../../src/format';
import { outstanding, noteStatus } from '../../src/domain/orders';
import { LIMITS } from '../../src/domain/plans';
import { round2 } from '../../src/domain/money';

const METHOD = {
  mada: { name: 'مدى', icon: 'card', fg: '#15784A', bg: '#E1F3E8' },
  visa: { name: 'فيزا', icon: 'card', fg: '#1A3FA8', bg: '#E4EBFC' },
  mastercard: { name: 'ماستركارد', icon: 'card', fg: '#B35A00', bg: '#FFF0DA' },
  applepay: { name: 'Apple Pay', icon: 'logo-apple', fg: '#111111', bg: '#ECECEC' },
};

// What a complete profile needs; each missing item is one step towards a higher limit.
function completion(u, methods) {
  const items = [
    ['رقم الجوال', !!u?.phone],
    ['البريد الإلكتروني', !!u?.email],
    ['المدينة', !!u?.city],
    ['العنوان الوطني', !!u?.address],
    ['بيانات الدخل', !!u?.income],
    ['طريقة دفع', methods.length > 0],
  ];
  const done = items.filter((x) => x[1]).length;
  return { pct: Math.round(((done + 2) / (items.length + 2)) * 100), missing: items.filter((x) => !x[1]).map((x) => x[0]) };
}

export default function Account() {
  const router = useRouter();
  const { state, today, limits, risk, advance, reset, lock, setAutopay, setNotify } = useStore();
  const [confirmOut, setConfirmOut] = useState(false);
  const u = state.user;
  const available = round2(Math.max(0, limits.short - outstanding(state.orders, 'short')) + Math.max(0, limits.long - outstanding(state.orders, 'long')));
  const activeNotes = state.orders.filter((o) => o.note && noteStatus(o) === 'active');
  const notesTotal = round2(activeNotes.reduce((s, o) => s + o.note.amount, 0));
  const { pct, missing } = completion(u, state.methods);

  return (
    <Screen>
      <Header style={{ paddingBottom: 20, alignItems: 'center', gap: 4 }}>
        <Row style={{ justifyContent: 'space-between', alignSelf: 'stretch' }}>
          <Pressable onPress={() => router.push('/account/sharia')} hitSlop={10}><Ionicons name="ribbon-outline" size={24} color={C.white} /></Pressable>
          <Pressable onPress={() => Linking.openURL('https://payleeway.com')} hitSlop={10}><Ionicons name="chatbubbles-outline" size={24} color={C.white} /></Pressable>
        </Row>
        <View style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' }}>
          <T w="b" size={34} color={C.blue} center>{u?.name?.[0] || ''}</T>
        </View>
        <T w="b" size={22} color={C.white} center>{u?.name}</T>
        <Row gap={6}>
          <Ionicons name="shield-checkmark" size={14} color={C.white} />
          <T size={13} color={C.onBlue}>موثّق عبر نفاذ (محاكاة)</T>
        </Row>
        <Row gap={8} style={{ marginTop: 12, alignSelf: 'stretch' }}>
          <Stat label="المتاح لك" value={fmt(available)} />
          <Stat label="سندات سارية" value={String(activeNotes.length)} />
        </Row>
      </Header>

      {pct < 100 && (
        <Pressable onPress={() => router.push('/account/profile')} style={({ pressed }) => [{ backgroundColor: C.white, borderRadius: 18, padding: 16, opacity: pressed ? 0.9 : 1 }, shadow]}>
          <Row gap={14}>
            <Ring pct={pct} />
            <View style={{ flex: 1 }}>
              <T w="b" size={17}>كمّل ملفك الشخصي</T>
              <T size={13} color={C.mut}>باقي: {missing.join('، ')}. الملف الكامل يساعد على رفع حدّك.</T>
            </View>
            <Ionicons name="chevron-back" size={20} color={C.mut} />
          </Row>
        </Pressable>
      )}

      <View style={[{ backgroundColor: C.white, borderRadius: 18, paddingVertical: 14, gap: 10 }, shadow]}>
        <Pressable onPress={() => router.push('/account/payments')}>
          <Row style={{ paddingHorizontal: 16, justifyContent: 'space-between' }}>
            <Row gap={4}><T w="b" size={17}>طرق الدفع</T><Ionicons name="chevron-back" size={16} color={C.ink} /></Row>
            <Row gap={6}>
              <Ionicons name="repeat" size={15} color={state.autopay ? '#7A3FC2' : C.mut} />
              <T size={13} color={state.autopay ? '#7A3FC2' : C.mut}>{state.autopay ? 'الدفع التلقائي مفعّل' : 'الدفع التلقائي متوقف'}</T>
            </Row>
          </Row>
        </Pressable>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingHorizontal: 16, flexDirection: 'row-reverse' }}>
          {state.methods.map((m) => {
            const t = METHOD[m.type];
            const def = m.id === state.defaultMethod;
            return (
              <Pressable key={m.id} onPress={() => router.push('/account/payments')} style={{ width: 132, height: 118, borderRadius: 16, backgroundColor: '#F4F2EC', padding: 12, justifyContent: 'space-between' }}>
                <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-end' }}>
                  <Ionicons name={t.icon} size={22} color={t.fg} />
                </View>
                <View>
                  {def && state.autopay && <T size={12} color={C.mut}>تلقائية</T>}
                  <T w="s" size={14} style={{ writingDirection: 'ltr', textAlign: 'right' }}>{m.last4 ? '•••• ' + m.last4 : t.name}</T>
                </View>
              </Pressable>
            );
          })}
          <Pressable onPress={() => router.push('/account/payments')} style={{ width: 132, height: 118, borderRadius: 16, backgroundColor: C.blueSoft, alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <Ionicons name="add-circle" size={30} color={C.blue} />
            <T w="s" size={13} color={C.blue} center>إضافة</T>
          </Pressable>
        </ScrollView>
      </View>

      <MenuGroup title="الحساب">
        <MenuItem icon="person" title="المعلومات الشخصية" sub="الاسم والجوال والبريد والعنوان والدخل" onPress={() => router.push('/account/profile')} />
        <MenuItem icon="speedometer" fg={C.ok} bg={C.okSoft} title="الحد الائتماني" sub="حدودك والمتاح منها وطلب الزيادة" value={fmt(available)} valueColor={C.ok} onPress={() => router.push('/account/limit')} />
        <MenuItem icon="document-lock" fg={C.warn} bg={C.warnSoft} title="السندات لأمر" sub={activeNotes.length ? `${activeNotes.length} سند ساري بإجمالي ${fmt(notesTotal)}` : 'لا توجد سندات سارية'} onPress={() => router.push('/account/notes')} />
        <MenuItem icon="qr-code" title="مسح ودفع" sub="امسح رمز الدفع في المتجر" onPress={() => router.push('/scan')} last />
      </MenuGroup>

      <MenuGroup title="الدفع">
        <MenuItem icon="wallet" fg={C.white} bg={C.blue} title="بطاقة Pay leeway" sub={state.card?.issued ? `•••• ${state.card.last4}${state.card.frozen ? ' · مجمّدة' : state.card.inWallet ? ' · في Apple Wallet' : ''}` : 'أصدر بطاقتك وأضفها لـ Apple Wallet'} onPress={() => router.push('/card')} />
        <MenuItem icon="card" title="طرق الدفع" sub="البطاقات وApple Pay والطريقة الافتراضية" onPress={() => router.push('/account/payments')} />
        <MenuItem icon="repeat" fg="#7A3FC2" bg="#F1E7FD" title="الدفع التلقائي" sub={state.autopay ? 'يُخصم القسط تلقائيًا في موعده' : 'متوقف — تدفع كل قسط بنفسك'}
          right={<Switch value={!!state.autopay} onValueChange={setAutopay} trackColor={{ true: C.blue }} />} />
        <MenuItem icon="receipt" title="سجل المدفوعات" sub="كل ما دفعته وتواريخه" onPress={() => router.push('/account/history')} last />
      </MenuGroup>

      <MenuGroup title="الثقة والإعدادات">
        <MenuItem icon="ribbon" fg={C.ok} bg={C.okSoft} title="الهيئة الشرعية والضوابط" sub="القرارات والضوابط الشرعية" onPress={() => router.push('/account/sharia')} />
        <MenuItem icon="document-text" title="الشروط والأحكام" sub="اتفاقية الاستخدام وسياسة الخصوصية" onPress={() => router.push('/account/sharia?tab=terms')} />
        <MenuItem icon="notifications" fg={C.warn} bg={C.warnSoft} title="تذكير قبل موعد القسط" sub="قبل الموعد بثلاثة أيام"
          right={<Switch value={!!state.notify} onValueChange={setNotify} trackColor={{ true: C.blue }} />} />
        <MenuItem icon="lock-closed" title="قفل التطبيق الآن" onPress={() => { lock(); router.replace('/lock'); }} />
        <MenuItem icon="chatbubbles" title="مركز المساعدة" sub="payleeway.com" onPress={() => Linking.openURL('https://payleeway.com')} last />
      </MenuGroup>

      <Card style={{ backgroundColor: C.blueSoft, shadowOpacity: 0 }}>
        <Row gap={8}>
          <Ionicons name="flask" size={18} color={C.blue} />
          <T w="s" color={C.blue}>أدوات التجربة</T>
        </Row>
        <T size={13} color={C.mut}>تاريخ التطبيق الآن: {dateAr(today)}{state.offsetDays ? ` (محاكاة +${state.offsetDays} يومًا)` : ''}</T>
        <Row>
          <Button title="مرور شهر" onPress={() => advance(31)} style={{ flex: 1, minHeight: 44 }} />
          <Button title="العودة لليوم" kind="light" onPress={() => advance(0)} style={{ flex: 1, minHeight: 44 }} />
        </Row>
      </Card>

      {confirmOut ? (
        <Card>
          <T w="s" center>تسجيل الخروج يحذف بيانات التجربة من هذا الجوال</T>
          <Row>
            <Button title="تسجيل الخروج" kind="danger" onPress={() => { reset(); router.replace('/onboarding'); }} style={{ flex: 1 }} />
            <Button title="تراجع" kind="secondary" onPress={() => setConfirmOut(false)} style={{ flex: 1 }} />
          </Row>
        </Card>
      ) : (
        <Button title="تسجيل الخروج" kind="light" onPress={() => setConfirmOut(true)} style={{ alignSelf: 'center', minWidth: 180 }} />
      )}

      <View style={{ gap: 4, marginTop: 4 }}>
        <Logo size={28} />
        <T size={12} color={C.mut} center>الإصدار التجريبي 0.3 — لا أموال حقيقية</T>
      </View>
    </Screen>
  );
}

function Ring({ pct, size = 64 }) {
  const r = (size - 8) / 2;
  const c = 2 * Math.PI * r;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={C.blueSoft} strokeWidth={7} fill="none" />
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={C.blue} strokeWidth={7} fill="none" strokeLinecap="round" strokeDasharray={`${(c * pct) / 100} ${c}`} />
      </Svg>
      <T w="b" size={15} center>{pct}%</T>
    </View>
  );
}

function Stat({ label, value }) {
  return (
    <View style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: 14, padding: 10 }}>
      <T size={12} color={C.onBlue}>{label}</T>
      <T w="b" size={16} color={C.white}>{value}</T>
    </View>
  );
}
