import { PLANS, LIMITS, buildSchedule, grandTotal } from './plans.js';
import { addMonths } from './dates.js';
import { trustLevel } from './features.js';
import { toH, fromH } from './money.js';

let seq = 0;
const newId = () => 'PL' + Date.now().toString(36).toUpperCase().slice(-5) + (++seq).toString(36).toUpperCase();

export const MURABAHA_STEPS = ['promise', 'purchase', 'possession', 'sale', 'note', 'shipping'];
export const P4_STEPS = ['request', 'paid_merchant', 'note'];
export const GRACE_MONTHS = 1;

export const STEP_TEXT = {
  promise: { t: 'وعدك بالشراء', d: 'طلبت من Pay leeway شراء السلعة لك. هذا وعد وليس عقد بيع.' },
  purchase: { t: 'Pay leeway تشتري من التاجر', d: 'تُصدر الفاتورة باسم Pay leeway وتُحدَّد القطعة بعينها.' },
  possession: { t: 'القبض والضمان', d: 'يفرز التاجر القطعة لـ Pay leeway وتصبح على ضمانها: لو تلفت الآن فالخسارة عليها لا عليك.' },
  sale: { t: 'البيع لك بثمن معلوم', d: 'تبيعك Pay leeway السلعة بثمن ثابت مقسّط لا يزيد أبدًا.' },
  shipping: { t: 'الشحن إليك', d: 'يشحن التاجر السلعة إليك نيابةً عن Pay leeway.' },
  request: { t: 'طلب السداد عنك', d: 'طلبت من Pay leeway أن تسدد للتاجر عنك.' },
  paid_merchant: { t: 'السداد للتاجر', d: 'سددت Pay leeway الثمن كاملًا للتاجر، وتسدد أنت على 4 دفعات بلا أي زيادة.' },
  note: { t: 'توقيع سند لأمر', d: 'توقّع سندًا لأمر إلكترونيًا عبر منصة نافذ بمبلغ الدين المتبقي فقط، بلا أي زيادة، ويُلغى عند السداد الكامل.' },
};

export function createOrder({ merchant, items, total, planId, now, payDay }) {
  const p = PLANS[planId];
  if (!p) throw new Error('unknown plan');
  const { grand, installments } = buildSchedule(total, planId, now, payDay);
  const steps = p.contract === 'murabaha' ? MURABAHA_STEPS : P4_STEPS;
  const owed = fromH(installments.filter((i) => !i.paid).reduce((s, i) => s + toH(i.amount), 0));
  const id = newId();
  return {
    id,
    merchant,
    items,
    total,
    planId,
    contract: p.contract,
    grand,
    installments,
    created: now,
    contractLog: steps.map((step) => ({ step, at: now })),
    // Promissory note documenting the debt: the amount owed after the first payment, never more.
    note: { id: 'N' + id.slice(2), amount: owed, issuedAt: now, platform: 'nafith' },
    hardship: [],
  };
}

const unpaidH = (o) => o.installments.filter((i) => !i.paid).reduce((s, i) => s + toH(i.amount), 0);

export function remaining(order) {
  return fromH(unpaidH(order));
}

export function outstanding(orders, kind) {
  return fromH(orders.filter((o) => PLANS[o.planId].kind === kind).reduce((s, o) => s + unpaidH(o), 0));
}

// When a date is given, the customer's risk status can lower the limit (see riskStatus).
export function checkEligibility(orders, total, planId, todayYmd) {
  const p = PLANS[planId];
  const grand = grandTotal(total, planId);
  const limits = todayYmd ? effectiveLimits(orders, todayYmd) : LIMITS;
  // Only the part not paid at checkout adds to what the customer owes.
  const { installments } = buildSchedule(total, planId, '2000-01-01');
  const newDebtH = installments.slice(1).reduce((s, i) => s + toH(i.amount), 0);
  const availableH = toH(limits[p.kind]) - toH(outstanding(orders, p.kind));
  return { ok: total > 0 && newDebtH <= availableH, available: fromH(Math.max(0, availableH)), grand };
}

export function payNext(order, now) {
  let done = false;
  return {
    ...order,
    installments: order.installments.map((i) => {
      if (!done && !i.paid) { done = true; return { ...i, paid: true, paidAt: now }; }
      return i;
    }),
  };
}

export function payAll(order, now) {
  return { ...order, installments: order.installments.map((i) => (i.paid ? i : { ...i, paid: true, paidAt: now })) };
}

// Grace for a customer in hardship: unpaid due dates move one month later, amounts never change.
export function applyHardship(order, now, reason = '') {
  const months = GRACE_MONTHS;
  return {
    ...order,
    // `graced` marks a moved installment: it no longer counts as paid on time on the trust ladder.
    installments: order.installments.map((i) => (i.paid ? i : { ...i, due: addMonths(i.due, months), graced: true })),
    hardship: [...(order.hardship || []), { at: now, months, reason }],
  };
}

// A grace can be asked once per purchase; twice on a 12-month plan.
export const graceLimit = (order) => (PLANS[order.planId]?.n >= 12 ? 2 : 1);
export const canAskGrace = (order) => !isDone(order) && (order.hardship?.length || 0) < graceLimit(order);

export function instStatus(inst, todayYmd) {
  if (inst.paid) return 'paid';
  if (inst.due < todayYmd) return 'overdue';
  if (inst.due === todayYmd) return 'due';
  return 'upcoming';
}

// --- Reminders, lateness and the promissory note ------------------------------------
// An installment is due by the end of its due day. Reminders go out 5, 2 and 1 days before.
// An hour after the due day ends it is late (red, no fees ever). The customer then has
// NOTE_GRACE_DAYS to pay or ask for a grace; after that the promissory note is applied and the
// rest of that purchase is due at once instead of in installments.
export const REMIND_DAYS = [5, 2, 1];
export const LATE_AFTER_HOURS = 1;
export const NOTE_GRACE_DAYS = 3;
const HOUR = 36e5;
const DAY = 864e5;
const dayStart = (ymd) => { const [y, m, d] = ymd.split('-').map(Number); return new Date(y, m - 1, d).getTime(); };
const dueEnd = (ymd) => dayStart(ymd) + DAY; // midnight after the due day

export function dueInfo(inst, nowMs) {
  if (inst.paid) return { stage: 'paid' };
  const end = dueEnd(inst.due);
  const noteAt = end + NOTE_GRACE_DAYS * DAY;
  const now = new Date(nowMs);
  const daysLeft = Math.round((dayStart(inst.due) - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) / DAY);
  if (nowMs >= noteAt) return { stage: 'enforced', daysLeft, noteAt };
  if (nowMs > end + LATE_AFTER_HOURS * HOUR) return { stage: 'late', daysLeft, noteAt, hoursLate: Math.floor((nowMs - end) / HOUR) };
  if (daysLeft <= 0) return { stage: 'due', daysLeft, noteAt };
  const r = [...REMIND_DAYS].sort((a, b) => a - b).find((n) => daysLeft <= n);
  return { stage: r ? `remind${r}` : 'upcoming', daysLeft, noteAt };
}

// True once any unpaid installment of the purchase is past the grace: the whole rest is then due.
export function isEnforced(order, nowMs) {
  return order.installments.some((i) => dueInfo(i, nowMs).stage === 'enforced');
}

export function isDone(order) {
  return order.installments.every((i) => i.paid);
}

// The note stays in force until the debt is fully paid, then it is cancelled.
export function noteStatus(order) {
  return isDone(order) ? 'closed' : 'active';
}

// Automatic payment: settles every unpaid installment whose date has come, on its own due date.
export function autoPayDue(order, todayYmd) {
  if (!order.installments.some((i) => !i.paid && i.due <= todayYmd)) return order;
  return { ...order, installments: order.installments.map((i) => (!i.paid && i.due <= todayYmd ? { ...i, paid: true, paidAt: i.due, auto: true } : i)) };
}

// Risk rule: a customer with a late installment, or with more than MAX_GRACES grace requests across
// their last RECENT_ORDERS purchases, cannot use or subscribe to the card, and their limits drop to
// RESTRICTED_FACTOR of normal. Orders are kept newest first.
export const RECENT_ORDERS = 5;
export const MAX_GRACES = 2;
export const RESTRICTED_FACTOR = 0.5;

export function riskStatus(orders, todayYmd) {
  const graceInLast5 = orders.slice(0, RECENT_ORDERS).reduce((n, o) => n + (o.hardship?.length || 0), 0);
  const overdue = orders.reduce((n, o) => n + o.installments.filter((i) => instStatus(i, todayYmd) === 'overdue').length, 0);
  const reasons = [];
  if (overdue > 0) reasons.push('overdue');
  if (graceInLast5 > MAX_GRACES) reasons.push('graces');
  const restricted = reasons.length > 0;
  return { restricted, reasons, overdue, graceInLast5, limitFactor: restricted ? RESTRICTED_FACTOR : 1 };
}

// Restricted customers drop to half; otherwise the trust level can raise the limit.
export function effectiveLimits(orders, todayYmd, bonus = 0) {
  const risk = riskStatus(orders, todayYmd);
  const f = risk.restricted ? risk.limitFactor : trustLevel(orders, bonus).factor;
  return { short: fromH(Math.round(toH(LIMITS.short) * f)), long: fromH(Math.round(toH(LIMITS.long) * f)) };
}
