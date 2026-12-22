import { useEffect } from 'react';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { REMIND_DAYS, LATE_AFTER_HOURS, NOTE_GRACE_DAYS } from './domain/orders';
import { fmt } from './domain/money';
import { tr } from './i18n';

// Phone reminders for every unpaid installment, kept on the phone itself (no server, no push):
// 5, 2 and 1 days before at 10 in the morning, one hour after a payment becomes late, and the
// morning of the last grace day before the promissory note applies.
const DAY = 864e5;
const HOUR = 36e5;
const at10 = (ms) => { const d = new Date(ms); d.setHours(10, 0, 0, 0); return d.getTime(); };
const dayStart = (ymd) => { const [y, m, d] = ymd.split('-').map(Number); return new Date(y, m - 1, d).getTime(); };

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
  });
}

// The reminders for one installment, as { date, title, body }; only those still in the future.
export function remindersFor(order, inst, nowMs) {
  const due = dayStart(inst.due);
  const end = due + DAY;
  const amount = fmt(inst.amount);
  const list = REMIND_DAYS.map((n) => ({
    date: at10(due - n * DAY),
    title: tr('تذكير بالدفعة'),
    body: n === 1
      ? tr('دفعة «{x}» بقيمة {x} تُستحق غدًا').replace('{x}', order.merchant).replace('{x}', amount)
      : tr('دفعة «{x}» بقيمة {x} تُستحق بعد {x} أيام').replace('{x}', order.merchant).replace('{x}', amount).replace('{x}', String(n)),
  }));
  list.push({
    date: end + LATE_AFTER_HOURS * HOUR,
    title: tr('تأخرت دفعة'),
    body: tr('دفعة «{x}» متأخرة. سدّدها أو اطلب مهلة خلال {x} أيام قبل تطبيق السند لأمر').replace('{x}', order.merchant).replace('{x}', String(NOTE_GRACE_DAYS)),
  });
  list.push({
    date: at10(end + (NOTE_GRACE_DAYS - 1) * DAY),
    title: tr('آخر يوم في المهلة'),
    body: tr('اليوم آخر يوم لسداد دفعة «{x}» أو طلب مهلة قبل تطبيق السند لأمر').replace('{x}', order.merchant),
  });
  return list.filter((r) => r.date > nowMs);
}

// Re-schedules everything whenever purchases or the reminder setting change.
export function useReminders(state) {
  useEffect(() => {
    if (Platform.OS === 'web') return;
    let stop = false;
    (async () => {
      try {
        await Notifications.cancelAllScheduledNotificationsAsync();
        if (!state.notify || !state.user) return;
        const perm = await Notifications.getPermissionsAsync();
        const ok = perm.granted || perm.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL
          || (await Notifications.requestPermissionsAsync()).granted;
        if (!ok || stop) return;
        const now = Date.now();
        // Only the next unpaid installment of each purchase: later ones get theirs once it is paid.
        const all = state.orders.flatMap((o) => {
          const inst = o.installments.find((i) => !i.paid);
          return inst ? remindersFor(o, inst, now) : [];
        }).sort((a, b) => a.date - b.date).slice(0, 60); // iOS keeps at most 64 pending
        for (const r of all) {
          if (stop) return;
          await Notifications.scheduleNotificationAsync({
            content: { title: r.title, body: r.body },
            trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: r.date },
          });
        }
      } catch {
        // Reminders are a convenience; the app works the same without them.
      }
    })();
    return () => { stop = true; };
  }, [state.orders, state.notify, state.user]);
}
