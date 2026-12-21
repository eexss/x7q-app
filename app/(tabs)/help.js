import { useState } from 'react';
import { View, Pressable } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, T, Row, Card, Button, Divider } from '../../src/ui';
import { C } from '../../src/theme';
import { useStore } from '../../src/store';
import { fmt, dateAr } from '../../src/format';
import { isDone, remaining, applyHardship } from '../../src/domain/orders';
import { confirmWithDevice } from '../../src/auth';

const REASONS = ['فقدان عمل أو دخل', 'ظرف صحي', 'ظرف عائلي', 'سبب آخر'];

export default function Help() {
  const { order: preselect } = useLocalSearchParams();
  const { state, today, hardship } = useStore();
  const active = state.orders.filter((o) => !isDone(o));
  const [orderId, setOrderId] = useState(typeof preselect === 'string' ? preselect : active[0]?.id);
  const [months, setMonths] = useState(1);
  const [reason, setReason] = useState(REASONS[0]);
  const [done, setDone] = useState(null);

  const order = active.find((o) => o.id === orderId) || active[0];
  const preview = order ? applyHardship(order, months, today, reason) : null;
  const firstUnpaid = order?.installments.findIndex((i) => !i.paid) ?? -1;

  const submit = async () => {
    if (!order) return;
    if (!(await confirmWithDevice('تأكيد طلب المهلة'))) return;
    hardship(order.id, months, reason);
    setDone({ merchant: order.merchant, months, newDue: preview.installments[firstUnpaid].due });
  };

  return (
    <Screen>
      <T w="b" size={26}>أنا متعثّر</T>
      <Card style={{ backgroundColor: C.blueSoft, borderColor: '#C3D2F7' }}>
        <T w="s" size={18} color={C.blue}>﴿وَإِن كَانَ ذُو عُسْرَةٍ فَنَظِرَةٌ إِلَىٰ مَيْسَرَةٍ﴾</T>
        <T size={14} color={C.ink}>إن مررت بظرف يمنعك من السداد، اطلب مهلة. تتأخر مواعيد أقساطك، ولا يزيد المبلغ ريالًا واحدًا، ولا تُحسب عليك أي غرامة.</T>
      </Card>

      {done ? (
        <Card style={{ backgroundColor: C.okSoft, borderColor: '#B7E0C8' }}>
          <Row><Ionicons name="checkmark-circle" size={24} color={C.ok} /><T w="s" size={18} color={C.ok}>تم قبول طلب المهلة</T></Row>
          <T>أُجّلت أقساط «{done.merchant}» {done.months === 1 ? 'شهرًا واحدًا' : done.months === 2 ? 'شهرين' : '3 أشهر'}. أول قسط قادم أصبح في {dateAr(done.newDue)}.</T>
          <T size={13} color={C.mut}>في النسخة الحقيقية يراجع فريق Pay leeway الطلب. هنا يُقبل تلقائيًا للتجربة.</T>
          <Button title="طلب مهلة أخرى" kind="secondary" onPress={() => setDone(null)} />
        </Card>
      ) : !order ? (
        <Card style={{ alignItems: 'center', paddingVertical: 26 }}>
          <T color={C.mut} center>لا توجد أقساط حالية عليك</T>
        </Card>
      ) : (
        <>
          <T w="s" size={16}>1. اختر الشراء</T>
          <View style={{ gap: 8 }}>
            {active.map((o) => (
              <Choice key={o.id} on={o.id === order.id} onPress={() => setOrderId(o.id)} title={o.merchant} sub={`المتبقي ${fmt(remaining(o))}`} />
            ))}
          </View>

          <T w="s" size={16}>2. مدة المهلة</T>
          <Row>
            {[1, 2, 3].map((m) => (
              <Button key={m} title={m === 1 ? 'شهر' : m === 2 ? 'شهران' : '3 أشهر'} kind={months === m ? 'primary' : 'secondary'} onPress={() => setMonths(m)} style={{ flex: 1, minHeight: 46 }} />
            ))}
          </Row>

          <T w="s" size={16}>3. السبب (اختياري)</T>
          <Row style={{ flexWrap: 'wrap' }}>
            {REASONS.map((r) => (
              <Pressable key={r} onPress={() => setReason(r)} style={{ paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20, backgroundColor: reason === r ? C.blue : C.white, borderWidth: 1, borderColor: reason === r ? C.blue : C.line }}>
                <T size={14} color={reason === r ? C.white : C.ink}>{r}</T>
              </Pressable>
            ))}
          </Row>

          <Card>
            <T w="s" size={16}>قبل وبعد</T>
            {order.installments.map((inst, i) => inst.paid ? null : (
              <Row key={i} style={{ justifyContent: 'space-between' }}>
                <T w="s" size={15}>{fmt(inst.amount)}</T>
                <Row gap={6}>
                  <T size={14} color={C.mut} style={{ textDecorationLine: 'line-through' }}>{dateAr(inst.due, false)}</T>
                  <Ionicons name="arrow-back" size={14} color={C.mut} />
                  <T w="s" size={14} color={C.blue}>{dateAr(preview.installments[i].due, false)}</T>
                </Row>
              </Row>
            ))}
            <Divider />
            <Row style={{ justifyContent: 'space-between' }}>
              <T w="s">المجموع المتبقي</T>
              <T w="b" color={C.ok}>{fmt(remaining(preview))} — بلا تغيير</T>
            </Row>
          </Card>

          <Button title="إرسال طلب المهلة" onPress={submit} />
        </>
      )}
    </Screen>
  );
}

function Choice({ on, title, sub, onPress }) {
  return (
    <Pressable onPress={onPress} style={{ backgroundColor: C.card, borderRadius: 14, padding: 14, borderWidth: 2, borderColor: on ? C.blue : '#DDD8CB' }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <T w="s">{title}</T>
        <T size={14} color={C.mut}>{sub}</T>
      </Row>
    </Pressable>
  );
}
