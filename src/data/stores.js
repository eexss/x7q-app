// Sample partner stores for the test app. Names and prices are made up.

export const CATEGORIES = [
  { id: 'all', name: 'الكل', icon: 'apps', fg: '#1C7ED6', bg: '#E2EEFA' },
  { id: 'tech', name: 'إلكترونيات', icon: 'phone-portrait', fg: '#1C7ED6', bg: '#E2EEFA' },
  { id: 'fashion', name: 'أزياء', icon: 'shirt', fg: '#B4235A', bg: '#FCE6EE' },
  { id: 'home', name: 'المنزل', icon: 'home', fg: '#15784A', bg: '#E1F3E8' },
  { id: 'beauty', name: 'عطور وتجميل', icon: 'flower', fg: '#7A3FC2', bg: '#F1E7FD' },
  { id: 'sport', name: 'رياضة', icon: 'bicycle', fg: '#B35A00', bg: '#FFF0DA' },
];

export const STORES = [
  {
    id: 'tech-plus', name: 'تقنية بلس', cat: 'tech', tagline: 'أجهزة وإكسسوارات', offer: 'شحن مجاني',
    products: [
      { id: 'p1', name: 'سماعات لاسلكية', price: 650, icon: 'headset' },
      { id: 'p2', name: 'جهاز لوحي 11 إنش', price: 1899, icon: 'tablet-portrait' },
      { id: 'p3', name: 'ساعة ذكية', price: 899, icon: 'watch' },
      { id: 'p4', name: 'شاحن سريع', price: 120, icon: 'flash' },
    ],
  },
  {
    id: 'smart-home', name: 'البيت الذكي', cat: 'tech', tagline: 'أجهزة منزلية ذكية', offer: 'خصم 10%',
    products: [
      { id: 'p1', name: 'مكنسة روبوت', price: 1450, icon: 'disc' },
      { id: 'p2', name: 'كاميرا مراقبة', price: 320, icon: 'videocam' },
      { id: 'p3', name: 'سماعة منزلية', price: 540, icon: 'radio' },
    ],
  },
  {
    id: 'anaqa', name: 'أناقة', cat: 'fashion', tagline: 'أزياء رجالية ونسائية', offer: 'تشكيلة الشتاء',
    products: [
      { id: 'p1', name: 'حقيبة جلد', price: 420, icon: 'bag' },
      { id: 'p2', name: 'حذاء رياضي', price: 380, icon: 'footsteps' },
      { id: 'p3', name: 'ساعة كلاسيكية', price: 890, icon: 'time' },
      { id: 'p4', name: 'نظارة شمسية', price: 260, icon: 'glasses' },
    ],
  },
  {
    id: 'bayt', name: 'بيت الدار', cat: 'home', tagline: 'أثاث وديكور', offer: 'توصيل خلال يومين',
    products: [
      { id: 'p1', name: 'طقم أواني', price: 540, icon: 'restaurant' },
      { id: 'p2', name: 'مصباح أرضي', price: 310, icon: 'bulb' },
      { id: 'p3', name: 'سجادة', price: 760, icon: 'grid' },
      { id: 'p4', name: 'كنب ثلاثي', price: 3200, icon: 'bed' },
    ],
  },
  {
    id: 'oud', name: 'دار العود', cat: 'beauty', tagline: 'عطور ودهن عود', offer: 'هدية مع كل طلب',
    products: [
      { id: 'p1', name: 'دهن عود 12 مل', price: 450, icon: 'water' },
      { id: 'p2', name: 'عطر فرنسي', price: 380, icon: 'flask' },
      { id: 'p3', name: 'مبخرة كهربائية', price: 220, icon: 'flame' },
    ],
  },
  {
    id: 'sport-zone', name: 'منطقة الرياضة', cat: 'sport', tagline: 'معدات ولياقة', offer: 'جديد',
    products: [
      { id: 'p1', name: 'دراجة رياضية', price: 1750, icon: 'bicycle' },
      { id: 'p2', name: 'جهاز مشي', price: 2400, icon: 'walk' },
      { id: 'p3', name: 'حقيبة رياضية', price: 190, icon: 'fitness' },
    ],
  },
];

export const catOf = (id) => CATEGORIES.find((c) => c.id === id) || CATEGORIES[0];
export const storeById = (id) => STORES.find((s) => s.id === id);

// Limited-time deals; `ends` is the time of day (ms after midnight) the countdown runs to.
export const DEALS = [
  { store: 'tech-plus', product: 'p3', off: 20, ends: 23.5 * 36e5 },
  { store: 'anaqa', product: 'p1', off: 15, ends: 22 * 36e5 },
  { store: 'oud', product: 'p1', off: 25, ends: 23.9 * 36e5 },
  { store: 'sport-zone', product: 'p1', off: 10, ends: 21 * 36e5 },
];

// Group-buying deals: the discount applies once `target` people have joined.
export const GROUP_DEALS = [
  { id: 'g1', store: 'tech-plus', product: 'p3', off: 15, target: 5 },
  { id: 'g2', store: 'bayt', product: 'p4', off: 12, target: 4 },
  { id: 'g3', store: 'sport-zone', product: 'p2', off: 18, target: 6 },
];
