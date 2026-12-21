const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

export function dateAr(ymd, withYear = true) {
  if (!ymd) return '';
  const [y, m, d] = ymd.slice(0, 10).split('-').map(Number);
  return `${d} ${MONTHS[m - 1]}${withYear ? ' ' + y : ''}`;
}

export function stampAr(stamp) {
  if (!stamp) return '';
  const time = stamp.length > 10 ? stamp.slice(11, 16) : '';
  return dateAr(stamp) + (time ? ' · ' + time : '');
}

export { fmt } from './domain/money';

export const CONTRACT_NAME = { murabaha: 'مرابحة', payment_on_behalf: 'سداد عن العميل' };

export const STATUS = {
  paid: ['مدفوع', 'ok'],
  overdue: ['متأخر', 'bad'],
  due: ['مستحق اليوم', 'warn'],
  upcoming: ['قادم', 'mut'],
};
