import { addMonths, onPayDay } from './dates.js';
import { toH, fromH } from './money.js';

export const PLANS = {
  p4: { id: 'p4', n: 4, markup: 0, contract: 'payment_on_behalf', kind: 'short', label: '4 دفعات', sub: 'بدون أي زيادة' },
  p6: { id: 'p6', n: 6, markup: 0.06, contract: 'murabaha', kind: 'long', label: '6 أشهر', sub: 'مرابحة بربح 6% معلوم من البداية' },
  p12: { id: 'p12', n: 12, markup: 0.12, contract: 'murabaha', kind: 'long', label: '12 شهرًا', sub: 'مرابحة بربح 12% معلوم من البداية' },
};

export const LIMITS = { short: 3000, long: 12000 };

export function grandTotal(total, planId) {
  const p = PLANS[planId];
  if (!p) throw new Error('unknown plan');
  return fromH(Math.round(toH(total) * (1 + p.markup)));
}

// Equal installments; the last one absorbs the rounding so the sum is exact.
// The first installment is paid at purchase; with a salary day (1-28) the rest fall on that day.
export function buildSchedule(total, planId, start, payDay) {
  const p = PLANS[planId];
  const grand = grandTotal(total, planId);
  const g = toH(grand);
  const each = Math.round(g / p.n);
  const installments = [];
  for (let i = 0; i < p.n; i++) {
    const amountH = i < p.n - 1 ? each : g - each * (p.n - 1);
    const base = addMonths(start, i);
    installments.push({ due: i > 0 && payDay ? onPayDay(base, payDay) : base, amount: fromH(amountH), paid: i === 0, paidAt: i === 0 ? start : null });
  }
  return { grand, installments };
}
