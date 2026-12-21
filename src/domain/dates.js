// Local calendar dates as 'YYYY-MM-DD' strings (never toISOString, which is UTC).

const pad = (n) => String(n).padStart(2, '0');

export function ymd(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function today() {
  return ymd(new Date());
}

export function parseYmd(s) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

// Same day next month(s), clamped to the month's last day (Jan 31 + 1 → Feb 28/29).
export function addMonths(s, k) {
  const [y, m, d] = s.split('-').map(Number);
  const first = new Date(y, m - 1 + k, 1);
  const last = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  return ymd(new Date(first.getFullYear(), first.getMonth(), Math.min(d, last)));
}

export function nowStamp() {
  const d = new Date();
  return `${ymd(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

// The first date on or after `s` that falls on day `payDay` (1-28) of a month.
export function onPayDay(s, payDay) {
  const [y, m, d] = s.split('-').map(Number);
  const same = ymd(new Date(y, m - 1, payDay));
  return payDay >= d ? same : ymd(new Date(y, m, payDay));
}
