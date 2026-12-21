import { useState } from 'react';
import { View, TextInput, KeyboardAvoidingView, Platform, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Header, T, Row, Card, Button } from '../../src/ui';
import { C, F } from '../../src/theme';
import { useStore } from '../../src/store';
import { tr } from '../../src/i18n';

export default function Profile() {
  const router = useRouter();
  const { state, updateUser } = useStore();
  const u = state.user || {};
  const [f, setF] = useState({ name: u.name || '', phone: u.phone || '', email: u.email || '', city: u.city || '', address: u.address || '', income: u.income || '', sector: u.sector || '' });
  const [msg, setMsg] = useState(null);
  const set = (k) => (v) => { setF((x) => ({ ...x, [k]: v })); setMsg(null); };
  const back = () => (router.canGoBack() ? router.back() : router.replace('/account'));

  const save = () => {
    if (f.name.trim().length < 2) return setMsg(['bad', 'اكتب اسمك']);
    if (f.phone && !/^05\d{8}$/.test(f.phone)) return setMsg(['bad', 'رقم الجوال 10 أرقام ويبدأ بـ 05']);
    if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) return setMsg(['bad', 'البريد الإلكتروني غير صحيح']);
    updateUser({ name: f.name.trim(), phone: f.phone, email: f.email.trim(), city: f.city.trim(), address: f.address.trim(), income: f.income, sector: f.sector });
    setMsg(['ok', 'تم حفظ التعديلات']);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.ground }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen>
        <Header title="الملف الشخصي" sub="بياناتك تُستخدم للتواصل والشحن فقط" onBack={back} />

        <Card style={{ backgroundColor: C.blueSoft, shadowOpacity: 0 }}>
          <Row gap={10}>
            <Ionicons name="finger-print" size={22} color={C.icon} />
            <View style={{ flex: 1 }}>
              <T w="s" color={C.blue}>رقم الهوية: •••••• {(u.nationalId || '').slice(-4)}</T>
              <T size={13} color={C.mut}>مأخوذ من نفاذ ولا يمكن تعديله</T>
            </View>
          </Row>
        </Card>

        <Field label="الاسم" value={f.name} onChangeText={set('name')} />
        <Field label="رقم الجوال" value={f.phone} onChangeText={(v) => set('phone')(v.replace(/\D/g, '').slice(0, 10))} placeholder="05xxxxxxxx" keyboardType="number-pad" ltr />
        <Field label="البريد الإلكتروني" value={f.email} onChangeText={set('email')} placeholder="name@example.com" keyboardType="email-address" autoCapitalize="none" ltr />
        <Field label="المدينة" value={f.city} onChangeText={set('city')} placeholder={tr("مثال: الرياض")} />
        <Field label="العنوان الوطني (للشحن)" value={f.address} onChangeText={set('address')} placeholder={tr("رقم المبنى، الشارع، الحي، الرمز البريدي")} multiline />

        <T w="s" size={16} style={{ marginTop: 6 }}>بيانات الدخل</T>
        <T size={13} color={C.mut}>تساعدنا على تحديد حد يناسب قدرتك على السداد. في النسخة الحقيقية يُتحقق منها إلكترونيًا.</T>
        <Row gap={8} style={{ flexWrap: 'wrap' }}>
          {['حكومي', 'خاص', 'عسكري', 'متقاعد', 'أعمال حرة'].map((x) => (
            <Pressable key={x} onPress={() => set('sector')(x)} style={{ paddingHorizontal: 14, height: 38, borderRadius: 19, justifyContent: 'center', backgroundColor: f.sector === x ? C.fill : C.card }}>
              <T w="s" size={14} color={f.sector === x ? C.white : C.ink}>{x}</T>
            </Pressable>
          ))}
        </Row>
        <Field label={'الدخل الشهري (\u20C1)'} value={f.income} onChangeText={(v) => set('income')(v.replace(/\D/g, '').slice(0, 7))} placeholder={tr("مثال: 9000")} keyboardType="number-pad" ltr />

        {msg && (
          <Row style={{ backgroundColor: msg[0] === 'ok' ? C.okSoft : C.badSoft, borderRadius: 12, padding: 12 }}>
            <Ionicons name={msg[0] === 'ok' ? 'checkmark-circle' : 'alert-circle'} size={20} color={msg[0] === 'ok' ? C.ok : C.bad} />
            <T w="s" color={msg[0] === 'ok' ? C.ok : C.bad}>{msg[1]}</T>
          </Row>
        )}
        <Button title="حفظ التعديلات" onPress={save} />
      </Screen>
    </KeyboardAvoidingView>
  );
}

function Field({ label, ltr, multiline, ...props }) {
  return (
    <View style={{ gap: 6 }}>
      <T w="m" size={14} color={C.mut}>{label}</T>
      <TextInput
        {...props}
        multiline={multiline}
        placeholderTextColor="#9A9FAD"
        style={{ minHeight: multiline ? 84 : 52, borderRadius: 14, backgroundColor: C.card, paddingHorizontal: 14, paddingVertical: multiline ? 12 : 0, fontSize: 16, fontFamily: F.r, color: C.ink, textAlign: ltr ? 'left' : 'right', writingDirection: ltr ? 'ltr' : 'rtl', textAlignVertical: multiline ? 'top' : 'center' }}
      />
    </View>
  );
}
