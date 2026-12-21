import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addMonths } from '../src/domain/dates.js';
import { PLANS, LIMITS, buildSchedule } from '../src/domain/plans.js';
import { createOrder, outstanding, checkEligibility, payNext, payAll, applyHardship, instStatus } from '../src/domain/orders.js';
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

test('murabaha order logs five contract steps, p4 logs two', () => {
  const m = createOrder({ merchant: 'متجر', items: [['جهاز', 1310, 1]], total: 1310, planId: 'p6', now: '2026-12-21' });
  assert.deepEqual(m.contractLog.map((x) => x.step), ['promise', 'purchase', 'possession', 'sale', 'shipping']);
  const q = createOrder({ merchant: 'متجر', items: [['حقيبة', 400, 1]], total: 400, planId: 'p4', now: '2026-12-21' });
  assert.deepEqual(q.contractLog.map((x) => x.step), ['request', 'paid_merchant']);
  assert.ok(m.id && m.id !== q.id);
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

test('hardship moves unpaid dates only and never changes amounts', () => {
  const o = payNext(createOrder({ merchant: 'م', items: [['x', 1310, 1]], total: 1310, planId: 'p6', now: '2026-12-21' }), '2027-01-20');
  const h = applyHardship(o, 2, '2027-02-01');
  assert.equal(h.grand, o.grand);
  assert.equal(sum(h.installments), sum(o.installments));
  assert.deepEqual(h.installments.slice(0, 2), o.installments.slice(0, 2));
  assert.equal(h.installments[2].due, addMonths(o.installments[2].due, 2));
  assert.equal(h.installments.every((x, i) => x.amount === o.installments[i].amount), true);
  assert.equal(h.hardship.length, 1);
  assert.throws(() => applyHardship(o, 4, '2027-02-01'));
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
