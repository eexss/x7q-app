import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addMonths } from '../src/domain/dates.js';
import { PLANS, LIMITS, buildSchedule } from '../src/domain/plans.js';
import { createOrder, outstanding, checkEligibility, payNext, payAll, applyHardship, instStatus, remaining, noteStatus, GRACE_MONTHS, autoPayDue, riskStatus, effectiveLimits } from '../src/domain/orders.js';
import { parseOrderQR, encodeOrderQR } from '../src/domain/qr.js';

const sum = (a) => Math.round(a.reduce((s, x) => s + x.amount, 0) * 100) / 100;

test('plans match the spec', () => {
  assert.deepEqual([PLANS.p4.n, PLANS.p4.markup, PLANS.p4.contract], [4, 0, 'payment_on_behalf']);
  assert.deepEqual([PLANS.p6.n, PLANS.p6.markup, PLANS.p6.contract], [6, 0.06, 'murabaha']);
  assert.deepEqual([PLANS.p12.n, PLANS.p12.markup, PLANS.p12.contract], [12, 0.12, 'murabaha']);
  assert.deepEqual(LIMITS, { short: 3000, long: 12000 });
});

test('schedule sums exactly to the grand total', () => {
  const s = buildSchedule(1310, 'p6', '2026-12-21');
  assert.equal(s.grand, 1388.6);
  assert.equal(sum(s.installments), 1388.6);
  assert.equal(s.installments.length, 6);
  const t = buildSchedule(100, 'p12', '2026-12-21');
  assert.equal(sum(t.installments), t.grand);
  const u = buildSchedule(999.99, 'p4', '2026-12-21');
  assert.equal(u.grand, 999.99);
  assert.equal(sum(u.installments), 999.99);
});

test('first installment is paid at purchase, then monthly', () => {
  const s = buildSchedule(400, 'p4', '2026-12-21');
  assert.equal(s.installments[0].paid, true);
  assert.equal(s.installments[0].paidAt, '2026-12-21');
  assert.deepEqual(s.installments.map((i) => i.due), ['2026-12-21', '2027-01-21', '2027-02-21', '2027-03-21']);
  assert.equal(s.installments.slice(1).every((i) => !i.paid), true);
});

test('month-end dates clamp', () => {
  assert.equal(addMonths('2027-01-31', 1), '2027-02-28');
  assert.equal(addMonths('2028-01-31', 1), '2028-02-29');
  assert.equal(addMonths('2026-12-31', 2), '2027-02-28');
  const s = buildSchedule(400, 'p4', '2027-01-31');
  assert.deepEqual(s.installments.map((i) => i.due), ['2027-01-31', '2027-02-28', '2027-03-31', '2027-04-30']);
});

test('contract steps include signing the promissory note', () => {
  const m = createOrder({ merchant: 'متجر', items: [['جهاز', 1310, 1]], total: 1310, planId: 'p6', now: '2026-12-21' });
  assert.deepEqual(m.contractLog.map((x) => x.step), ['promise', 'purchase', 'possession', 'sale', 'note', 'shipping']);
  const q = createOrder({ merchant: 'متجر', items: [['حقيبة', 400, 1]], total: 400, planId: 'p4', now: '2026-12-21' });
  assert.deepEqual(q.contractLog.map((x) => x.step), ['request', 'paid_merchant', 'note']);
  assert.ok(m.id && m.id !== q.id);
});

test('promissory note equals the debt only, and closes when fully paid', () => {
  const o = createOrder({ merchant: 'م', items: [['x', 1310, 1]], total: 1310, planId: 'p6', now: '2026-12-21' });
  assert.equal(o.note.amount, remaining(o));          // what is owed after the first payment, nothing more
  assert.equal(o.note.amount, 1157.17);
  assert.match(o.note.id, /^N/);
  assert.equal(noteStatus(o), 'active');
  assert.equal(noteStatus(payNext(o, '2027-01-21')), 'active');
  assert.equal(noteStatus(payAll(o, '2027-01-21')), 'closed');
  assert.equal(applyHardship(o, '2027-01-01').note.amount, o.note.amount);
});

test('eligibility uses outstanding against the right limit', () => {
  const big = createOrder({ merchant: 'م', items: [['x', 3866.67, 1]], total: 3866.67, planId: 'p4', now: '2026-12-21' });
  assert.equal(outstanding([big], 'short'), 2900);
  assert.equal(checkEligibility([big], 200, 'p4').ok, false);
  assert.equal(checkEligibility([big], 100, 'p4').ok, true);
  assert.equal(checkEligibility([big], 5000, 'p6').ok, true);
  // Only what stays owed after the first payment counts against the limit.
  assert.equal(checkEligibility([], 11400, 'p12').ok, true);  // 12768 - 1064 = 11704 <= 12000
  assert.equal(checkEligibility([], 12000, 'p12').ok, false); // 13440 - 1120 = 12320 > 12000
  assert.equal(checkEligibility([], 0, 'p4').ok, false);
});

test('payNext pays only the first unpaid; payAll pays the rest', () => {
  const o = createOrder({ merchant: 'م', items: [['x', 400, 1]], total: 400, planId: 'p4', now: '2026-12-21' });
  const a = payNext(o, '2026-12-25');
  assert.deepEqual(a.installments.map((i) => i.paid), [true, true, false, false]);
  assert.equal(a.installments[1].paidAt, '2026-12-25');
  assert.equal(o.installments[1].paid, false, 'original not mutated');
  const b = payAll(a, '2026-12-26');
  assert.equal(b.installments.every((i) => i.paid), true);
  assert.equal(outstanding([b], 'short'), 0);
});

test('hardship grace is one month, moves unpaid dates only and never changes amounts', () => {
  assert.equal(GRACE_MONTHS, 1);
  const o = payNext(createOrder({ merchant: 'م', items: [['x', 1310, 1]], total: 1310, planId: 'p6', now: '2026-12-21' }), '2027-01-20');
  const h = applyHardship(o, '2027-02-01', 'ظرف صحي');
  assert.equal(h.grand, o.grand);
  assert.equal(sum(h.installments), sum(o.installments));
  assert.deepEqual(h.installments.slice(0, 2), o.installments.slice(0, 2));
  assert.equal(h.installments[2].due, addMonths(o.installments[2].due, 1));
  assert.equal(h.installments.every((x, i) => x.amount === o.installments[i].amount), true);
  assert.deepEqual(h.hardship, [{ at: '2027-02-01', months: 1, reason: 'ظرف صحي' }]);
});

test('installment status', () => {
  assert.equal(instStatus({ due: '2027-01-01', paid: true }, '2027-02-01'), 'paid');
  assert.equal(instStatus({ due: '2027-01-01', paid: false }, '2027-02-01'), 'overdue');
  assert.equal(instStatus({ due: '2027-02-01', paid: false }, '2027-02-01'), 'due');
  assert.equal(instStatus({ due: '2027-03-01', paid: false }, '2027-02-01'), 'upcoming');
});

test('QR parsing rejects junk and accepts PLW1', () => {
  for (const bad of ['hello', 'PLW1:{bad', 'PLW1:{"m":"x","i":[]}', 'PLW1:{"m":"x","i":[["a",-5,1]]}', 'PLW1:{"m":"x","i":[["a",5,0]]}', '', null, 'PLW1:' + 'x'.repeat(5000)]) {
    const r = parseOrderQR(bad);
    assert.equal(r.ok, false, String(bad).slice(0, 30));
    assert.equal(typeof r.error, 'string');
  }
  const text = encodeOrderQR('تقنية بلس', [['سماعات', 650, 1], ['شاحن', 120, 2]]);
  const r = parseOrderQR(text);
  assert.equal(r.ok, true);
  assert.equal(r.merchant, 'تقنية بلس');
  assert.equal(r.total, 890);
  assert.equal(r.items.length, 2);
});

test('auto-pay pays what is due or late, never what is upcoming', () => {
  const o = createOrder({ merchant: 'م', items: [['x', 400, 1]], total: 400, planId: 'p4', now: '2026-12-21' });
  assert.equal(autoPayDue(o, '2027-01-20'), o, 'nothing due yet: same order back');
  const a = autoPayDue(o, '2027-02-21');
  assert.deepEqual(a.installments.map((i) => i.paid), [true, true, true, false]);
  assert.deepEqual(a.installments.slice(1, 3).map((i) => [i.paidAt, i.auto]), [['2027-01-21', true], ['2027-02-21', true]]);
  assert.equal(a.installments[0].auto, undefined, 'the checkout payment is not marked automatic');
});

const mk = (n, day) => createOrder({ merchant: 'م' + n, items: [['x', 100, 1]], total: 100, planId: 'p4', now: day });

test('more than two grace requests in the last 5 purchases restricts the customer and halves the limit', () => {
  const day = '2026-12-01';
  const five = [1, 2, 3, 4, 5].map((n) => mk(n, day));           // newest first, like the store keeps them
  const two = five.map((o, i) => (i < 2 ? applyHardship(o, day) : o));
  assert.equal(riskStatus(two, day).restricted, false);
  assert.equal(riskStatus(two, day).graceInLast5, 2);
  const three = five.map((o, i) => (i < 3 ? applyHardship(o, day) : o));
  const r = riskStatus(three, day);
  assert.equal(r.restricted, true);
  assert.equal(r.graceInLast5, 3);
  assert.deepEqual(effectiveLimits(three, day), { short: 1500, long: 6000 });
  assert.deepEqual(effectiveLimits(two, day), { short: 3000, long: 12000 });
});

test('graces older than the last 5 purchases do not count', () => {
  const day = '2026-12-01';
  const old = [6, 7, 8].map((n) => applyHardship(mk(n, day), day));
  const recent = [1, 2, 3, 4, 5].map((n) => mk(n, day));
  assert.equal(riskStatus([...recent, ...old], day).restricted, false);
});

test('a late installment restricts the customer until it is paid', () => {
  const o = mk(1, '2026-12-01');
  assert.equal(riskStatus([o], '2027-01-01').restricted, false);   // due today, not late
  const late = riskStatus([o], '2027-01-02');
  assert.equal(late.restricted, true);
  assert.equal(late.overdue, 1);
  assert.equal(riskStatus([payNext(o, '2027-01-02')], '2027-01-02').restricted, false);
});

test('eligibility uses the reduced limit when a date is given', () => {
  const day = '2026-12-01';
  const three = [1, 2, 3, 4, 5].map((n, i) => (i < 3 ? applyHardship(mk(n, day), day) : mk(n, day)));
  // 5 orders of 100 on p4 leave 375 owed; reduced short limit 1500 -> 1125 available
  assert.equal(checkEligibility(three, 1600, 'p4').ok, true);        // without a date: full limit
  assert.equal(checkEligibility(three, 1600, 'p4', day).ok, false);  // 1200 owed > 1125
});

import { fmt, RIYAL } from '../src/domain/money.js';
test('amounts carry the Saudi riyal sign (U+20C1)', () => {
  assert.equal(RIYAL, '\u20C1');
  assert.equal(fmt(21.2), '21.20 \u20C1');
  assert.equal(fmt(14530.2), '14,530.20 \u20C1');
  assert.equal(fmt(0), '0 \u20C1');
});

import { dueInfo, isEnforced, NOTE_GRACE_DAYS, REMIND_DAYS, LATE_AFTER_HOURS } from '../src/domain/orders.js';
const at = (ymd, h = 12, min = 0) => { const [y, m, d] = ymd.split('-').map(Number); return new Date(y, m - 1, d, h, min).getTime(); };

test('due reminders at 5, 2 and 1 days; late an hour after the due day ends; note after a 3-day grace', () => {
  assert.deepEqual(REMIND_DAYS, [5, 2, 1]);
  assert.equal(LATE_AFTER_HOURS, 1);
  assert.equal(NOTE_GRACE_DAYS, 3);
  const inst = { due: '2027-01-22', amount: 100, paid: false };
  assert.equal(dueInfo(inst, at('2027-01-10')).stage, 'upcoming');
  assert.equal(dueInfo(inst, at('2027-01-10')).daysLeft, 12);
  assert.equal(dueInfo(inst, at('2027-01-17')).stage, 'remind5');
  assert.equal(dueInfo(inst, at('2027-01-20')).stage, 'remind2');
  assert.equal(dueInfo(inst, at('2027-01-21')).stage, 'remind1');
  assert.equal(dueInfo(inst, at('2027-01-22')).stage, 'due');           // the due day itself
  assert.equal(dueInfo(inst, at('2027-01-23', 0, 30)).stage, 'due');    // within the hour after the day ends
  const late = dueInfo(inst, at('2027-01-23', 2));
  assert.equal(late.stage, 'late');
  assert.equal(new Date(late.noteAt).getDate(), 26);                   // midnight, 3 full days after the due day ends
  assert.equal(dueInfo(inst, at('2027-01-25', 23)).stage, 'late');
  assert.equal(dueInfo(inst, at('2027-01-26', 1)).stage, 'enforced');
  assert.equal(dueInfo({ ...inst, paid: true }, at('2027-02-01')).stage, 'paid');
});

test('the note applies to the whole purchase only after the grace, and a grace request moves the dates', () => {
  let o = createOrder({ merchant: 'M', items: [], total: 400, planId: 'p4', now: '2026-12-22' }); // next due 2027-01-22
  assert.equal(isEnforced(o, at('2027-01-24')), false);
  assert.equal(isEnforced(o, at('2027-01-27')), true);
  o = applyHardship(o, '2027-01-24', 'x');                              // asked for a grace in time
  assert.equal(isEnforced(o, at('2027-01-27')), false);
  assert.equal(isEnforced(payAll(createOrder({ merchant: 'M', items: [], total: 400, planId: 'p4', now: '2026-12-22' }), '2027-01-01'), at('2027-03-01')), false);
});

import { graceLimit, canAskGrace } from '../src/domain/orders.js';
test('a grace can be asked once per purchase, twice on a 12-month plan', () => {
  const o4 = createOrder({ merchant: 'M', items: [], total: 400, planId: 'p4', now: '2026-12-22' });
  const o12 = createOrder({ merchant: 'M', items: [], total: 4000, planId: 'p12', now: '2026-12-22' });
  assert.equal(graceLimit(o4), 1);
  assert.equal(graceLimit(o12), 2);
  assert.equal(canAskGrace(o4), true);
  const g4 = applyHardship(o4, '2027-01-20');
  assert.equal(canAskGrace(g4), false);
  const g12 = applyHardship(o12, '2027-01-20');
  assert.equal(canAskGrace(g12), true);
  assert.equal(canAskGrace(applyHardship(g12, '2027-03-20')), false);
});
