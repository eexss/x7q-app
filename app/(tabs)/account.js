import { useState } from 'react';
import { View, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, T, Row, Card, Button, Divider, Logo } from '../../src/ui';
import { C } from '../../src/theme';
import { useStore } from '../../src/store';
import { dateAr } from '../../src/format';

const PRINCIPLES = [
  ['لا فوائد', 'لا يُضاف على المبلغ أي نسبة مقابل التأجيل في خطة الـ 4 دفعات.'],
  ['ربح معلوم لا يزيد', 'في المرابحة تشتري Pay leeway السلعة ثم تبيعها لك بثمن ثابت يُذكر في العقد، ولا يتغير بعد ذلك.'],
  ['التملك والقبض قبل البيع', 'لا تبيعك Pay leeway سلعة قبل أن تملكها وتدخل في ضمانها.'],
  ['لا غرامات تأخير', 'لا يُفرض أي مبلغ إضافي إذا تأخرت.'],
  ['البديل عند المماطلة', 'إن تأخر القادر على السداد بلا عذر، تحلّ بقية الأقساط بدل أي غرامة.'],
  ['مهلة للمعسر', 'من تعسّر يُمهل بلا أي زيادة.'],
];

export default function Account() {
  const router = useRouter();
  const { state, today, advance, reset, lock } = useStore();
  const [confirmReset, setConfirmReset] = useState(false);
  const u = state.user;

  return (
    <Screen>
      <T w="b" size={26}>حسابي</T>
      <Card>
        <Row gap={12}>
          <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: C.blue, alignItems: 'center', justifyContent: 'center' }}>
            <T w="b" size={22} color={C.white} center>{u?.name?.[0] || ''}</T>
          </View>
          <View style={{ flex: 1 }}>
            <T w="s" size={18}>{u?.name}</T>
            <T size={14} color={C.mut} style={{ writingDirection: 'ltr' }}>{u ? '•••••• ' + u.nationalId.slice(-4) : ''}</T>
          </View>
          <Ionicons name="shield-checkmark" size={22} color={C.ok} />
        </Row>
        <T size={13} color={C.mut}>تم التحقق عبر نفاذ (محاكاة)</T>
      </Card>

      <T w="s" size={18} style={{ marginTop: 6 }}>الضوابط الشرعية</T>
      <Card style={{ gap: 12 }}>
        {PRINCIPLES.map(([t, d], i) => (
          <View key={t} style={{ gap: 2 }}>
            {i > 0 && <Divider />}
            <Row><Ionicons name="checkmark-circle" size={18} color={C.blue} /><T w="s">{t}</T></Row>
            <T size={14} color={C.mut}>{d}</T>
          </View>
        ))}
      </Card>
      <Card style={{ backgroundColor: C.warnSoft, borderColor: '#EED6A8' }}>
        <T w="s" color={C.warn}>قرارات الهيئة الشرعية</T>
        <T size={14}>تُنشر هنا قرارات الهيئة الشرعية لـ Pay leeway بعد تعيينها واعتماد العقود. هذه النسخة تجريبية ولم تُعتمد بعد.</T>
      </Card>

      <T w="s" size={18} style={{ marginTop: 6 }}>أدوات التجربة</T>
      <Card>
        <T size={14} color={C.mut}>تاريخ التطبيق الآن: {dateAr(today)}{state.offsetDays ? ` (محاكاة +${state.offsetDays} يومًا)` : ''}</T>
        <Row>
          <Button title="مرور شهر" kind="secondary" onPress={() => advance(31)} style={{ flex: 1, minHeight: 46 }} />
          <Button title="العودة لليوم" kind="secondary" onPress={() => advance(0)} style={{ flex: 1, minHeight: 46 }} />
        </Row>
        <Button title="قفل التطبيق" kind="secondary" onPress={() => { lock(); router.replace('/lock'); }} />
        {confirmReset ? (
          <Row>
            <Button title="نعم، احذف كل شيء" kind="danger" onPress={() => { reset(); router.replace('/onboarding'); }} style={{ flex: 1 }} />
            <Button title="تراجع" kind="secondary" onPress={() => setConfirmReset(false)} style={{ flex: 1 }} />
          </Row>
        ) : (
          <Button title="مسح بيانات التجربة" kind="ghost" onPress={() => setConfirmReset(true)} />
        )}
      </Card>

      <View style={{ marginTop: 10, gap: 4 }}>
        <Logo size={30} />
        <T size={13} color={C.blue} center onPress={() => Linking.openURL('https://payleeway.com')}>payleeway.com</T>
        <T size={12} color={C.mut} center>نسخة تجريبية 0.1 — لا أموال حقيقية</T>
      </View>
    </Screen>
  );
}
