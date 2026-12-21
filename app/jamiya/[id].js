import { useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Header, T, Row, Card, Button, Tag, Divider } from '../../src/ui';
import { C } from '../../src/theme';
import { useStore } from '../../src/store';
import { fmt, dateAr } from '../../src/format';
import { confirmWithDevice } from '../../src/auth';

export default function Jamiya() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { state, today, payJamiya, jamiyaSchedule } = useStore();
  const [msg, setMsg] = useState('');
  const back = () => (router.canGoBack() ? router.back() : router.replace('/jamiya'));
  const j = (state.jamiyas || []).find((x) => x.id === id);
  if (!j) return <Screen><Header title="الجمعية" onBack={back} /><T center color={C.mut}>لم نجد هذه الجمعية</T></Screen>;

  const sch = jamiyaSchedule(j);
  const myIdx = sch.findIndex((m) => m.receiver === 'أنت');
  const due = sch.find((m) => m.date <= today && !j.paid.includes(m.month));
  const paidTotal = j.paid.length * j.amount;
  const received = sch[myIdx].date <= today;
  const owedAfter = received ? (sch.length - j.paid.length) * j.amount : 0;

  const pay = async (m) => {
    if (!(await confirmWithDevice(`دفع مساهمة ${fmt(j.amount + j.fee)}`))) return;
    payJamiya(j.id, m.month);
    setMsg(`دُفعت مساهمة الشهر ${m.month} (دفع تجريبي)`);
  };

  return (
    <Screen>
      <Header title={j.name} sub={`${j.members.length} أعضاء · ${fmt(j.amount)} شهريًا`} onBack={back}>
        <Row gap={8} style={{ marginTop: 12 }}>
          <Box label="المجموع الشهري" value={fmt(sch[0].pot)} />
          <Box label="دفعت" value={fmt(paidTotal)} />
          <Box label="دورك" value={dateAr(sch[myIdx].date, false)} />
        </Row>
      </Header>

      {!!msg && (
        <Row gap={8} style={{ backgroundColor: C.okSoft, borderRadius: 14, padding: 12 }}>
          <Ionicons name="checkmark-circle" size={20} color={C.ok} /><T w="s" color={C.ok}>{msg}</T>
        </Row>
      )}
      {due ? (
        <Button title={`ادفع مساهمة الشهر ${due.month}: ${fmt(j.amount + j.fee)}`} onPress={() => pay(due)} />
      ) : (
        <Row gap={8} style={{ backgroundColor: C.blueSoft, borderRadius: 14, padding: 12 }}>
          <Ionicons name="time" size={20} color={C.blue} />
          <T color={C.blue} style={{ flex: 1 }}>لا مساهمة مستحقة الآن. جرّب «مرور شهر» من حسابي.</T>
        </Row>
      )}

      <T w="b" size={18}>جدول الجمعية</T>
      <Card style={{ gap: 0 }}>
        {sch.map((m, i) => {
          const past = m.date <= today;
          const me = m.receiver === 'أنت';
          const paid = j.paid.includes(m.month);
          return (
            <View key={m.month}>
              {i > 0 && <Divider />}
              <Row style={{ justifyContent: 'space-between', paddingVertical: 10 }}>
                <Row gap={10}>
                  <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: me ? C.okFill : past ? C.fill : C.blueSoft, alignItems: 'center', justifyContent: 'center' }}>
                    {me ? <Ionicons name="gift" size={18} color={C.white} /> : <T w="b" color={past ? C.white : C.blue} center>{m.receiver[0]}</T>}
                  </View>
                  <View>
                    <T w="s" color={me ? C.ok : C.ink}>{me ? 'دورك أنت' : `دور ${m.receiver}`}</T>
                    <T size={12} color={C.mut}>الشهر {m.month} · {dateAr(m.date)}</T>
                  </View>
                </Row>
                <View style={{ alignItems: 'flex-start', gap: 2 }}>
                  {me && past ? <Tag text={`استلمت ${fmt(m.pot)}`} tone="ok" /> : <T w="s" size={13} color={C.mut}>{fmt(m.pot)}</T>}
                  {past ? <Tag text={paid ? 'مساهمتك مدفوعة' : 'مساهمتك مستحقة'} tone={paid ? 'ok' : 'warn'} /> : <Tag text="قادم" tone="mut" />}
                </View>
              </Row>
            </View>
          );
        })}
      </Card>

      <Card>
        <Row gap={8}><Ionicons name="document-lock" size={18} color={C.warn} /><T w="s">الضمان</T></Row>
        <T size={13} color={C.mut}>{owedAfter > 0 ? `استلمت دورك، وسندك لأمر يغطي مساهماتك المتبقية: ${fmt(owedAfter)}. يُلغى عند إكمالها.` : 'كل عضو يستلم قبل إكمال مساهماته يوقّع سندًا لأمر بقيمتها المتبقية فقط.'}</T>
        <T size={13} color={C.mut}>رسم الإدارة {fmt(j.fee)} شهريًا ثابت، ولا يُضاف أي مبلغ عند التأخر.</T>
      </Card>
      <T size={12} color={C.mut} center>جمعية تجريبية — الأعضاء والمبالغ للتجربة فقط</T>
    </Screen>
  );
}

function Box({ label, value }) {
  return (
    <View style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: 14, padding: 10 }}>
      <T size={12} color={C.onBlue}>{label}</T>
      <T w="b" size={15} color={C.white}>{value}</T>
    </View>
  );
}
