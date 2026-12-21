import { toH, fromH } from './money.js';

// Store checkout QR: 'PLW1:' + JSON {m: merchant name, i: [[item name, unit price, qty], ...]}
const PREFIX = 'PLW1:';
const MAX = 2000;

export function encodeOrderQR(merchant, items) {
  return PREFIX + JSON.stringify({ m: merchant, i: items });
}

const fail = (error) => ({ ok: false, error });

export function parseOrderQR(text) {
  if (typeof text !== 'string' || !text.startsWith(PREFIX)) return fail('هذا الرمز ليس رمز دفع من Pay leeway');
  if (text.length > MAX) return fail('الرمز طويل جدًا');
  let data;
  try { data = JSON.parse(text.slice(PREFIX.length)); } catch { return fail('تعذّرت قراءة الرمز'); }
  if (!data || typeof data.m !== 'string' || !data.m.trim() || data.m.length > 80) return fail('اسم المتجر غير صالح');
  if (!Array.isArray(data.i) || data.i.length === 0 || data.i.length > 30) return fail('السلة فارغة أو غير صالحة');
  const items = [];
  let totalH = 0;
  for (const row of data.i) {
    if (!Array.isArray(row) || row.length !== 3) return fail('منتج غير صالح في السلة');
    const [name, price, qty] = row;
    if (typeof name !== 'string' || !name.trim() || name.length > 80) return fail('اسم منتج غير صالح');
    if (typeof price !== 'number' || !isFinite(price) || price <= 0 || price > 100000) return fail('سعر غير صالح');
    if (!Number.isInteger(qty) || qty < 1 || qty > 99) return fail('كمية غير صالحة');
    items.push([name.trim(), fromH(toH(price)), qty]);
    totalH += toH(price) * qty;
  }
  return { ok: true, merchant: data.m.trim(), items, total: fromH(totalH) };
}
