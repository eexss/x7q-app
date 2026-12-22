import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Header, T, Row, Card, Meter } from '../../src/ui';
import { C, tint, soft } from '../../src/theme';
import { useStore } from '../../src/store';
import { fmt } from '../../src/format';
import { LEVELS, LEVEL_PERKS } from '../../src/domain/features';
import { NextRank } from '../../src/components/Rank';
import { LIMITS } from '../../src/domain/plans';
import RiskBanner from '../../src/components/RiskBanner';


export default function Trust() {
  const router = useRouter();
  const { trust, risk } = useStore();
  const back = () => (router.canGoBack() ? router.back() : router.replace('/account'));
  const idx = LEVELS.findIndex((l) => l.id === trust.id);

  return (
    <Screen>
      <Header title="سلّم الثقة" sub="كل قسط تدفعه في موعده يرفعك درجة" onBack={back}>
        <Row gap={12} style={{ marginTop: 12 }}>
          <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: 'transparent', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name={trust.id === 'diamond' ? 'diamond' : 'medal'} size={34} color={C.icon} />
          </View>
          <View style={{ flex: 1 }}>
            <T w="b" size={24} color={C.white}>{trust.name}</T>
            <T color={C.onBlue}>{trust.onTime} قسط في موعده</T>
          </View>
        </Row>
        {trust.next && (
          <View style={{ gap: 6, marginTop: 10 }}>
            <Meter value={trust.onTime - trust.min} max={trust.next.min - trust.min} color={C.white} track="rgba(255,255,255,0.25)" />
            <T size={13} color={C.onBlue}>باقي {trust.toNext} قسط في موعده للوصول إلى {trust.next.name}</T>
          </View>
        )}
      </Header>

      <NextRank trust={trust} />
      <RiskBanner risk={risk} compact />
      {risk.restricted && <T size={13} color={C.mut}>أثناء التقييد لا تُطبّق زيادة الحد من سلّم الثقة.</T>}

      {LEVELS.map((l, i) => {
        const reached = i <= idx;
        return (
          <Card key={l.id} style={i === idx ? { borderWidth: 2, borderColor: C.icon } : undefined}>
            <Row style={{ justifyContent: 'space-between' }}>
              <Row gap={10}>
                <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: 'transparent', alignItems: 'center', justifyContent: 'center', opacity: reached ? 1 : 0.5 }}>
                  <Ionicons name={reached ? 'medal' : 'lock-closed'} size={22} color={C.icon} />
                </View>
                <View>
                  <T w="b" size={17} color={reached ? C.ink : C.mut}>{l.name}</T>
                  <T size={13} color={C.mut}>{l.min === 0 ? 'البداية' : `من ${l.min} قسطًا في موعده`}</T>
                </View>
              </Row>
              <T w="s" color={C.blue}>{fmt(LIMITS.short * l.factor)}</T>
            </Row>
            {LEVEL_PERKS[l.id].map((p) => (
              <Row key={p} gap={6}><Ionicons name="checkmark" size={15} color={reached ? C.ok : C.mut} /><T size={14} color={reached ? C.ink : C.mut}>{p}</T></Row>
            ))}
          </Card>
        );
      })}
      <T size={12} color={C.mut} center>المبلغ بجانب كل مستوى هو حد «4 دفعات». الدفع المبكر قبل الموعد بثلاثة أيام أو أكثر يُحسب مرتين ويسرّع ترقيتك.</T>
    </Screen>
  );
}
