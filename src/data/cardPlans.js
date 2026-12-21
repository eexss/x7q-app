import { C } from '../theme';

// Card subscription plans (sample prices for the test app).
// The fee is fixed for the card's services and never depends on how much is bought or how long it is repaid.
export const CARD_PLANS = [
  { id: 'monthly', name: 'شهري', price: 10, per: 'شهريًا', note: 'ألغِ متى شئت' },
  { id: 'yearly', name: 'سنوي', price: 100, per: 'سنويًا', note: 'وفّر شهرين' },
];

export const CARD_PERKS = [
  ['storefront', C.blue, C.blueSoft, 'قسّط في أي محل', 'ادفع بالبطاقة في أي مكان وقسّط على 4 بلا زيادة'],
  ['logo-apple', '#111111', '#ECECEC', 'Apple Pay', 'أضفها إلى Apple Wallet وادفع بلمسة'],
  ['snow', '#0E7490', '#DDF3F8', 'تحكّم كامل', 'جمّد البطاقة أو أوقف الدفع الإلكتروني في أي وقت'],
  ['headset', '#7A3FC2', '#F1E7FD', 'دعم بأولوية', 'فريق خاص لمشتركي البطاقة'],
];
