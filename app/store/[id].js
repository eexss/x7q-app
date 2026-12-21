import { useState } from 'react';
import { View, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Header, T, Row, Button } from '../../src/ui';
import { C, shadow, tint, soft } from '../../src/theme';
import { fmt } from '../../src/format';
import { storeById, catOf } from '../../src/data/stores';
import { encodeOrderQR } from '../../src/domain/qr';
import { round2 } from '../../src/domain/money';
import { ROWDIR, useLang } from '../../src/i18n';

export default function Store() {
  useLang(); // redraw when the language or light/dark mode changes
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [cart, setCart] = useState({});
  const store = storeById(id);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/shop'));

  if (!store) {
    return (
      <Screen>
        <Header title="المتجر" onBack={back} />
        <T center color={C.mut}>لم نجد هذا المتجر</T>
      </Screen>
    );
  }

  const c = catOf(store.cat);
  const add = (pid, d) => setCart((x) => ({ ...x, [pid]: Math.max(0, Math.min(9, (x[pid] || 0) + d)) }));
  const picked = store.products.filter((p) => cart[p.id] > 0);
  const total = round2(picked.reduce((s, p) => s + p.price * cart[p.id], 0));
  const count = picked.reduce((s, p) => s + cart[p.id], 0);

  // Buying in the app goes through the same offer screen a scanned store QR opens.
  const checkout = () => {
    const q = encodeOrderQR(store.name, picked.map((p) => [p.name, p.price, cart[p.id]]));
    router.push({ pathname: '/offer', params: { q } });
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.ground }}>
      <Screen style={{ paddingBottom: 120 }}>
        <Header onBack={back} style={{ gap: 4 }}>
          <Row gap={12}>
            <View style={{ width: 52, height: 52, borderRadius: 16, backgroundColor: 'transparent', alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name={c.icon} size={26} color={C.icon} />
            </View>
            <View style={{ flex: 1 }}>
              <T w="b" size={24} color={C.white}>{store.name}</T>
              <T size={14} color={C.onBlue}>{store.tagline} · {store.offer}</T>
            </View>
          </Row>
        </Header>

        <View style={{ flexDirection: ROWDIR(), flexWrap: 'wrap', gap: 12 }}>
          {store.products.map((p) => {
            const q = cart[p.id] || 0;
            return (
              <View key={p.id} style={[{ width: '47.5%', backgroundColor: C.card, borderRadius: 18, padding: 12, gap: 6 }, shadow]}>
                <View style={{ height: 96, borderRadius: 14, backgroundColor: C.iconBg, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name={p.icon} size={40} color={C.icon} />
                </View>
                <T w="s" size={15} numberOfLines={1}>{p.name}</T>
                <T w="b" size={16}>{fmt(p.price)}</T>
                <View style={{ backgroundColor: C.blueSoft, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2, alignSelf: 'flex-end' }}>
                  <T w="m" size={11} color={C.blue}>أو 4 × {fmt(round2(p.price / 4))}</T>
                </View>
                {q === 0 ? (
                  <Pressable onPress={() => add(p.id, 1)} style={{ height: 40, borderRadius: 12, backgroundColor: C.fill, alignItems: 'center', justifyContent: 'center', marginTop: 4 }}>
                    <T w="s" size={14} color={C.white} center>أضف للسلة</T>
                  </Pressable>
                ) : (
                  <Row style={{ justifyContent: 'space-between', backgroundColor: C.blueSoft, borderRadius: 12, height: 40, paddingHorizontal: 6, marginTop: 4 }}>
                    <Pressable onPress={() => add(p.id, 1)} hitSlop={8} style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: C.fill, alignItems: 'center', justifyContent: 'center' }}>
                      <Ionicons name="add" size={20} color={C.white} />
                    </Pressable>
                    <T w="b" size={16} color={C.blue}>{q}</T>
                    <Pressable onPress={() => add(p.id, -1)} hitSlop={8} style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: C.chip, alignItems: 'center', justifyContent: 'center' }}>
                      <Ionicons name="remove" size={20} color={C.icon} />
                    </Pressable>
                  </Row>
                )}
              </View>
            );
          })}
        </View>
        <T size={12} color={C.mut} center>منتجات وأسعار تجريبية</T>
      </Screen>

      {count > 0 && (
        <SafeAreaView edges={['bottom']} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: C.card, ...shadow, shadowOffset: { width: 0, height: -4 } }}>
          <Row style={{ padding: 14, justifyContent: 'space-between' }} gap={12}>
            <View>
              <T size={13} color={C.mut}>{count} {count === 1 ? 'منتج' : 'منتجات'}</T>
              <T w="b" size={18}>{fmt(total)}</T>
            </View>
            <Button title="قسّطها مع Pay leeway" onPress={checkout} style={{ flex: 1 }} />
          </Row>
        </SafeAreaView>
      )}
    </View>
  );
}
