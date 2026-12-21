import { View, Pressable, Switch } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Header, T, Row, Card } from '../../src/ui';
import { C, tint, soft } from '../../src/theme';
import { useStore } from '../../src/store';
import { fmt } from '../../src/format';
import { roundUp } from '../../src/domain/features';

const CAUSES = [
  { id: 'water', name: 'سقيا الماء', icon: 'water', fg: '#0E7490', bg: '#DDF3F8' },
  { id: 'orphans', name: 'كفالة الأيتام', icon: 'heart', fg: '#B4235A', bg: '#FCE6EE' },
  { id: 'food', name: 'إطعام المحتاجين', icon: 'restaurant', fg: '#B35A00', bg: '#FFF0DA' },
  { id: 'debtors', name: 'فرّج كربة: سداد عن المعسرين', icon: 'hand-left', fg: '#15784A', bg: '#E1F3E8' },
];

export default function Charity() {
  const router = useRouter();
  const { state, setCharity } = useStore();
  const c = state.charity || {};
  const back = () => (router.canGoBack() ? router.back() : router.replace('/account'));
  const example = 136.03;

  return (
    <Screen>
      <Header title="صدقة مع كل قسط" sub="قرّب قسطك، ويذهب الفرق صدقة" onBack={back}>
        <Row gap={8} style={{ marginTop: 12 }}>
          <View style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: 14, padding: 10 }}>
            <T size={12} color={C.onBlue}>تصدّقت حتى الآن</T>
            <T w="b" size={20} color={C.white}>{fmt(c.total || 0)}</T>
          </View>
          <View style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: 14, padding: 10 }}>
            <T size={12} color={C.onBlue}>عدد الصدقات</T>
            <T w="b" size={20} color={C.white}>{c.count || 0}</T>
          </View>
        </Row>
      </Header>

      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <T w="s" size={16}>تفعيل الصدقة بالتقريب</T>
            <T size={13} color={C.mut}>عند سداد كل قسط يُضاف الفرق حتى أقرب رقم تختاره.</T>
          </View>
          <Switch value={!!c.on} onValueChange={(v) => setCharity({ on: v })} trackColor={{ true: C.ok }} />
        </Row>
      </Card>

      <T w="s" size={17}>قرّب إلى أقرب</T>
      <Row gap={8}>
        {[1, 5, 10].map((st) => {
          const on = c.step === st;
          return (
            <Pressable key={st} onPress={() => setCharity({ step: st })} style={{ flex: 1, backgroundColor: on ? C.okFill : C.card, borderRadius: 14, padding: 12, alignItems: 'center', gap: 2 }}>
              <T w="b" size={17} color={on ? C.white : C.ink} center>{st} {st === 1 ? 'ريال' : 'ريالات'}</T>
              <T size={12} color={on ? '#DFF3E8' : C.mut} center>{fmt(example)} ← صدقة {fmt(roundUp(example, st))}</T>
            </Pressable>
          );
        })}
      </Row>

      <T w="s" size={17}>لمن تذهب صدقتك؟</T>
      <View style={{ gap: 8 }}>
        {CAUSES.map((x) => {
          const on = c.cause === x.id;
          return (
            <Pressable key={x.id} onPress={() => setCharity({ cause: x.id })} style={{ backgroundColor: on ? x.fg : C.card, borderRadius: 16, padding: 12 }}>
              <Row gap={12}>
                <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: on ? 'rgba(255,255,255,0.2)' : tint(x.bg, x.fg), alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name={x.icon} size={20} color={on ? C.white : soft(x.fg)} />
                </View>
                <T w="s" color={on ? C.white : C.ink} style={{ flex: 1 }}>{x.name}</T>
                {on && <Ionicons name="checkmark-circle" size={22} color={C.white} />}
              </Row>
            </Pressable>
          );
        })}
      </View>
      <T size={12} color={C.mut} center>تجريبي: في النسخة الحقيقية تُحوَّل الصدقات إلى جهات خيرية مرخّصة، ويصلك إيصال بها.</T>
    </Screen>
  );
}
