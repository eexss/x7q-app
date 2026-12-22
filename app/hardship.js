import { useState } from 'react';
import { View, Pressable, TextInput } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Header, T, Row, Card, Button, Choice, Divider } from '../src/ui';
import { C, F } from '../src/theme';
import { useStore } from '../src/store';
import { fmt, dateAr } from '../src/format';
import { isDone, remaining, applyHardship, MAX_GRACES, RECENT_ORDERS } from '../src/domain/orders';
import { confirmWithDevice } from '../src/auth';
import { ROWDIR, TALIGN, WDIR, tr } from '../src/i18n';
import { canAskGrace, graceLimit, isEnforced } from '../src/domain/orders';

const REASONS = [
  ['briefcase', 'فقدان عمل أو دخل'],
  ['medkit', 'ظرف صحي'],
  ['people', 'ظرف عائلي'],
  ['ellipsis-horizontal', 'سبب آخر'],
];

// What a grace does, each with its own colour so it reads at a glance.
const FACTS = [
  ['calendar', C.warn, C.warnSoft, 'تتأخر المواعيد شهرًا', 'كل قسط لم يُدفع ينتقل شهرًا واحدًا'],
  ['shield-checkmark', C.ok, C.okSoft, 'المبلغ لا يتغير', 'لا زيادة ولا غرامة ولا رسوم'],
  ['document-lock', C.blue, C.blueSoft, 'السند لأمر كما هو', 'بقيمة الدين نفسه دون أي إضافة'],
];

export default function Hardship() {
  const router = useRouter();
  const back = () => (router.canGoBack() ? router.back() : router.replace('/home'));
  const { order: preselect } = useLocalSearchParams();
  const fixed = typeof preselect === 'string';
  const { state, today, now, hardship, risk } = useStore();
  const active = state.orders.filter((o) => !isDone(o));
  const allowed = (o) => canAskGrace(o) && !isEnforced(o, now);
  const [orderId, setOrderId] = useState(typeof preselect === 'string' ? preselect : (active.find(allowed) || active[0])?.id);
  const [reason, setReason] = useState(REASONS[0][1]);
  const [other, setOther] = useState('');
  const isOther = reason === 'سبب آخر';
  const finalReason = isOther ? other.trim() : reason;
  const canSend = !isOther || finalReason.length >= 3;
  const [done, setDone] = useState(null);

  const order = active.find((o) => o.id === orderId) || active[0];
  const preview = order ? applyHardship(order, today, finalReason) : null;
  const unpaid = order ? order.installments.map((inst, i) => ({ inst, next: preview.installments[i] })).filter((x) => !x.inst.paid) : [];

  const submit = async () => {
    if (!order || !canSend || !allowed(order)) return;
    if (!(await confirmWithDevice('تأكيد طلب مهلة شهر'))) return;
    hardship(order.id, finalReason);
    setOther('');
    setDone({ merchant: order.merchant, newDue: unpaid[0].next.due });
  };

  return (
    <Screen>
      <Header title="طلب مهلة" sub="مهلة شهر بلا أي زيادة لمن يمر بظرف يمنعه من السداد" onBack={back} />

      <Card style={{ backgroundColor: C.okSoft, shadowOpacity: 0 }}>
        <Row gap={10} style={{ alignItems: 'flex-start' }}>
          <Ionicons name="leaf" size={22} color={C.ok} />
          <View style={{ flex: 1, gap: 2 }}>
            <T w="b" size={17} color={C.ok}>﴿وَإِن كَانَ ذُو عُسْرَةٍ فَنَظِرَةٌ إِلَىٰ مَيْسَرَةٍ﴾</T>
            <T size={13} color={C.ok}>سورة البقرة، الآية 280</T>
          </View>
        </Row>
      </Card>

      <RankNotice />

      <View style={{ gap: 8 }}>
        {FACTS.map(([icon, fg, bg, t, d]) => (
          <Row key={t} gap={12} style={{ backgroundColor: C.card, borderRadius: 16, padding: 12 }}>
            <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: 'transparent', alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name={icon} size={20} color={fg} />
            </View>
            <View style={{ flex: 1 }}>
              <T w="s" size={15} color={fg}>{t}</T>
              <T size={13} color={C.mut}>{d}</T>
            </View>
          </Row>
        ))}
      </View>

      {done ? (
        <Card style={{ backgroundColor: C.okSoft, shadowOpacity: 0, alignItems: 'center', paddingVertical: 24 }}>
          <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: C.okFill, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="checkmark" size={36} color={C.white} />
          </View>
          <T w="b" size={20} color={C.ok} center>تم قبول مهلة شهر</T>
          <T center>أقساط «{done.merchant}» تأخرت شهرًا. أول قسط قادم أصبح في {dateAr(done.newDue)}، والمبلغ كما هو.</T>
          <T size={13} color={C.mut} center>في النسخة الحقيقية يراجع فريق Pay leeway الطلب. هنا يُقبل تلقائيًا للتجربة.</T>
          <Button title="تم" onPress={back} style={{ alignSelf: 'stretch', marginTop: 6 }} />
        </Card>
      ) : !order ? (
        <Card style={{ alignItems: 'center', paddingVertical: 26 }}>
          <Ionicons name="happy-outline" size={32} color={C.ok} />
          <T color={C.mut} center>لا توجد أقساط حالية عليك</T>
        </Card>
      ) : (
        <>
          <Step n={1} title={fixed ? 'الشراء' : 'اختر الشراء'} />
          <View style={{ gap: 8 }}>
            {(fixed ? [order] : active).map((o) => (
              <Choice key={o.id} on={o.id === order.id} onPress={() => setOrderId(o.id)}>
                {(on) => (
                  <View style={{ gap: 2 }}>
                    <Row style={{ justifyContent: 'space-between' }}>
                      <Row gap={8}>
                        <Ionicons name={on ? 'radio-button-on' : 'radio-button-off'} size={20} color={on ? C.white : C.blue} />
                        <T w="s" color={on ? C.white : C.ink}>{o.merchant}</T>
                      </Row>
                      <T size={14} color={on ? C.onBlue : C.mut}>المتبقي {fmt(remaining(o))}</T>
                    </Row>
                    <T size={12} color={on ? C.onBlue : allowed(o) ? C.mut : C.bad}>
                      {isEnforced(o, now) ? 'طُبّق السند لأمر: لا يمكن طلب مهلة' : `المهل المستخدمة ${o.hardship?.length || 0} من ${graceLimit(o)}`}
                    </T>
                  </View>
                )}
              </Choice>
            ))}
          </View>

          <Step n={2} title="ما سبب التعثّر؟" />
          <View style={{ flexDirection: ROWDIR(), flexWrap: 'wrap', gap: 8 }}>
            {REASONS.map(([icon, r]) => {
              const on = reason === r;
              return (
                <Pressable key={r} onPress={() => setReason(r)} style={{ flexBasis: '48%', flexGrow: 1, borderRadius: 14, padding: 12, backgroundColor: on ? C.fill : C.card }}>
                  <Row gap={8}>
                    <Ionicons name={icon} size={18} color={on ? C.white : C.blue} />
                    <T w="m" size={14} color={on ? C.white : C.ink}>{r}</T>
                  </Row>
                </Pressable>
              );
            })}
          </View>
          {isOther && (
            <View style={{ gap: 6 }}>
              <TextInput
                value={other}
                onChangeText={(v) => setOther(v.slice(0, 300))}
                placeholder={tr("اكتب سبب التعثّر باختصار")}
                placeholderTextColor="#9A9FAD"
                multiline
                autoFocus
                style={{ minHeight: 96, borderRadius: 14, backgroundColor: C.card, padding: 14, fontSize: 16, fontFamily: F.r, color: C.ink, textAlign: TALIGN(), writingDirection: WDIR(), textAlignVertical: 'top' }}
              />
              <T size={12} color={canSend ? C.mut : C.warn}>{canSend ? `${other.length}/300` : 'اكتب السبب لإرسال الطلب'}</T>
            </View>
          )}

          <Step n={3} title="راجع المواعيد الجديدة" />
          <Card style={{ gap: 0, paddingVertical: 8 }}>
            <Row style={{ justifyContent: 'space-between', paddingVertical: 6 }}>
              <T size={12} w="s" color={C.mut} style={{ width: 92 }}>المبلغ</T>
              <T size={12} w="s" color={C.mut}>الموعد الحالي ← الجديد</T>
            </Row>
            {unpaid.map(({ inst, next }, i) => (
              <View key={i}>
                <Divider />
                <Row style={{ justifyContent: 'space-between', paddingVertical: 8 }}>
                  <Row gap={6} style={{ width: 92 }}>
                    <Ionicons name="lock-closed" size={13} color={C.ok} />
                    <T w="s" size={15} color={C.ok}>{fmt(inst.amount)}</T>
                  </Row>
                  <Row gap={6}>
                    <T size={13} color={C.mut} style={{ textDecorationLine: 'line-through' }}>{dateAr(inst.due, false)}</T>
                    <Ionicons name="arrow-back" size={14} color={C.warn} />
                    <View style={{ backgroundColor: C.warnSoft, borderRadius: 8, paddingHorizontal: 8 }}>
                      <T w="s" size={13} color={C.warn}>{dateAr(next.due, false)}</T>
                    </View>
                  </Row>
                </Row>
              </View>
            ))}
          </Card>

          <Row gap={10} style={{ backgroundColor: C.okSoft, borderRadius: 16, padding: 14 }}>
            <Ionicons name="checkmark-circle" size={24} color={C.ok} />
            <View style={{ flex: 1 }}>
              <T w="s" color={C.ok}>المجموع المتبقي {fmt(remaining(preview))}</T>
              <T size={13} color={C.ok}>نفس المبلغ تمامًا قبل المهلة وبعدها</T>
            </View>
          </Row>

          {(() => {
            const inRecent = state.orders.slice(0, RECENT_ORDERS).some((o) => o.id === order.id);
            const after = risk.graceInLast5 + (inRecent ? 1 : 0);
            const warn = after > MAX_GRACES;
            return (
              <Row gap={10} style={{ backgroundColor: warn ? C.badSoft : C.blueSoft, borderRadius: 14, padding: 12, alignItems: 'flex-start' }}>
                <Ionicons name={warn ? 'warning' : 'information-circle'} size={20} color={warn ? C.bad : C.blue} />
                <T size={13} color={warn ? C.bad : C.ink} style={{ flex: 1 }}>
                  {warn
                    ? `هذه ستكون المهلة رقم ${after} في آخر ${RECENT_ORDERS} مشتريات. بعدها تُوقف البطاقة مؤقتًا ويُخفض حدّك إلى النصف، دون أي زيادة على المبالغ.`
                    : `مهلك في آخر ${RECENT_ORDERS} مشتريات: ${risk.graceInLast5} من ${MAX_GRACES}. تجاوز ${MAX_GRACES} يوقف البطاقة ويخفض الحد مؤقتًا.`}
                </T>
              </Row>
            );
          })()}
          <RankNotice short />
          {allowed(order)
            ? <Button title="إرسال طلب مهلة شهر" onPress={submit} disabled={!canSend} />
            : <T w="s" color={C.bad} center>{isEnforced(order, now) ? 'طُبّق السند لأمر على هذا الطلب، ولا يمكن طلب مهلة له' : `استخدمت المهلة المتاحة لهذا الطلب (${graceLimit(order)} من ${graceLimit(order)})`}</T>}
        </>
      )}
    </Screen>
  );
}

function Step({ n, title }) {
  return (
    <Row gap={10} style={{ marginTop: 4 }}>
      <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: C.fill, alignItems: 'center', justifyContent: 'center' }}>
        <T w="b" size={14} color={C.white} center>{n}</T>
      </View>
      <T w="s" size={17}>{title}</T>
    </Row>
  );
}

// The grace request is always granted, but it is not free for the member's rank. Said plainly, twice.
function RankNotice({ short }) {
  return (
    <Row gap={10} style={{ backgroundColor: C.warnSoft, borderRadius: 16, padding: 14, alignItems: 'flex-start' }}>
      <Ionicons name="warning" size={20} color={C.warn} />
      <View style={{ flex: 1, gap: 4 }}>
        <T w="s" size={15} color={C.warn}>طلب المهلة يؤثر على تصنيفك</T>
        {!short && <T size={13} color={C.ink}>الأقساط المؤجَّلة لا تُحسب «في موعدها» في سلّم الثقة، فقد تتأخر ترقيتك. وإن تجاوزت مهلتين في آخر 5 مشتريات يُخفَّض حدّك إلى النصف وتُوقف البطاقة مؤقتًا.</T>}
        {short && <T size={13} color={C.ink}>أقساط هذه المهلة لن تُحسب للترقية في سلّم الثقة.</T>}
        <T size={13} color={C.mut}>المبلغ لا يزيد ولا غرامة، ويبقى حقك في المهلة قائمًا.</T>
      </View>
    </Row>
  );
}
