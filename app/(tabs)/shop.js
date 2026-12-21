import { useEffect, useState } from 'react';
import { View, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Header, T, Row } from '../../src/ui';
import { C, shadow, tint, soft } from '../../src/theme';
import { fmt } from '../../src/format';
import { useStore } from '../../src/store';
import { CATEGORIES, STORES, catOf, DEALS, storeById, GROUP_DEALS } from '../../src/data/stores';
import { groupPrice } from '../../src/domain/features';
import { encodeOrderQR } from '../../src/domain/qr';
import { round2 } from '../../src/domain/money';
import { ROWDIR, CHEV } from '../../src/i18n';

export default function Shop() {
  const router = useRouter();
  const { state } = useStore();
  const [cat, setCat] = useState('all');
  const list = STORES.filter((s) => cat === 'all' || s.cat === cat);
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const buyDeal = (d) => {
    const st = storeById(d.store); const p = st.products.find((x) => x.id === d.product);
    router.push({ pathname: '/offer', params: { q: encodeOrderQR(st.name, [[p.name + ' (عرض)', round2(p.price * (1 - d.off / 100)), 1]]) } });
  };

  return (
    <Screen tabs>
      <Header title="تسوّق" sub="متاجر شريكة تقسّط معها مباشرة من التطبيق" />

      <View style={{ backgroundColor: C.homeCard, borderRadius: 22, padding: 18, gap: 6, overflow: 'hidden' }}>
        <View style={{ position: 'absolute', left: -30, top: -30, width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(255,255,255,0.08)' }} />
        <Row gap={10}>
          <Ionicons name="sparkles" size={20} color="#FFD66B" />
          <T w="b" size={18} color={C.white}>قسّط على 4 بلا أي زيادة</T>
        </Row>
        <T size={14} color={C.onBlue}>اختر من المتاجر الشريكة، وادفع ربع المبلغ اليوم والباقي على 3 أشهر.</T>
      </View>

      <Row gap={8}>
        <View style={{ backgroundColor: C.fill, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 2 }}><T w="b" color={C.white}>عروض</T></View>
        <View style={{ backgroundColor: '#FFD66B', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 2 }}><T w="b" color="#111111">لفترة محدودة</T></View>
        <Ionicons name="flash" size={20} color="#F2A900" />
      </Row>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, flexDirection: ROWDIR(), paddingVertical: 4, paddingHorizontal: 2 }}>
        {DEALS.map((d) => {
          const st = storeById(d.store); const p = st.products.find((x) => x.id === d.product); const c = catOf(st.cat);
          const day = new Date(now); const msToday = now - new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime();
          const left = (d.ends - msToday + 864e5) % 864e5; // a deal that ended today restarts for tomorrow
          const hh = String(Math.floor(left / 36e5)).padStart(2, '0'), mm = String(Math.floor((left % 36e5) / 6e4)).padStart(2, '0'), ss = String(Math.floor((left % 6e4) / 1e3)).padStart(2, '0');
          return (
            <View key={d.store + d.product} style={[{ width: 220, backgroundColor: C.card, borderRadius: 18, overflow: 'hidden' }, shadow]}>
              <View style={{ height: 110, backgroundColor: tint(c.bg, c.fg), alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={p.icon} size={46} color={soft(c.fg)} />
                <Row gap={0} style={{ position: 'absolute', top: 10, right: 10, borderRadius: 8, overflow: 'hidden' }}>
                  <View style={{ backgroundColor: C.card, paddingHorizontal: 8, paddingVertical: 2 }}><T w="b" size={13} color={C.blue}>خصم {d.off}%</T></View>
                  <View style={{ backgroundColor: C.fill, paddingHorizontal: 8, paddingVertical: 2 }}><T w="b" size={13} color={C.white} style={{ writingDirection: 'ltr' }}>{hh}:{mm}:{ss}</T></View>
                </Row>
              </View>
              <View style={{ padding: 12, gap: 2 }}>
                <T w="s">{p.name}</T>
                <T size={13} color={C.mut}>{st.name}</T>
                <Row gap={6}>
                  <T w="b" size={16} color={C.blue}>{fmt(round2(p.price * (1 - d.off / 100)))}</T>
                  <T size={13} color={C.mut} style={{ textDecorationLine: 'line-through' }}>{fmt(p.price)}</T>
                </Row>
                <Pressable onPress={() => buyDeal(d)} style={{ marginTop: 8, height: 40, borderRadius: 12, backgroundColor: C.fill, justifyContent: 'center' }}>
                  <T w="s" size={14} color={C.white} center>اشترِ وقسّط</T>
                </Pressable>
              </View>
            </View>
          );
        })}
      </ScrollView>

      <Row gap={8}>
        <Ionicons name="people" size={20} color={C.blue} />
        <T w="b" size={18}>شراء جماعي</T>
        <T size={13} color={C.mut} style={{ flex: 1 }}>كلما اكتمل العدد زاد الخصم</T>
      </Row>
      {GROUP_DEALS.map((g) => {
        const st = storeById(g.store); const p = st.products.find((x) => x.id === g.product); const c = catOf(st.cat);
        const mine = state.groups?.[g.id];
        return (
          <Pressable key={g.id} onPress={() => router.push(`/group/${g.id}`)} style={({ pressed }) => [{ backgroundColor: C.card, borderRadius: 18, padding: 12, opacity: pressed ? 0.85 : 1 }, shadow]}>
            <Row gap={12}>
              <View style={{ width: 56, height: 56, borderRadius: 14, backgroundColor: tint(c.bg, c.fg), alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={p.icon} size={26} color={soft(c.fg)} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <T w="s">{p.name}</T>
                <T size={13} color={C.mut}>{st.name} · {g.target} أشخاص</T>
                {mine && <T size={12} color={mine.members >= g.target ? C.ok : C.blue} w="s">{mine.members >= g.target ? 'اكتملت مجموعتك' : `مجموعتك: ${mine.members} من ${g.target}`}</T>}
              </View>
              <View style={{ alignItems: 'flex-start' }}>
                <View style={{ backgroundColor: C.blueSoft, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 1 }}><T w="b" size={12} color={C.blue}>-{g.off}%</T></View>
                <T w="b" color={C.blue}>{fmt(groupPrice(p.price, g.off))}</T>
              </View>
            </Row>
          </Pressable>
        );
      })}

      <T w="b" size={18}>المتاجر الشريكة</T>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, flexDirection: ROWDIR(), paddingVertical: 2 }}>
        {CATEGORIES.map((c) => {
          const on = c.id === cat;
          return (
            <Pressable key={c.id} onPress={() => setCat(c.id)} style={{ flexDirection: ROWDIR(), alignItems: 'center', gap: 6, paddingHorizontal: 14, height: 40, borderRadius: 20, backgroundColor: on ? c.fg : C.card }}>
              <Ionicons name={c.icon} size={16} color={on ? C.white : c.fg} />
              <T w="s" size={14} color={on ? C.white : C.ink}>{c.name}</T>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={{ gap: 12 }}>
        {list.map((s) => {
          const c = catOf(s.cat);
          const from = Math.min(...s.products.map((p) => p.price));
          return (
            <Pressable key={s.id} onPress={() => router.push(`/store/${s.id}`)} style={({ pressed }) => [{ backgroundColor: C.card, borderRadius: 18, padding: 14, opacity: pressed ? 0.85 : 1 }, shadow]}>
              <Row gap={12}>
                <View style={{ width: 56, height: 56, borderRadius: 16, backgroundColor: tint(c.bg, c.fg), alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name={c.icon} size={26} color={soft(c.fg)} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <T w="s" size={17}>{s.name}</T>
                  <T size={13} color={C.mut}>{s.tagline} · من {fmt(Math.round((from / 4) * 100) / 100)} شهريًا</T>
                  <View style={{ alignSelf: 'flex-end', backgroundColor: tint(c.bg, c.fg), borderRadius: 8, paddingHorizontal: 8, marginTop: 2 }}>
                    <T w="m" size={12} color={soft(c.fg)}>{s.offer}</T>
                  </View>
                </View>
                <Ionicons name={CHEV()} size={20} color={C.mut} />
              </Row>
            </Pressable>
          );
        })}
      </View>
      <T size={12} color={C.mut} center>متاجر وأسعار تجريبية</T>
    </Screen>
  );
}
