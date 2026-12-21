// Money is kept in riyals; arithmetic goes through halalas (integers) to avoid float drift.

export const toH = (riyals) => Math.round(riyals * 100);
export const fromH = (halalas) => halalas / 100;
export const round2 = (x) => fromH(toH(x));

// The Saudi riyal sign (U+20C1). Screens draw it with the bundled riyal font.
export const RIYAL = '\u20C1';

export function fmt(x) {
  const v = Number(x) || 0;
  return v.toLocaleString('en-US', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' ' + RIYAL;
}
