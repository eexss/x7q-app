import { View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Header, T, Row, Card, Button, Meter } from '../../src/ui';
import { C, shadow } from '../../src/theme';
import { useStore } from '../../src/store';
import { fmt, dateAr } from '../../src/format';

const HOW = [
  ['people', 'تجتمع مجموعة', 'من 3 إلى 12 شخصًا يتفقون على مبلغ شهري'],
  ['repeat', 'يدفع الجميع كل شهر', 'يُخصم المبلغ تلقائيًا في يوم الراتب'],
  ['gift', 'يستلم واحد كل شهر', 'كل عضو يستلم المجموع مرة واحدة بدوره'],
];

export default function Jamiyas() {
  const router = useRouter();
  const { state, today, jamiyaSchedule } = useStore();
  const back = () => (router.canGoBack() ? router.back() : router.replace('/home'));
  const list = state.jamiyas || [];

  return (
    <Screen>
      <Header title="الجمعية الرقمية" sub="ادّخر مع أهلك وأصدقائك بلا فوائد، ونحن ننظّم ونضمن" onBack={back} />

      <Card style={{ gap: 12 }}>
        <T w="s" size={16}>كيف تعمل؟</T>
        {HOW.map(([icon, t, d], i) => (
          <Row key={t} gap={12}>
            <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: 'transparent', alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name={icon} size={20} color={C.icon} />
            </View>
            <View style={{ flex: 1 }}>
              <T w="s">{i + 1}. {t}</T>
              <T size={13} color={C.mut}>{d}</T>
            </View>
          </Row>
        ))}
        <Row gap={8} style={{ backgroundColor: C.okSoft, borderRadius: 12, padding: 10, alignItems: 'flex-start' }}>
          <Ionicons name="ribbon" size={18} color={C.ok} />
          <T size={13} color={C.ok} style={{ flex: 1 }}>ما تدفعه يساوي ما تستلمه بالضبط، بلا أي زيادة. رسم الإدارة ثابت مقابل التنظيم والتحصيل، وكل عضو يوقّع سندًا لأمر يضمن التزامه.</T>
        </Row>
      </Card>

      <Button title="أنشئ جمعية جديدة" icon={<Ionicons name="add-circle" size={20} color={C.white} />} onPress={() => router.push('/jamiya/new')} />

      {list.length > 0 && <T w="b" size={18}>جمعياتي</T>}
      {list.map((j) => {
        const sch = jamiyaSchedule(j);
        const done = sch.filter((m) => m.date <= today).length;
        const mine = sch.find((m) => m.receiver === 'أنت');
        const next = sch.find((m) => m.date >= today);
        return (
          <Pressable key={j.id} onPress={() => router.push(`/jamiya/${j.id}`)} style={({ pressed }) => [{ backgroundColor: C.card, borderRadius: 18, padding: 14, gap: 8, opacity: pressed ? 0.85 : 1 }, shadow]}>
            <Row style={{ justifyContent: 'space-between' }}>
              <Row gap={10}>
                <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: C.fill, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name="people" size={20} color={C.white} />
                </View>
                <View>
                  <T w="b" size={16}>{j.name}</T>
                  <T size={13} color={C.mut}>{fmt(j.amount)} شهريًا · {j.members.length} أعضاء</T>
                </View>
              </Row>
              <T w="b" color={C.blue}>{fmt(sch[0].pot)}</T>
            </Row>
            <Meter value={done} max={sch.length} track={C.blueSoft} />
            <Row style={{ justifyContent: 'space-between' }}>
              <T size={13} color={C.mut}>{done} من {sch.length} أشهر</T>
              <T size={13} color={C.ok} w="s">دورك: {dateAr(mine.date)}</T>
            </Row>
            {next && <T size={12} color={C.mut}>المساهمة القادمة: {dateAr(next.date)}</T>}
          </Pressable>
        );
      })}
    </Screen>
  );
}
