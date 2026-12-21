import { useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Header, T, Row, Card, Divider, Segments, Tag } from '../../src/ui';
import { C } from '../../src/theme';
import { useLang } from '../../src/i18n';

const PRINCIPLES = [
  ['ban', 'لا فوائد', 'لا يُضاف على المبلغ أي نسبة مقابل التأجيل في خطة الـ 4 دفعات.'],
  ['pricetag', 'ربح معلوم لا يزيد', 'في المرابحة تشتري Pay leeway السلعة ثم تبيعها لك بثمن ثابت يُذكر في العقد، ولا يتغير بعد ذلك.'],
  ['cube', 'التملك والقبض قبل البيع', 'لا تبيعك Pay leeway سلعة قبل أن تملكها وتدخل في ضمانها.'],
  ['document-lock', 'سند لأمر بقيمة الدين فقط', 'يُوثّق الدين بسند لأمر عبر نافذ بمبلغه الحقيقي بلا زيادة، ويُلغى عند السداد.'],
  ['shield-checkmark', 'لا غرامات تأخير', 'لا يُفرض أي مبلغ إضافي إذا تأخرت.'],
  ['alert-circle', 'البديل عند المماطلة', 'إن تأخر القادر على السداد بلا عذر، تحلّ بقية الأقساط بدل أي غرامة.'],
  ['hand-left', 'مهلة شهر للمعسر', 'من تعسّر يُمهل شهرًا بلا أي زيادة، من زر «مهلة» بجانب القسط.'],
];

// The products the board must approve before launch; each shows its status honestly.
const PRODUCTS = [
  ['السداد عن العميل (4 دفعات)', 'card'],
  ['المرابحة (6 و12 شهرًا)', 'swap-horizontal'],
  ['السند لأمر', 'document-lock'],
  ['مهلة المعسر', 'hand-left'],
  ['عمولة التاجر', 'storefront'],
];

const TERMS = [
  ['الأهلية', 'أن تكون مقيمًا في المملكة، عمرك 18 سنة فأكثر، وتتحقق من هويتك عبر نفاذ.'],
  ['الموافقة على الشراء', 'كل عملية تقسيط تخضع لتقييم الأهلية والحد المتاح لك، ويحق لـ Pay leeway رفض العملية.'],
  ['الدفعة الأولى', 'تُدفع عند الشراء، وتُستحق بقية الأقساط شهريًا في المواعيد الظاهرة في جدولك.'],
  ['السند لأمر', 'توافق على توقيع سند لأمر إلكتروني عبر نافذ بقيمة الدين فقط، يُلغى عند السداد الكامل.'],
  ['التأخر والمماطلة', 'لا غرامات تأخير. عند المماطلة بلا عذر تحلّ الأقساط المتبقية، ويحق للشركة المطالبة بالسند نظامًا.'],
  ['الاسترجاع', 'إذا قبل التاجر الاسترجاع تُلغى الأقساط المتبقية ويُعاد إليك ما دفعته.'],
  ['خصوصية البيانات', 'تُستخدم بياناتك وفق نظام حماية البيانات الشخصية، ولا تُشارك إلا مع الجهات اللازمة لتقديم الخدمة.'],
];

export default function Sharia() {
  useLang(); // redraw when the language or light/dark mode changes
  const { tab: initial } = useLocalSearchParams();
  const router = useRouter();
  const [tab, setTab] = useState(initial === 'terms' ? 'terms' : 'board');
  const back = () => (router.canGoBack() ? router.back() : router.replace('/account'));

  return (
    <Screen>
      <Header title={tab === 'terms' ? 'الشروط والأحكام' : 'الهيئة الشرعية'} sub="الالتزام الشرعي والنظامي لـ Pay leeway" onBack={back} />
      <Segments options={[['board', 'الهيئة'], ['rules', 'الضوابط'], ['terms', 'الشروط']]} value={tab} onChange={setTab} />

      {tab === 'board' && (
        <>
          <Row gap={10} style={{ backgroundColor: C.warnSoft, borderRadius: 16, padding: 14, alignItems: 'flex-start' }}>
            <Ionicons name="time" size={22} color={C.warn} />
            <View style={{ flex: 1 }}>
              <T w="s" color={C.warn}>الهيئة قيد التعيين</T>
              <T size={14}>تُعيَّن هيئة شرعية مستقلة قبل الإطلاق، وتُنشر هنا أسماء أعضائها وقراراتها وتقارير التدقيق الشرعي.</T>
            </View>
          </Row>

          <T w="s" size={17}>أعضاء الهيئة</T>
          <Card style={{ gap: 10 }}>
            {[1, 2, 3].map((n) => (
              <Row key={n} gap={12}>
                <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name="person" size={20} color={C.blue2} />
                </View>
                <View style={{ flex: 1 }}>
                  <T w="s" color={C.mut}>{n === 1 ? 'رئيس الهيئة' : 'عضو الهيئة'}</T>
                  <T size={13} color={C.mut}>يُعلن بعد التعيين</T>
                </View>
              </Row>
            ))}
          </Card>

          <T w="s" size={17}>المنتجات المعروضة على الهيئة</T>
          <Card style={{ gap: 0, paddingVertical: 6 }}>
            {PRODUCTS.map(([t, icon], i) => (
              <View key={t}>
                {i > 0 && <Divider />}
                <Row style={{ justifyContent: 'space-between', paddingVertical: 8 }}>
                  <Row gap={10}>
                    <Ionicons name={icon} size={18} color={C.icon} />
                    <T w="s">{t}</T>
                  </Row>
                  <Tag text="بانتظار الاعتماد" tone="warn" />
                </Row>
              </View>
            ))}
          </Card>
        </>
      )}

      {tab === 'rules' && (
        <Card style={{ gap: 10 }}>
          {PRINCIPLES.map(([icon, t, d], i) => (
            <View key={t} style={{ gap: 6 }}>
              {i > 0 && <Divider />}
              <Row gap={12} style={{ alignItems: 'flex-start' }}>
                <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name={icon} size={18} color={C.ok} />
                </View>
                <View style={{ flex: 1 }}>
                  <T w="s">{t}</T>
                  <T size={14} color={C.mut}>{d}</T>
                </View>
              </Row>
            </View>
          ))}
        </Card>
      )}

      {tab === 'terms' && (
        <>
          <Card style={{ gap: 12 }}>
            {TERMS.map(([t, d], i) => (
              <View key={t} style={{ gap: 4 }}>
                {i > 0 && <Divider />}
                <Row gap={8}>
                  <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: C.fill, alignItems: 'center', justifyContent: 'center' }}>
                    <T w="b" size={12} color={C.white} center>{i + 1}</T>
                  </View>
                  <T w="s">{t}</T>
                </Row>
                <T size={14} color={C.mut}>{d}</T>
              </View>
            ))}
          </Card>
          <T size={12} color={C.mut} center>مسودة للتجربة — تُعتمد الصيغة النهائية بعد مراجعة قانونية وشرعية</T>
        </>
      )}
    </Screen>
  );
}
