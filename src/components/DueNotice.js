import { View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { T, Row, Tag } from '../ui';
import { C } from '../theme';
import { fmt, dateAr } from '../format';
import { dueInfo, isEnforced, canAskGrace, remaining, NOTE_GRACE_DAYS } from '../domain/orders';
import { ymd } from '../domain/dates';

// The last day of the grace, as a date: the note applies at the midnight that ends it.
export const graceLastDay = (noteAt) => ymd(new Date(noteAt - 1));

export const isLateStage = (stage) => stage === 'late' || stage === 'enforced';

// A small tag with the days left, or the late state, for one installment.
export function DueTag({ info }) {
  if (!info || info.stage === 'paid') return null;
  if (info.stage === 'enforced') return <Tag text="طُبّق السند لأمر" tone="bad" />;
  if (info.stage === 'late') return <Tag text={`متأخر · المهلة حتى ${dateAr(graceLastDay(info.noteAt), false)}`} tone="bad" />;
  if (info.stage === 'due') return <Tag text="مستحق اليوم" tone="warn" />;
  if (info.daysLeft === 1) return <Tag text="مستحق غدًا" tone="warn" />;
  if (info.stage.startsWith('remind')) return <Tag text={`متبقي ${info.daysLeft} أيام`} tone="warn" />;
  return <Tag text={`متبقي ${info.daysLeft} يوم`} tone="blue" />;
}

// The banner for the purchase that needs attention most: the note applied, or late within the grace,
// or a reminder 5, 2 or 1 days before. Returns nothing when all is fine.
export function DueBanner({ orders, now, only }) {
  const router = useRouter();
  const list = (only ? orders.filter((o) => o.id === only) : orders).filter((o) => o.installments.some((i) => !i.paid));
  const rows = list.map((o) => {
    const inst = o.installments.find((i) => !i.paid);
    return { o, inst, info: dueInfo(inst, now), enforced: isEnforced(o, now) };
  });
  const enforced = rows.find((r) => r.enforced);
  const late = rows.find((r) => !r.enforced && r.info.stage === 'late');
  const soon = rows.filter((r) => r.info.stage === 'due' || r.info.stage.startsWith('remind')).sort((a, b) => a.info.daysLeft - b.info.daysLeft)[0];

  if (enforced) {
    const { o } = enforced;
    return (
      <Pressable onPress={() => router.push(`/order/${o.id}`)} style={{ backgroundColor: C.badSoft, borderRadius: 18, padding: 14, gap: 4 }}>
        <Row gap={8}>
          <Ionicons name="document-text" size={20} color={C.bad} />
          <T w="b" color={C.bad} style={{ flex: 1 }}>طُبّق السند لأمر على «{o.merchant}»</T>
        </Row>
        <T size={13} color={C.bad}>انتهت مهلة {NOTE_GRACE_DAYS} أيام بلا سداد أو طلب مهلة، فتوقف التقسيط وأصبح كامل المتبقي {fmt(remaining(o))} مستحقًا دفعة واحدة. لا غرامات ولا زيادة.</T>
      </Pressable>
    );
  }
  if (late) {
    const { o, inst, info } = late;
    return (
      <View style={{ backgroundColor: C.badSoft, borderRadius: 18, padding: 14, gap: 8 }}>
        <Row gap={8}>
          <Ionicons name="alert-circle" size={20} color={C.bad} />
          <T w="b" color={C.bad} style={{ flex: 1 }}>تأخرت دفعة «{o.merchant}» ({fmt(inst.amount)})</T>
        </Row>
        <T size={13} color={C.bad}>
          سدّدها أو اطلب مهلة قبل نهاية {dateAr(graceLastDay(info.noteAt))}. بعدها يُطبّق السند لأمر ويتوقف التقسيط، ويصبح كامل المتبقي {fmt(remaining(o))} مستحقًا دفعة واحدة. لا غرامات تأخير.
        </T>
        {canAskGrace(o) && (
          <Pressable onPress={() => router.push(`/hardship?order=${o.id}`)} hitSlop={8} style={{ alignSelf: 'flex-start' }}>
            <T w="s" size={14} color={C.bad} style={{ textDecorationLine: 'underline' }}>اطلب مهلة شهر</T>
          </Pressable>
        )}
      </View>
    );
  }
  if (soon) {
    const { o, inst, info } = soon;
    const when = info.stage === 'due' ? 'اليوم' : info.daysLeft === 1 ? 'غدًا' : `بعد ${info.daysLeft} أيام`;
    return (
      <Row gap={10} style={{ backgroundColor: C.warnSoft, borderRadius: 18, padding: 14 }}>
        <Ionicons name="notifications" size={20} color={C.warn} />
        <T size={14} color={C.warn} style={{ flex: 1 }}>تذكير: دفعة «{o.merchant}» بقيمة {fmt(inst.amount)} تُستحق {when}.</T>
      </Row>
    );
  }
  return null;
}
