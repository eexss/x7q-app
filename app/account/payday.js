import { useState } from 'react';
import { View, Pressable, Switch } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Header, T, Row, Card, Button } from '../../src/ui';
import { C } from '../../src/theme';
import { useStore } from '../../src/store';
import { dateAr } from '../../src/format';
import { onPayDay } from '../../src/domain/features';
import { addMonths } from '../../src/domain/dates';
import { isDone } from '../../src/domain/orders';
import { ROWDIR } from '../../src/i18n';

export default function PayDay() {
  const router = useRouter();
  const { state, today, setPayDay } = useStore();
  const [day, setDay] = useState(state.user?.payDay || 27);
  const [align, setAlign] = useState(true);
  const [saved, setSaved] = useState(false);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/account'));
  const active = state.orders.filter((o) => !isDone(o)).length;
  const preview = [1, 2, 3].map((k) => onPayDay(addMonths(today, k), day));

  return (
    <Screen>
      <Header title="قسطك يوم راتبك" sub="اختر اليوم الذي ينزل فيه راتبك، فتُستحق أقساطك فيه" onBack={back} />

      <Card>
        <T w="s">يوم الاستحقاق من كل شهر</T>
        <View style={{ flexDirection: ROWDIR(), flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
          {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => {
            const on = d === day;
            return (
              <Pressable key={d} onPress={() => { setDay(d); setSaved(false); }} style={{ width: '12.5%', flexGrow: 1, aspectRatio: 1, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? C.fill : d === 27 ? C.blueSoft : C.chip }}>
                <T w={on ? 'b' : 's'} size={15} color={on ? C.white : C.ink} center>{d}</T>
              </Pressable>
            );
          })}
        </View>
        <T size={12} color={C.mut}>يوم 27 هو الأكثر اختيارًا لأنه يوافق نزول رواتب كثير من الموظفين.</T>
      </Card>

      <Card>
        <T w="s">أقساطك القادمة ستكون في</T>
        {preview.map((d) => (
          <Row key={d} gap={8}><Ionicons name="calendar" size={16} color={C.icon} /><T>{dateAr(d)}</T></Row>
        ))}
      </Card>

      {active > 0 && (
        <Card>
          <Row style={{ justifyContent: 'space-between' }}>
            <View style={{ flex: 1 }}>
              <T w="s">طبّقه على مشترياتي الحالية</T>
              <T size={13} color={C.mut}>ينقل كل قسط غير مدفوع إلى يوم راتبك التالي، ولا يغيّر أي مبلغ، ولا يقدّم أي موعد.</T>
            </View>
            <Switch value={align} onValueChange={setAlign} trackColor={{ true: C.blue }} />
          </Row>
        </Card>
      )}

      {saved ? (
        <Row gap={8} style={{ backgroundColor: C.okSoft, borderRadius: 14, padding: 12 }}>
          <Ionicons name="checkmark-circle" size={20} color={C.ok} />
          <T w="s" color={C.ok}>تم. أقساطك تُستحق يوم {day} من كل شهر.</T>
        </Row>
      ) : (
        <Button title={`اجعل يوم ${day} موعد أقساطي`} onPress={() => { setPayDay(day, align && active > 0); setSaved(true); }} />
      )}
      {!!state.user?.payDay && (
        <Button title="إلغاء يوم الراتب" kind="ghost" onPress={() => { setPayDay(null, false); setSaved(false); }} />
      )}
    </Screen>
  );
}
