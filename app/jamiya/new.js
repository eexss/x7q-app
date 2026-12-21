import { useState } from 'react';
import { View, Pressable, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Header, T, Row, Card, Button, Divider } from '../../src/ui';
import { C, F } from '../../src/theme';
import { useStore } from '../../src/store';
import { fmt, dateAr } from '../../src/format';
import { onPayDay, affordability } from '../../src/domain/features';
import { addMonths } from '../../src/domain/dates';
import { confirmWithDevice } from '../../src/auth';
import { ROWDIR, TALIGN, WDIR, tr } from '../../src/i18n';

export const JAMIYA_FEE = 5; // fixed monthly management fee per member (sample)

export default function NewJamiya() {
  const router = useRouter();
  const { state, today, createJamiya } = useStore();
  const [name, setName] = useState('جمعية العائلة');
  const [amount, setAmount] = useState(1000);
  const [others, setOthers] = useState(['أحمد', 'سارة', 'خالد', 'نورة']);
  const [newName, setNewName] = useState('');
  const [turn, setTurn] = useState(1);
  const [err, setErr] = useState('');
  const back = () => (router.canGoBack() ? router.back() : router.replace('/jamiya'));

  const n = others.length + 1;
  const myTurn = Math.min(turn, n);
  const members = [...others.slice(0, myTurn - 1), 'أنت', ...others.slice(myTurn - 1)];
  const payDay = state.user?.payDay || 27;
  const start = onPayDay(addMonths(today, 1).slice(0, 8) + '01', payDay);
  const note = amount * (n - myTurn); // what you still owe after receiving the pot early
  const afford = affordability(state.orders, Number(state.user?.income) || 0, amount + JAMIYA_FEE);

  const add = () => {
    const v = newName.trim();
    if (v.length < 2 || others.length >= 11) return;
    setOthers([...others, v]); setNewName('');
  };

  const create = async () => {
    setErr('');
    if (name.trim().length < 2) return setErr('اكتب اسمًا للجمعية');
    if (n < 3) return setErr('الجمعية تحتاج 3 أعضاء على الأقل');
    if (afford.level === 'block') return setErr('المساهمة الشهرية مع أقساطك تتجاوز 33% من دخلك');
    if (!(await confirmWithDevice('إنشاء الجمعية وتوقيع السند'))) return;
    const id = createJamiya({ name: name.trim(), amount, members, start, fee: JAMIYA_FEE });
    router.replace(`/jamiya/${id}`);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.ground }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen>
        <Header title="جمعية جديدة" onBack={back} />

        <Label t="اسم الجمعية" />
        <Input value={name} onChangeText={setName} />

        <Label t="المبلغ الشهري لكل عضو" />
        <Row gap={8}>
          {[500, 1000, 2000, 3000].map((a) => (
            <Pressable key={a} onPress={() => setAmount(a)} style={{ flex: 1, height: 46, borderRadius: 12, justifyContent: 'center', backgroundColor: amount === a ? C.blue : C.white }}>
              <T w="s" color={amount === a ? C.white : C.ink} center>{a.toLocaleString('en-US')}</T>
            </Pressable>
          ))}
        </Row>

        <Label t={`الأعضاء (${n} مع نفسك)`} />
        <Card style={{ gap: 6 }}>
          {others.map((o, i) => (
            <Row key={o + i} style={{ justifyContent: 'space-between' }}>
              <Row gap={8}><Ionicons name="person-circle" size={22} color={C.blue2} /><T>{o}</T></Row>
              <Pressable onPress={() => setOthers(others.filter((_, k) => k !== i))} hitSlop={8}><Ionicons name="close-circle" size={20} color={C.mut} /></Pressable>
            </Row>
          ))}
          <Divider />
          <Row gap={8}>
            <Input value={newName} onChangeText={setNewName} placeholder={tr("اسم العضو أو رقم جواله")} style={{ flex: 1, minHeight: 44 }} onSubmitEditing={add} />
            <Pressable onPress={add} style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: C.blue, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="add" size={22} color={C.white} /></Pressable>
          </Row>
          <T size={12} color={C.mut}>في النسخة الحقيقية يصل كل عضو دعوة، ويوافق ويوثّق هويته بنفاذ.</T>
        </Card>

        <Label t="دورك في الاستلام" />
        <View style={{ flexDirection: ROWDIR(), flexWrap: 'wrap', gap: 6 }}>
          {Array.from({ length: n }, (_, i) => i + 1).map((t) => (
            <Pressable key={t} onPress={() => setTurn(t)} style={{ width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: myTurn === t ? C.blue : C.white }}>
              <T w="b" color={myTurn === t ? C.white : C.ink} center>{t}</T>
              <T size={10} color={myTurn === t ? C.onBlue : C.mut} center>{dateAr(addMonths(start, t - 1), false).split(' ')[1]}</T>
            </Pressable>
          ))}
        </View>

        <Card>
          <T w="s">الملخص</T>
          <Line k="تدفع كل شهر" v={fmt(amount)} />
          <Line k="رسم الإدارة (ثابت)" v={`${fmt(JAMIYA_FEE)} شهريًا`} />
          <Line k="تستلم في دورك" v={fmt(amount * n)} good />
          <Line k="موعد استلامك" v={dateAr(addMonths(start, myTurn - 1))} />
          <Line k="أول مساهمة" v={dateAr(start)} />
          {note > 0 && (
            <>
              <Divider />
              <Row gap={8} style={{ alignItems: 'flex-start' }}>
                <Ionicons name="document-lock" size={18} color={C.warn} />
                <T size={13} color={C.warn} style={{ flex: 1 }}>لأنك تستلم قبل اكتمال مساهماتك، توقّع سندًا لأمر بـ {fmt(note)} (المساهمات المتبقية بعد دورك)، ويُلغى عند إكمالها.</T>
              </Row>
            </>
          )}
          {afford.level === 'warn' && <T size={13} color={C.warn}>تنبيه: المساهمة مع أقساطك تقارب {Math.round(afford.ratio * 100)}% من دخلك.</T>}
        </Card>

        {!!err && <T color={C.bad} size={14}>{err}</T>}
        <Button title="أنشئ الجمعية" onPress={create} />
      </Screen>
    </KeyboardAvoidingView>
  );
}

const Label = ({ t }) => <T w="s" size={15} color={C.mut}>{t}</T>;

function Input({ style, ...props }) {
  return <TextInput {...props} placeholderTextColor="#9A9FAD" style={[{ minHeight: 50, borderRadius: 12, backgroundColor: C.card, paddingHorizontal: 14, fontSize: 16, fontFamily: F.r, color: C.ink, textAlign: TALIGN(), writingDirection: WDIR() }, style]} />;
}

function Line({ k, v, good }) {
  return (
    <Row style={{ justifyContent: 'space-between' }}>
      <T color={C.mut}>{k}</T>
      <T w="s" color={good ? C.ok : C.ink}>{v}</T>
    </Row>
  );
}
