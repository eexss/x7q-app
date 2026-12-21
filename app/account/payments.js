import { useState } from 'react';
import { View, Pressable, Switch } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Header, T, Row, Card, Button } from '../../src/ui';
import { C, shadow, tint, soft } from '../../src/theme';
import { useStore } from '../../src/store';
import { ROWDIR } from '../../src/i18n';

const TYPES = {
  mada: { name: 'مدى', icon: 'card', fg: '#15784A', bg: '#E1F3E8' },
  visa: { name: 'فيزا', icon: 'card', fg: '#1A3FA8', bg: '#E0F2FD' },
  mastercard: { name: 'ماستركارد', icon: 'card', fg: '#B35A00', bg: '#FFF0DA' },
  applepay: { name: 'Apple Pay', icon: 'logo-apple', fg: '#111111', bg: '#ECECEC' },
};

export default function Payments() {
  const router = useRouter();
  const { state, addMethod, removeMethod, setDefaultMethod, setAutopay } = useStore();
  const [adding, setAdding] = useState(false);
  const [confirmDel, setConfirmDel] = useState(null);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/account'));

  // Demo only: a simulated card with made-up last digits. A real card is added through a licensed payment gateway.
  const add = (type) => {
    const last4 = type === 'applepay' ? '' : String(1000 + Math.floor(Math.random() * 9000));
    addMethod({ type, last4, label: TYPES[type].name });
    setAdding(false);
  };

  return (
    <Screen>
      <Header title="طرق الدفع" sub="تُخصم منها الأقساط، والافتراضية تُستخدم في الدفع التلقائي" onBack={back} />

      <Card>
        <Row gap={12}>
          <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: '#F1E7FD', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="repeat" size={20} color="#7A3FC2" />
          </View>
          <View style={{ flex: 1 }}>
            <T w="s" size={16}>الدفع التلقائي</T>
            <T size={13} color={C.mut}>{state.autopay ? 'يُخصم كل قسط في موعده من طريقة الدفع الافتراضية' : 'متوقف — ستدفع كل قسط بنفسك'}</T>
          </View>
          <Switch value={!!state.autopay} onValueChange={setAutopay} trackColor={{ true: C.blue }} />
        </Row>
        {state.autopay && (
          <Row gap={8} style={{ backgroundColor: C.okSoft, borderRadius: 12, padding: 10 }}>
            <Ionicons name="shield-checkmark" size={18} color={C.ok} />
            <T size={13} color={C.ok} style={{ flex: 1 }}>يُرسل لك تذكير قبل الخصم بثلاثة أيام، ويمكنك إيقافه في أي وقت.</T>
          </Row>
        )}
      </Card>

      <T w="s" size={17}>بطاقاتك</T>
      {state.methods.length === 0 && (
        <Card style={{ alignItems: 'center', paddingVertical: 22 }}>
          <T color={C.mut} center>لا توجد طرق دفع بعد</T>
        </Card>
      )}
      {state.methods.map((m) => {
        const t = TYPES[m.type];
        const def = m.id === state.defaultMethod;
        return (
          <View key={m.id} style={[{ backgroundColor: C.card, borderRadius: 18, padding: 14, gap: 10 }, shadow]}>
            <Row gap={12}>
              <View style={{ width: 52, height: 36, borderRadius: 8, backgroundColor: tint(t.bg, t.fg), alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={t.icon} size={20} color={soft(t.fg)} />
              </View>
              <View style={{ flex: 1 }}>
                <T w="s">{t.name}</T>
                <T size={13} color={C.mut} style={{ writingDirection: 'ltr' }}>{m.last4 ? '•••• ' + m.last4 : 'من محفظة جوالك'}</T>
              </View>
              {def ? (
                <View style={{ backgroundColor: C.fill, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 3 }}>
                  <T w="s" size={12} color={C.white}>الافتراضية</T>
                </View>
              ) : (
                <Pressable onPress={() => setDefaultMethod(m.id)} style={{ backgroundColor: C.blueSoft, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 3 }}>
                  <T w="s" size={12} color={C.blue}>اجعلها الافتراضية</T>
                </Pressable>
              )}
            </Row>
            {confirmDel === m.id ? (
              <Row>
                <Button title="حذف" kind="danger" onPress={() => { removeMethod(m.id); setConfirmDel(null); }} style={{ flex: 1, minHeight: 40 }} />
                <Button title="تراجع" kind="secondary" onPress={() => setConfirmDel(null)} style={{ flex: 1, minHeight: 40 }} />
              </Row>
            ) : (
              <Pressable onPress={() => setConfirmDel(m.id)} style={{ alignSelf: 'flex-start' }}>
                <Row gap={4}><Ionicons name="trash-outline" size={15} color={C.bad} /><T size={13} color={C.bad}>إزالة</T></Row>
              </Pressable>
            )}
          </View>
        );
      })}

      {adding ? (
        <Card>
          <T w="s">اختر نوع طريقة الدفع</T>
          <View style={{ flexDirection: ROWDIR(), flexWrap: 'wrap', gap: 8 }}>
            {Object.entries(TYPES).map(([k, t]) => (
              <Pressable key={k} onPress={() => add(k)} style={{ flexBasis: '48%', flexGrow: 1, backgroundColor: tint(t.bg, t.fg), borderRadius: 14, padding: 12 }}>
                <Row gap={8}><Ionicons name={t.icon} size={18} color={soft(t.fg)} /><T w="s" color={soft(t.fg)}>{t.name}</T></Row>
              </Pressable>
            ))}
          </View>
          <T size={12} color={C.mut}>للتجربة تُضاف بطاقة وهمية. في النسخة الحقيقية تُدخل بيانات البطاقة في صفحة بوابة دفع مرخّصة، ولا يحتفظ التطبيق برقمها.</T>
          <Button title="إلغاء" kind="ghost" onPress={() => setAdding(false)} />
        </Card>
      ) : (
        <Button title="إضافة طريقة دفع" icon={<Ionicons name="add-circle" size={20} color={C.white} />} onPress={() => setAdding(true)} />
      )}
    </Screen>
  );
}
