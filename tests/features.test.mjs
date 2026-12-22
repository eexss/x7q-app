import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createOrder, payNext, effectiveLimits } from '../src/domain/orders.js';
import { onPayDay, alignToPayDay, monthlyLoad, affordability, AFFORD_WARN, AFFORD_BLOCK, trustLevel, LEVELS, roundUp, jamiyaSchedule, groupPrice } from '../src/domain/features.js';

const sum = (a) => Math.round(a.reduce((s, x) => s + x.amount, 0) * 100) / 100;
const order = (total, planId, day, payDay) => createOrder({ merchant: 'م', items: [['x', total, 1]], total, planId, now: day, payDay });

test('salary day: installments after the first fall on the chosen day', () => {
  assert.equal(onPayDay('2027-01-21', 27), '2027-01-27');
  assert.equal(onPayDay('2027-01-28', 27), '2027-02-27', 'never earlier than the original date');
  const o = order(400, 'p4', '2026-12-21', 27);
  assert.deepEqual(o.installments.map((i) => i.due), ['2026-12-21', '2027-01-27', '2027-02-27', '2027-03-27']);
  assert.equal(sum(o.installments), 400);
});

test('aligning existing orders to salary day only moves unpaid dates later, amounts unchanged', () => {
  const o = order(1310, 'p6', '2026-12-21');
  const a = alignToPayDay(o, 5);
  assert.equal(a.installments[0].due, '2026-12-21');
  assert.deepEqual(a.installments.slice(1).map((i) => i.due), ['2027-02-05', '2027-03-05', '2027-04-05', '2027-05-05', '2027-06-05']);
  assert.equal(a.installments.every((x, i) => x.amount === o.installments[i].amount && x.due >= o.installments[i].due), true);
});

test('affordability: monthly installments against income', () => {
  assert.deepEqual([AFFORD_WARN, AFFORD_BLOCK], [0.2, 0.33]);
  const o = order(4000, 'p6', '2026-12-21');            // 706.67 a month
  assert.equal(monthlyLoad([o]), 706.67);
  assert.equal(affordability([o], 10000, 500).level, 'ok');      // 12.1%
  assert.equal(affordability([o], 10000, 1400).level, 'warn');   // 21.1%
  const b = affordability([o], 10000, 2700);                     // 34.1%
  assert.equal(b.level, 'block');
  assert.equal(b.ratio, 0.341);
  assert.equal(affordability([o], 0, 100).level, 'unknown');
});

test('trust ladder: on-time installments raise the level and the limit', () => {
  assert.deepEqual(LEVELS.map((l) => [l.min, l.factor]), [[0, 1], [4, 1.15], [10, 1.3], [20, 1.5]]);
  let o = order(400, 'p4', '2026-12-21');
  assert.equal(trustLevel([o], '2026-12-21').id, 'bronze');
  // four payments on their due dates across orders -> silver (paid on the day, so none count as early)
  const os = [1, 2].map(() => payNext(payNext(order(400, 'p4', '2026-12-21'), '2027-01-21'), '2027-02-21'));
  const t = trustLevel(os, '2027-02-21');
  assert.equal(t.onTime, 4);
  assert.equal(t.id, 'silver');
  assert.deepEqual(effectiveLimits(os, '2027-02-21'), { short: 3450, long: 13800 });
  // a late payment does not count
  const late = payNext(order(400, 'p4', '2026-12-21'), '2027-01-25');
  assert.equal(trustLevel([late], '2027-01-25').onTime, 0);
});

test('round-up for charity', () => {
  assert.equal(roundUp(136.03, 1), 0.97);
  assert.equal(roundUp(136, 1), 0);
  assert.equal(roundUp(136.03, 5), 3.97);
  assert.equal(roundUp(140, 10), 0);
  assert.equal(roundUp(141, 10), 9);
});

test('jamiya: each member pays the same as they receive', () => {
  const j = { amount: 1000, members: ['أنا', 'أحمد', 'سارة', 'خالد', 'نورة'], start: '2027-01-27', fee: 5 };
  const s = jamiyaSchedule(j);
  assert.equal(s.length, 5);
  assert.deepEqual(s.map((m) => m.date), ['2027-01-27', '2027-02-27', '2027-03-27', '2027-04-27', '2027-05-27']);
  assert.deepEqual(s.map((m) => m.receiver), j.members);
  assert.equal(s[0].pot, 5000);
  assert.equal(s.reduce((n, m) => n + m.contribution, 0), s[0].pot, 'what you pay in equals what you receive');
});

test('group price', () => {
  assert.equal(groupPrice(899, 15), 764.15);
});

test('trust bonus counts toward the level, and diamond gets the platinum card free', async () => {
  const { trustLevel, LEVEL_PERKS, cardPrice } = await import('../src/domain/features.js');
  assert.equal(trustLevel([], 0).id, 'bronze');
  const t = trustLevel([], 5);
  assert.equal(t.id, 'silver');
  assert.equal(t.toNext, 5);
  assert.equal(t.next.id, 'gold');
  assert.equal(trustLevel([], 20).id, 'diamond');
  assert.equal(trustLevel([], 20).next, null);
  assert.ok(LEVEL_PERKS.diamond.some((p) => p.includes('البلاتينية')));
  assert.equal(cardPrice({ price: 10 }, { id: 'diamond' }), 0);
  assert.equal(cardPrice({ price: 10 }, { id: 'gold' }), 10);
});

test('installments moved by a grace request do not count as on time on the trust ladder', async () => {
  const { createOrder, applyHardship, payNext } = await import('../src/domain/orders.js');
  const { trustLevel } = await import('../src/domain/features.js');
  let o = createOrder({ merchant: 'M', items: [], total: 400, planId: 'p4', now: '2026-01-10' });
  o = applyHardship(o, '2026-01-20', 'x');
  assert.ok(o.installments.slice(1).every((i) => i.graced), 'unpaid installments are marked');
  assert.ok(!o.installments[0].graced, 'the paid first installment is not marked');
  o = payNext(o, '2026-02-15'); // after the original date, before the new one
  assert.equal(trustLevel([o]).onTime, 0);
  let p = createOrder({ merchant: 'M', items: [], total: 400, planId: 'p4', now: '2026-01-10' });
  p = payNext(p, '2026-02-09'); // one day early: on time, not early
  assert.equal(trustLevel([p]).onTime, 1);
});

test('payment summary: paid vs remaining, next months, and each purchase', async () => {
  const { createOrder, payNext } = await import('../src/domain/orders.js');
  const { paymentSummary } = await import('../src/domain/features.js');
  let a = createOrder({ merchant: 'A', items: [], total: 400, planId: 'p4', now: '2026-01-10' }); // 100 x 4, first paid
  a = payNext(a, '2026-02-10');
  const b = createOrder({ merchant: 'B', items: [], total: 800, planId: 'p4', now: '2026-01-20' }); // 200 x 4
  const s = paymentSummary([a, b], '2026-02-15');
  assert.equal(s.paid, 400);        // 100 + 100 + 200
  assert.equal(s.remaining, 800);   // 200 + 600
  assert.equal(s.total, 1200);
  assert.equal(s.ratio, 0.333);
  assert.deepEqual(s.months.map((m) => [m.key, m.amount]), [['2026-02', 200], ['2026-03', 300], ['2026-04', 300]]);
  assert.equal(s.months.length, 3);
  assert.deepEqual(s.orders.map((o) => [o.merchant, o.paid, o.total]), [['A', 200, 400], ['B', 200, 800]]);
  assert.deepEqual(paymentSummary([], '2026-02-15'), { paid: 0, remaining: 0, total: 0, ratio: 0, months: [], orders: [] });
});

test('paid by month: what was paid in each of the last months, oldest first', async () => {
  const { createOrder, payNext } = await import('../src/domain/orders.js');
  const { paidByMonth } = await import('../src/domain/features.js');
  let a = createOrder({ merchant: 'A', items: [], total: 400, planId: 'p4', now: '2026-01-10' }); // 100 paid on 2026-01-10
  a = payNext(a, '2026-02-10');
  a = payNext(a, '2026-02-25');
  const b = createOrder({ merchant: 'B', items: [], total: 800, planId: 'p4', now: '2026-03-05' }); // 200 paid on 2026-03-05
  assert.deepEqual(paidByMonth([a, b]).map((m) => [m.key, m.amount]), [['2026-01', 100], ['2026-02', 200], ['2026-03', 200]]);
  assert.deepEqual(paidByMonth([]), []);
});

test('dueWithin lists unpaid installments of active orders by window, soonest first', async () => {
  const { dueWithin } = await import('../src/domain/features.js');
  const a = order(300, 'p4', '2026-12-01');   // next due 2027-01-01
  const b = order(600, 'p4', '2026-12-20');   // next due 2027-01-20
  const today = '2026-12-28';
  const w7 = dueWithin([a, b], today, 7);
  assert.equal(w7.length, 1);
  assert.equal(w7[0].orderId, a.id);
  assert.equal(w7[0].isNext, true);
  const w30 = dueWithin([b, a], today, 30);
  assert.deepEqual(w30.map((x) => x.due), ['2027-01-01', '2027-01-20']);
  const all = dueWithin([a, b], today, null);
  assert.equal(all.length, 6);                      // three left in each order
  assert.equal(all.filter((x) => x.isNext).length, 2); // only the first unpaid of each can be paid now
  // Overdue installments are always inside the window.
  assert.equal(dueWithin([a], '2027-02-15', 7)[0].due, '2027-01-01');
  // Fully paid orders are left out.
  const done = payNext(payNext(payNext(a, today), today), today);
  assert.equal(dueWithin([done], today, null).length, 0);
});

test('limit color falls by quarters of what is left; payment color rises as it nears the end', async () => {
  const { limitTone, payTone } = await import('../src/domain/features.js');
  assert.equal(limitTone(1000, 1000), 'green');
  assert.equal(limitTone(760, 1000), 'green');
  assert.equal(limitTone(750, 1000), 'yellow');
  assert.equal(limitTone(500, 1000), 'orange');
  assert.equal(limitTone(260, 1000), 'orange');
  assert.equal(limitTone(250, 1000), 'red');
  assert.equal(limitTone(0, 1000), 'red');
  assert.equal(limitTone(0, 0), 'red');
  assert.equal(payTone(0, 100), 'blue');
  assert.equal(payTone(39, 100), 'blue');
  assert.equal(payTone(40, 100), 'yellow');
  assert.equal(payTone(74, 100), 'yellow');
  assert.equal(payTone(75, 100), 'green');
  assert.equal(payTone(100, 100), 'green');
  assert.equal(payTone(0, 0), 'blue');
});

test('paying early speeds up the trust ladder: 3+ days before the due date counts twice', async () => {
  const { trustLevel, EARLY_DAYS } = await import('../src/domain/features.js');
  assert.equal(EARLY_DAYS, 3);
  const o = order(400, 'p4', '2026-12-01');            // due 2027-01-01, 02-01, 03-01
  const onDay = payNext(o, '2027-01-01');               // on the day: 1 point
  assert.equal(trustLevel([onDay]).onTime, 1);
  assert.equal(trustLevel([onDay]).early, 0);
  const early = payNext(o, '2026-12-29');               // 3 days before: 2 points
  assert.equal(trustLevel([early]).onTime, 2);
  assert.equal(trustLevel([early]).early, 1);
  const twoDays = payNext(o, '2026-12-30');             // 2 days before: on time only
  assert.equal(trustLevel([twoDays]).onTime, 1);
  const late = payNext(o, '2027-01-05');                // late: nothing
  assert.equal(trustLevel([late]).onTime, 0);
});
