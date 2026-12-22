import { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Header, T, Row, Card, Button, Meter } from '../../src/ui';
import { C } from '../../src/theme';
import { useStore } from '../../src/store';
import { fmt } from '../../src/format';
import { outstanding } from '../../src/domain/orders';
import { LIMITS } from '../../src/domain/plans';
import { round2 } from '../../src/domain/money';
import RiskBanner from '../../src/components/RiskBanner';
import { MiniRing } from '../../src/components/Charts';
import { toneColor } from '../../src/theme';
import { limitTone } from '../../src/domain/features';

const FACTORS = [
  ['document-text', 'سجلك الائتماني', 'من الشركة السعودية للمعلومات الائتمانية (سمة)'],
  ['wallet', 'دخلك والتزاماتك', 'حتى لا تتجاوز أقساطك قدرتك على السداد'],
  ['checkmark-done', 'التزامك بالسداد معنا', 'السداد في الموعد يرفع حدك مع الوقت'],
];

export default function Limit() {
  const router = useRouter();
  const { state, limits, risk } = useStore();
  const [asked, setAsked] = useState(false);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/account'));
  const rows = [
    ['4 دفعات بلا زيادة', 'سداد عن العميل', limits.short, outstanding(state.orders, 'short'), LIMITS.short],
    ['مرابحة 6 و12 شهرًا', 'بيع بربح معلوم', limits.long, outstanding(state.orders, 'long'), LIMITS.long],
  ];
  const totalAvail = round2(rows.reduce((s, r) => s + Math.max(0, r[2] - r[3]), 0));

  return (
    <Screen>
      <Header title="الحد الائتماني" onBack={back}>
        <T color={C.onBlue} style={{ marginTop: 8 }}>المتاح لك الآن</T>
        <T w="b" size={34} color={C.white}>{fmt(totalAvail)}</T>
      </Header>

      <RiskBanner risk={risk} />
      {rows.map(([t, sub, max, used, full]) => (
        <Card key={t}>
          <Row style={{ justifyContent: 'space-between' }}>
            <View>
              <T w="s" size={16}>{t}</T>
              <T size={13} color={C.mut}>{sub}</T>
            </View>
            <Row gap={12}>
              <View style={{ alignItems: 'flex-end' }}>
                <T size={11} color={C.mut}>المتاح</T>
                <T w="b" size={18} color={toneColor(limitTone(max - used, max))}>{fmt(Math.max(0, round2(max - used)))}</T>
              </View>
              <MiniRing value={max - used} max={max} size={48} label="المتاح" color={toneColor(limitTone(max - used, max))} />
            </Row>
          </Row>
          <Meter value={max - used} max={max} color={toneColor(limitTone(max - used, max))} />
          <Row style={{ justifyContent: 'space-between' }}>
            <T size={13} color={C.mut}>مستخدم {fmt(used)}</T>
            <T size={13} color={max < full ? C.bad : C.mut}>الحد {fmt(max)}{max < full ? ` (خُفّض من ${fmt(full)})` : ''}</T>
          </Row>
        </Card>
      ))}

      <T w="s" size={17}>كيف يُحدَّد حدّك؟</T>
      <Card style={{ gap: 12 }}>
        {[...FACTORS, ['hand-left', 'المهل والتأخير', 'أكثر من مهلتين في آخر 5 مشتريات، أو قسط متأخر، يخفض الحد إلى النصف ويوقف البطاقة مؤقتًا']].map(([icon, t, d]) => (
          <Row key={t} gap={12} style={{ alignItems: 'flex-start' }}>
            <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: 'transparent', alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name={icon} size={18} color={C.icon} />
            </View>
            <View style={{ flex: 1 }}>
              <T w="s">{t}</T>
              <T size={13} color={C.mut}>{d}</T>
            </View>
          </Row>
        ))}
      </Card>

      {asked ? (
        <Row style={{ backgroundColor: C.okSoft, borderRadius: 14, padding: 12 }}>
          <Ionicons name="checkmark-circle" size={20} color={C.ok} />
          <T w="s" color={C.ok} style={{ flex: 1 }}>استلمنا طلبك. في النسخة الحقيقية يُراجع بعد تقييم جدارتك الائتمانية.</T>
        </Row>
      ) : (
        <Button title="طلب زيادة الحد" onPress={() => setAsked(true)} />
      )}
      <T size={12} color={C.mut} center>الحدود في هذه النسخة ثابتة للتجربة</T>
    </Screen>
  );
}
