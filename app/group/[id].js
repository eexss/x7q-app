import { View, Pressable, Share } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Header, T, Row, Card, Button, Meter } from '../../src/ui';
import { C, tint, soft } from '../../src/theme';
import { useStore } from '../../src/store';
import { fmt } from '../../src/format';
import { GROUP_DEALS, storeById, catOf } from '../../src/data/stores';
import { groupPrice } from '../../src/domain/features';
import { encodeOrderQR } from '../../src/domain/qr';

const FRIENDS = ['أحمد', 'سارة', 'خالد', 'نورة', 'فهد', 'ريم'];

export default function Group() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { state, joinGroup, addGroupMember, leaveGroup, markGroupBought } = useStore();
  const back = () => (router.canGoBack() ? router.back() : router.replace('/shop'));
  const deal = GROUP_DEALS.find((d) => d.id === id);
  if (!deal) return <Screen><Header title="شراء جماعي" onBack={back} /><T center color={C.mut}>العرض غير موجود</T></Screen>;

  const st = storeById(deal.store); const p = st.products.find((x) => x.id === deal.product); const c = catOf(st.cat);
  const g = state.groups?.[deal.id];
  const members = g?.members || 0;
  const full = members >= deal.target;
  const price = groupPrice(p.price, deal.off);

  const invite = () => Share.share({ message: `انضم لمجموعتي في Pay leeway واشترِ ${p.name} بخصم ${deal.off}% — رمز المجموعة: ${deal.id.toUpperCase()}` }).catch(() => {});
  const buy = () => {
    markGroupBought(deal.id);
    router.push({ pathname: '/offer', params: { q: encodeOrderQR(st.name, [[p.name + ' (شراء جماعي)', price, 1]]) } });
  };

  return (
    <Screen>
      <Header title="شراء جماعي" sub={`كلما اكتمل العدد، حصل الجميع على خصم ${deal.off}%`} onBack={back} />

      <Card style={{ gap: 10 }}>
        <View style={{ height: 140, borderRadius: 14, backgroundColor: tint(c.bg, c.fg), alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name={p.icon} size={60} color={soft(c.fg)} />
          <View style={{ position: 'absolute', top: 10, right: 10, backgroundColor: C.fill, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 2 }}>
            <T w="b" size={13} color={C.white}>خصم {deal.off}% للمجموعة</T>
          </View>
        </View>
        <T w="b" size={20}>{p.name}</T>
        <T color={C.mut}>{st.name}</T>
        <Row gap={8}>
          <T w="b" size={24} color={C.blue}>{fmt(price)}</T>
          <T color={C.mut} style={{ textDecorationLine: 'line-through' }}>{fmt(p.price)}</T>
        </Row>
        <T size={13} color={C.mut}>أو 4 دفعات × {fmt(Math.round(price * 25) / 100)} بلا زيادة</T>
      </Card>

      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <T w="s">المجموعة</T>
          <T w="b" color={full ? C.ok : C.blue}>{members} من {deal.target}</T>
        </Row>
        <Meter value={members} max={deal.target} color={full ? C.ok : C.blue} track={C.blueSoft} />
        <Row gap={8} style={{ flexWrap: 'wrap', marginTop: 4 }}>
          {Array.from({ length: deal.target }, (_, i) => {
            const filled = i < members;
            const name = i === 0 ? 'أنت' : FRIENDS[(i - 1) % FRIENDS.length];
            return (
              <View key={i} style={{ alignItems: 'center', gap: 2, width: 52 }}>
                <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: filled ? C.fill : C.chip, alignItems: 'center', justifyContent: 'center' }}>
                  {filled ? <T w="b" color={C.white} center>{name[0]}</T> : <Ionicons name="person-add-outline" size={18} color={C.mut} />}
                </View>
                <T size={11} color={filled ? C.ink : C.mut} center>{filled ? name : 'متاح'}</T>
              </View>
            );
          })}
        </Row>
      </Card>

      {!g && <Button title="ابدأ مجموعة وانضم" onPress={() => joinGroup(deal.id)} />}
      {g && !full && (
        <>
          <Button title="ادعُ أصدقاءك" icon={<Ionicons name="share-social" size={20} color={C.white} />} onPress={invite} />
          <Button title="محاكاة: انضمام شخص" kind="secondary" onPress={() => addGroupMember(deal.id, deal.target)} />
          <Pressable onPress={() => leaveGroup(deal.id)} style={{ alignSelf: 'center' }}><T size={13} color={C.bad}>مغادرة المجموعة</T></Pressable>
        </>
      )}
      {g && full && (
        <>
          <Row gap={8} style={{ backgroundColor: C.okSoft, borderRadius: 14, padding: 12 }}>
            <Ionicons name="checkmark-circle" size={22} color={C.ok} />
            <T w="s" color={C.ok} style={{ flex: 1 }}>اكتملت المجموعة! سعرك الآن {fmt(price)}</T>
          </Row>
          <Button title={g.bought ? 'تم الشراء — اشترِ مرة أخرى' : 'اشترِ بسعر المجموعة وقسّط'} onPress={buy} />
        </>
      )}
      <T size={12} color={C.mut} center>عرض تجريبي. الخصم يتحمّله التاجر، ولكل عضو عقده وأقساطه الخاصة.</T>
    </Screen>
  );
}
