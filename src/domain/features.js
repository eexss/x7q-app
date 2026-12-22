import { addMonths, onPayDay } from './dates.js';
import { toH, fromH } from './money.js';

export { onPayDay };

// --- Salary day ---------------------------------------------------------------
// Move every unpaid installment to the next salary day on or after its date. Amounts never change.
export function alignToPayDay(order, payDay) {
  return { ...order, installments: order.installments.map((i) => (i.paid ? i : { ...i, due: onPayDay(i.due, payDay) })) };
}

// --- Affordability --------------------------------------------------------------
export const AFFORD_WARN = 0.2;   // warn when monthly installments reach 20% of income
export const AFFORD_BLOCK = 0.33; // stop the purchase above 33%

// What the customer pays a month across purchases that are not finished: each order's next installment.
export function monthlyLoad(orders) {
  return fromH(orders.reduce((s, o) => {
    const next = o.installments.find((i) => !i.paid);
    return s + (next ? toH(next.amount) : 0);
  }, 0));
}

export function affordability(orders, income, newMonthly) {
  const current = monthlyLoad(orders);
  if (!income || income <= 0) return { level: 'unknown', ratio: null, current, after: fromH(toH(current) + toH(newMonthly)) };
  const after = fromH(toH(current) + toH(newMonthly));
  const ratio = Math.round((after / income) * 1000) / 1000;
  const level = ratio > AFFORD_BLOCK ? 'block' : ratio >= AFFORD_WARN ? 'warn' : 'ok';
  return { level, ratio, current, after };
}

// --- Trust ladder ---------------------------------------------------------------
export const LEVELS = [
  { id: 'bronze', name: 'برونزي', min: 0, factor: 1, color: '#A0612B', bg: '#F6E7D8' },
  { id: 'silver', name: 'فضي', min: 4, factor: 1.15, color: '#5F6B7D', bg: '#E8ECF2' },
  { id: 'gold', name: 'ذهبي', min: 10, factor: 1.3, color: '#A27A12', bg: '#FBF0CF' },
  { id: 'diamond', name: 'ماسي', min: 20, factor: 1.5, color: '#0098EF', bg: '#E0F2FD' },
];

// What each level unlocks. The top level gets the Platinum card with no subscription fee.
export const LEVEL_PERKS = {
  bronze: ['الحد الأساسي', 'خطط 4 دفعات و6 و12 شهرًا'],
  silver: ['حد أعلى بـ 15%', 'أولوية في العروض الحصرية'],
  gold: ['حد أعلى بـ 30%', 'شحن مجاني لدى متاجر مختارة', 'دعم بأولوية'],
  diamond: ['حد أعلى بـ 50%', 'بطاقة Pay leeway البلاتينية مجانًا', 'مدير علاقة خاص'],
};

// Counts installments paid on or before their date, leaving out the payment made at checkout.
// `bonus` adds on-time payments (used by the test tools).
// Paying at least this many days before the due date counts twice on the trust ladder.
// It earns trust only, never a money discount.
export const EARLY_DAYS = 3;
const daysBefore = (paidAt, due) => Math.round((Date.parse(due) - Date.parse(String(paidAt).slice(0, 10))) / 864e5);

export function trustLevel(orders, bonus = 0) {
  const extra = Number.isFinite(bonus) ? bonus : 0;
  const counted = orders.flatMap((o) => o.installments.filter((i, k) => k > 0 && i.paid && !i.graced && i.paidAt <= i.due));
  const early = counted.filter((i) => daysBefore(i.paidAt, i.due) >= EARLY_DAYS).length;
  const onTime = extra + counted.length + early;
  let level = LEVELS[0];
  for (const l of LEVELS) if (onTime >= l.min) level = l;
  const next = LEVELS[LEVELS.indexOf(level) + 1] || null;
  return { ...level, onTime, early, next, toNext: next ? next.min - onTime : 0 };
}

// Card subscription price for a member: free at the top level.
export const cardPrice = (plan, trust) => (trust?.id === 'diamond' ? 0 : plan.price);

// --- Charity round-up -----------------------------------------------------------
export function roundUp(amount, step) {
  const a = toH(amount), s = toH(step);
  return fromH((s - (a % s)) % s);
}

// --- Digital jamiya (rotating savings) ---------------------------------------------
// Every member pays `amount` each month; each month one member, in list order, receives the pot.
export function jamiyaSchedule({ amount, members, start }) {
  const pot = fromH(toH(amount) * members.length);
  return members.map((receiver, i) => ({ month: i + 1, date: addMonths(start, i), receiver, pot, contribution: amount }));
}

// --- Group buying ---------------------------------------------------------------
export function groupPrice(price, off) {
  return fromH(Math.round(toH(price) * (1 - off / 100)));
}

// Numbers for the account charts: what was paid against what is left, the coming months' totals
// (unpaid installments grouped by due month, up to six months), and each unfinished purchase's progress.
export function paymentSummary(orders, todayYmd) {
  const H = (x) => Math.round(x * 100);
  let paid = 0, remaining = 0;
  const byMonth = {};
  const list = [];
  for (const o of orders) {
    let op = 0, ot = 0;
    for (const i of o.installments) {
      ot += H(i.amount);
      if (i.paid) { op += H(i.amount); continue; }
      const key = i.due.slice(0, 7);
      byMonth[key] = (byMonth[key] || 0) + H(i.amount);
    }
    paid += op; remaining += ot - op;
    if (op < ot) list.push({ id: o.id, merchant: o.merchant, paid: op / 100, total: ot / 100 });
  }
  const total = paid + remaining;
  const months = Object.keys(byMonth).sort().slice(0, 6).map((key) => ({ key, amount: byMonth[key] / 100 }));
  return { paid: paid / 100, remaining: remaining / 100, total: total / 100, ratio: total ? Math.round((paid / total) * 1000) / 1000 : 0, months, orders: list };
}

// What was paid in each month (by the day it was paid), for the last six months that had payments.
export function paidByMonth(orders) {
  const by = {};
  for (const o of orders) for (const i of o.installments) {
    if (!i.paid || !i.paidAt) continue;
    const key = i.paidAt.slice(0, 7);
    by[key] = (by[key] || 0) + Math.round(i.amount * 100);
  }
  return Object.keys(by).sort().slice(-6).map((key) => ({ key, amount: by[key] / 100 }));
}

// Unpaid installments of active orders due within `days` of today (overdue ones included), soonest first.
// days = null lists every unpaid installment. Only the first unpaid installment of an order can be paid now.
export function dueWithin(orders, today, days) {
  const end = days == null ? null : addDays(today, days);
  return orders
    .filter((o) => o.installments.some((i) => !i.paid))
    .flatMap((o) => {
      const first = o.installments.findIndex((i) => !i.paid);
      return o.installments
        .map((i, k) => ({ orderId: o.id, merchant: o.merchant, k, n: o.installments.length, amount: i.amount, due: i.due, isNext: k === first, paid: i.paid }))
        .filter((x) => !x.paid && (end == null || x.due <= end));
    })
    .sort((a, b) => a.due.localeCompare(b.due) || a.k - b.k);
}

function addDays(ymd, n) {
  const [y, m, d] = ymd.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return t.toISOString().slice(0, 10);
}

// Spending limit: green while more than three quarters is left, then yellow, orange, and red in the last quarter.
export function limitTone(left, max) {
  const share = max > 0 ? left / max : 0;
  if (share > 0.75) return 'green';
  if (share > 0.5) return 'yellow';
  if (share > 0.25) return 'orange';
  return 'red';
}

// Paying off a purchase: blue at the start, yellow past 40%, green from 75% as it nears the end.
export function payTone(paid, total) {
  const share = total > 0 ? paid / total : 0;
  if (share >= 0.75) return 'green';
  if (share >= 0.4) return 'yellow';
  return 'blue';
}
