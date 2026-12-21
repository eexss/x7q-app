import { useEffect, useState } from 'react';
import { View, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, T, Button, Card, Logo, Row } from '../src/ui';
import { C, F } from '../src/theme';
import { useStore } from '../src/store';

const POINTS = [
  ['shield-checkmark-outline', 'بلا فوائد ولا غرامات تأخير', 'المبلغ الذي توافق عليه اليوم لا يزيد ريالًا واحدًا.'],
  ['document-text-outline', 'عقود ظاهرة لك', 'ترى نوع العقد وخطواته مع كل عملية شراء.'],
  ['hand-left-outline', 'مهلة للمعسر', 'إن تعسّرت تُمهل بلا أي زيادة.'],
];

export default function Onboarding() {
  const router = useRouter();
  const { signIn } = useStore();
  const [step, setStep] = useState('welcome');
  const [name, setName] = useState('');
  const [nid, setNid] = useState('');
  const [err, setErr] = useState('');
  const [code] = useState(() => String(10 + Math.floor(Math.random() * 89)));
  const [waiting, setWaiting] = useState(true);

  useEffect(() => {
    if (step !== 'nafath') return;
    setWaiting(true);
    const t = setTimeout(() => setWaiting(false), 1800);
    return () => clearTimeout(t);
  }, [step]);

  const next = () => {
    if (name.trim().length < 2) return setErr('اكتب اسمك');
    if (!/^[12]\d{9}$/.test(nid)) return setErr('رقم الهوية أو الإقامة 10 أرقام ويبدأ بـ 1 أو 2');
    setErr('');
    setStep('nafath');
  };

  const done = () => {
    signIn({ name: name.trim(), nationalId: nid, since: new Date().toISOString().slice(0, 10) });
    router.replace('/home');
  };

  if (step === 'welcome') {
    return (
      <Screen style={{ paddingTop: 40, gap: 22 }}>
        <Logo size={64} />
        <T w="b" size={28} center style={{ marginTop: 10 }}>قسّط مشترياتك بما يُرضيك</T>
        <View style={{ gap: 12 }}>
          {POINTS.map(([icon, t, d]) => (
            <Card key={t}>
              <Row gap={12} style={{ alignItems: 'flex-start' }}>
                <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: C.blueSoft, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name={icon} size={22} color={C.blue} />
                </View>
                <View style={{ flex: 1 }}>
                  <T w="s" size={16}>{t}</T>
                  <T size={14} color={C.mut}>{d}</T>
                </View>
              </Row>
            </Card>
          ))}
        </View>
        <Button title="ابدأ" onPress={() => setStep('id')} />
        <T size={13} color={C.mut} center>نسخة تجريبية — لا تُستخدم فيها أموال أو بيانات حقيقية</T>
      </Screen>
    );
  }

  if (step === 'id') {
    return (
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Screen style={{ paddingTop: 30, gap: 16 }}>
          <Logo size={44} />
          <T w="b" size={24}>تسجيل الدخول عبر نفاذ</T>
          <T color={C.mut}>نتحقق من هويتك عبر النفاذ الوطني الموحد. في هذه النسخة التجريبية تتم محاكاة الخطوة فقط.</T>
          <Field label="الاسم" value={name} onChangeText={setName} placeholder="مثال: محمد أحمد" />
          <Field label="رقم الهوية أو الإقامة" value={nid} onChangeText={(v) => setNid(v.replace(/\D/g, '').slice(0, 10))} placeholder="1xxxxxxxxx" keyboardType="number-pad" ltr />
          {!!err && <T color={C.bad} size={14}>{err}</T>}
          <Button title="متابعة إلى نفاذ" onPress={next} />
          <Button title="رجوع" kind="ghost" onPress={() => setStep('welcome')} />
        </Screen>
      </KeyboardAvoidingView>
    );
  }

  return (
    <Screen style={{ paddingTop: 50, gap: 18 }}>
      <T w="b" size={24} center>افتح تطبيق نفاذ</T>
      <T color={C.mut} center>اختر الرقم الظاهر أدناه في تطبيق نفاذ لتأكيد دخولك</T>
      <View style={{ alignSelf: 'center', width: 140, height: 140, borderRadius: 70, backgroundColor: C.white, borderWidth: 3, borderColor: C.blue, alignItems: 'center', justifyContent: 'center', marginVertical: 10 }}>
        <T w="b" size={56} color={C.blue} center>{code}</T>
      </View>
      <T size={14} color={C.mut} center>{waiting ? 'بانتظار موافقتك في نفاذ…' : 'محاكاة: اضغط الزر كأنك وافقت في نفاذ'}</T>
      <Button title="تمت الموافقة في نفاذ" onPress={done} disabled={waiting} />
      <Button title="إلغاء" kind="ghost" onPress={() => setStep('id')} />
    </Screen>
  );
}

function Field({ label, ltr, ...props }) {
  return (
    <View style={{ gap: 6 }}>
      <T w="m" size={14} color={C.mut}>{label}</T>
      <TextInput
        {...props}
        placeholderTextColor="#9A9FAD"
        style={{ minHeight: 52, borderRadius: 14, borderWidth: 1, borderColor: C.line, backgroundColor: C.white, paddingHorizontal: 14, fontSize: 17, fontFamily: F.r, color: C.ink, textAlign: ltr ? 'left' : 'right', writingDirection: ltr ? 'ltr' : 'rtl' }}
      />
    </View>
  );
}
