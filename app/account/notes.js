import { View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Header, T, Row, Card, Tag, Divider } from '../../src/ui';
import { C, shadow } from '../../src/theme';
import { useStore } from '../../src/store';
import { fmt, dateAr } from '../../src/format';
import { noteStatus, remaining } from '../../src/domain/orders';
import { round2 } from '../../src/domain/money';

export default function Notes() {
  const router = useRouter();
  const { state } = useStore();
  const back = () => (router.canGoBack() ? router.back() : router.replace('/account'));
  const withNotes = state.orders.filter((o) => o.note);
  const active = withNotes.filter((o) => noteStatus(o) === 'active');
  const closed = withNotes.filter((o) => noteStatus(o) === 'closed');
  const total = round2(active.reduce((s, o) => s + o.note.amount, 0));

  return (
    <Screen>
      <Header title="السندات لأمر" onBack={back}>
        <Row gap={8} style={{ marginTop: 10 }}>
          <Box label="سندات سارية" value={String(active.length)} />
          <Box label="إجمالي قيمتها" value={fmt(total)} />
          <Box label="ملغاة بعد السداد" value={String(closed.length)} />
        </Row>
      </Header>

      <Row gap={10} style={{ backgroundColor: C.warnSoft, borderRadius: 16, padding: 14, alignItems: 'flex-start' }}>
        <Ionicons name="information-circle" size={22} color={C.warn} />
        <T size={14} style={{ flex: 1 }}>كل شراء بالتقسيط يُوثَّق بسند لأمر إلكتروني عبر منصة نافذ بقيمة الدين فقط، بلا أي زيادة. يُلغى السند تلقائيًا عند سداد آخر قسط، ويمكنك الاطلاع عليه أيضًا في منصة نافذ.</T>
      </Row>

      {withNotes.length === 0 && (
        <Card style={{ alignItems: 'center', paddingVertical: 28 }}>
          <Ionicons name="document-outline" size={30} color={C.mut} />
          <T color={C.mut} center>لا توجد سندات بعد</T>
        </Card>
      )}

      {[['سارية', active, true], ['ملغاة بعد السداد', closed, false]].map(([title, list, open]) => list.length > 0 && (
        <View key={title} style={{ gap: 10 }}>
          <T w="s" size={17}>{title}</T>
          {list.map((o) => (
            <Pressable key={o.id} onPress={() => router.push(`/order/${o.id}`)} style={({ pressed }) => [{ backgroundColor: C.white, borderRadius: 18, padding: 14, gap: 8, opacity: pressed ? 0.85 : 1 }, shadow]}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Row gap={10} style={{ flex: 1 }}>
                  <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: open ? C.warnSoft : C.okSoft, alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name={open ? 'document-lock' : 'document-text'} size={20} color={open ? C.warn : C.ok} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <T w="s">سند {o.note.id}</T>
                    <T size={13} color={C.mut}>{o.merchant} · {dateAr(o.note.issuedAt)}</T>
                  </View>
                </Row>
                <Tag text={open ? 'ساري' : 'مُلغى'} tone={open ? 'warn' : 'ok'} />
              </Row>
              <Divider />
              <Row style={{ justifyContent: 'space-between' }}>
                <T size={14} color={C.mut}>قيمة السند</T>
                <T w="b">{fmt(o.note.amount)}</T>
              </Row>
              {open && (
                <Row style={{ justifyContent: 'space-between' }}>
                  <T size={14} color={C.mut}>المتبقي من الدين</T>
                  <T w="s" color={C.blue}>{fmt(remaining(o))}</T>
                </Row>
              )}
            </Pressable>
          ))}
        </View>
      ))}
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
