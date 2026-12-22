// Arabic / English. Arabic is the source language; English comes from this dictionary.
// Text is translated where it is drawn (the T component), so screens keep writing Arabic.
// Keys with {x} are patterns: each {x} matches any text and is translated in turn.
import { createContext, useContext } from 'react';

let current = 'ar';
export const setLang = (l) => { current = l === 'en' ? 'en' : 'ar'; };
export const getLang = () => current;
export const isEn = () => current === 'en';
export const LangContext = createContext('ar');
export const useLang = () => useContext(LangContext);

// Direction helpers for layouts written right-to-left.
export const ROWDIR = () => (isEn() ? 'row' : 'row-reverse');
export const TALIGN = () => (isEn() ? 'left' : 'right');
export const WDIR = () => (isEn() ? 'ltr' : 'rtl');
export const START = () => (isEn() ? 'flex-start' : 'flex-end'); // where text starts in a column
export const CHEV = () => (isEn() ? 'chevron-forward' : 'chevron-back'); // "open" arrow
export const BACKCHEV = () => (isEn() ? 'chevron-back' : 'chevron-forward');

const EN = {
  // Navigation and common
  'الرئيسية': 'Home', 'حسابي': 'Account', 'أقساطي': 'Payments', 'امسح': 'Scan', 'تسوّق': 'Shop', 'رجوع': 'Back',
  'التالي': 'Next', 'تم': 'Done', 'إلغاء': 'Cancel', 'متابعة': 'Continue', 'حذف': 'Delete', 'إزالة': 'Remove', 'إضافة': 'Add',
  'تراجع': 'Keep it', 'لاحقًا': 'Later', 'ابدأ': 'Get started', 'ادفع': 'Pay', 'ادفع الآن': 'Pay now', 'ر.س': 'SAR',
  'شهريًا': 'monthly', '{x} شهريًا': '{x} / month', 'سنويًا': 'yearly', 'شهري': 'Monthly', 'سنوي': 'Yearly', 'من': 'of', 'أنت': 'You',
  'لا يوجد': 'None', 'مدفوع': 'Paid', 'متأخر': 'Late', 'نشط': 'Active', 'مكتمل': 'Completed', 'مُمهل': 'Grace', 'قادم': 'Upcoming',
  'سارية': 'Active', 'ساري': 'Active', 'مُلغى': 'Cancelled', 'متاح': 'Open', 'الكل': 'All', 'جديد': 'New', 'خصم': 'Save',
  'خصم {x}%': 'Save {x}%', 'منتج': 'item', 'منتجات': 'items', 'أشخاص': 'people', 'أشهر': 'months', 'ريال': 'riyal', 'ريالات': 'riyals',
  'دفع تجريبي — لا تُخصم أي أموال': 'Test payment — no money is charged',

  // Onboarding and lock
  'قسّط مشترياتك بما يُرضيك': 'Split your purchases the halal way',
  'بلا فوائد ولا غرامات تأخير': 'No interest, no late fees', 'المبلغ الذي توافق عليه اليوم لا يزيد ريالًا واحدًا.': 'The amount you agree to today never grows by a single riyal.',
  'عقود ظاهرة لك': 'Contracts you can see', 'ترى نوع العقد وخطواته مع كل عملية شراء.': 'You see the contract type and its steps with every purchase.',
  'مهلة للمعسر': 'Grace in hardship', 'إن تعسّرت تُمهل شهرًا بلا أي زيادة.': 'If you face hardship you get a month’s grace at no extra cost.',
  'نسخة تجريبية — لا تُستخدم فيها أموال أو بيانات حقيقية': 'Test version — no real money or data',
  'تسجيل الدخول عبر نفاذ': 'Sign in with Nafath', 'نتحقق من هويتك عبر النفاذ الوطني الموحد. في هذه النسخة التجريبية تتم محاكاة الخطوة فقط.': 'We verify your identity with Nafath (National Single Sign-On). In this test version the step is only simulated.',
  'الاسم': 'Name', 'مثال: محمد أحمد': 'e.g. Mohammed Ahmed', 'رقم الهوية أو الإقامة': 'National ID or Iqama number', 'متابعة إلى نفاذ': 'Continue to Nafath',
  'اكتب اسمك': 'Enter your name', 'رقم الهوية أو الإقامة 10 أرقام ويبدأ بـ 1 أو 2': 'The ID number is 10 digits and starts with 1 or 2',
  'افتح تطبيق نفاذ': 'Open the Nafath app', 'اختر الرقم الظاهر أدناه في تطبيق نفاذ لتأكيد دخولك': 'Pick the number below in the Nafath app to confirm your sign-in',
  'بانتظار موافقتك في نفاذ…': 'Waiting for your approval in Nafath…', 'محاكاة: اضغط الزر كأنك وافقت في نفاذ': 'Simulation: tap the button as if you approved in Nafath',
  'تمت الموافقة في نفاذ': 'Approved in Nafath', 'افتح Pay leeway': 'Unlock Pay leeway', 'فتح التطبيق': 'Unlock', 'أهلًا': 'Hello',
  'استخدم قفل جوالك لفتح التطبيق': 'Use your phone lock to open the app', 'لم يتم التحقق، حاول مرة أخرى': 'Not verified, please try again', 'استخدم رمز الجوال': 'Use phone passcode',

  // Home
  'القسط القادم': 'Next payment', 'لا أقساط عليك': 'Nothing due', 'امسح رمز الدفع في أي متجر شريك لتبدأ': 'Scan a payment code at any partner store to start',
  'امسح رمز الدفع': 'Scan to pay', 'من صفحة الدفع في المتجر': 'From the store’s checkout page', 'بطاقة Pay leeway': 'Pay leeway Card',
  'أضفها لـ Apple Wallet وقسّط مشترياتك من أي محل': 'Add it to Apple Wallet and split purchases anywhere', 'المتاح لك': 'Available to you',
  '4 دفعات بلا زيادة': '4 payments, no extra cost', 'مرابحة 6 و12 شهرًا': 'Murabaha 6 and 12 months', 'مشترياتك الحالية': 'Your current purchases',
  'عليك': 'You have', 'قسط متأخر — لا غرامات، وإن تعسّرت اضغط هنا لطلب مهلة شهر': 'late payment — no fees. If you’re in hardship, tap here for a month’s grace',
  'الجمعية': 'Jamiya', 'ادخار بلا فوائد': 'Save, no interest', 'شراء جماعي': 'Group buy', 'خصم للمجموعة': 'Group discount', 'الصدقة': 'Charity', 'قرّب قسطك': 'Round up',
  'بطاقتي': 'My card', 'إدارة البطاقة': 'Manage card',

  // Orders tab
  'نشطة': 'Active', 'مكتملة': 'Completed', 'أقرب دفعة': 'Next payment due', 'بعد {x} يوم': 'In {x} days', 'ادفع {x}': 'Pay {x}', 'الدفعة {x} من {x} · {x}': 'Payment {x} of {x} · {x}', '{x} · الدفعة {x} من {x} · {x}': '{x} · Payment {x} of {x} · {x}', 'خلال 7 أيام': 'Within 7 days', 'خلال 30 يومًا': 'Within 30 days', 'كل النشطة': 'All active', '{x} دفعة': '{x} payments', 'المجموع {x}': 'Total {x}', 'لا دفعات مستحقة في هذه المدة': 'Nothing due in this period', '{x} عملية نشطة': '{x} active purchases', 'لا عمليات نشطة': 'No active purchases', 'لا عمليات مكتملة بعد': 'No completed purchases yet', 'لا دفعات عليك': 'You have no payments', 'كل تفاصيل الطلب': 'All purchase details', 'الخطة': 'Plan', 'الإجمالي': 'Total', 'المدفوع': 'Paid', 'تُدفع بعد سداد الدفعة التي قبلها': 'Can be paid after the payment before it', 'ما دفعته كل شهر': 'Paid each month', 'المتاح': 'Available', 'مستخدم': 'used', 'الأشهر القادمة': 'Coming months',
  'سداد كل المستحقات {x}': 'Pay everything due {x}', 'سداد كل المتبقي {x}': 'Pay off everything {x}', 'المتبقي {x}': 'Remaining {x}',
  'حذف البيانات التجريبية والبدء من جديد': 'Delete test data and start over', 'احذف وابدأ من جديد': 'Delete and start over', 'حذف كل المشتريات والأقساط وإعدادات التجربة، والبدء من جديد بنفس حسابك؟': 'Delete all purchases, installments and test settings, and start over with the same account?',
  'تفاصيل الطلب': 'Purchase details',
  'أقساط متبقية': 'Installments left', 'التالي {x}': 'next {x}', '{x} · التالي {x}': '{x} · next {x}', '{x} من {x}': '{x} of {x}',
  'ادفع من': 'Pay from', 'ادفع ببصمة الوجه': 'Pay with Face ID', 'ادفع {x} ببصمة الوجه': 'Pay {x} with Face ID', 'المتبقي على هذا الطلب {x}': 'Left on this purchase {x}', 'اكتمل سداد هذا الطلب': 'This purchase is fully paid', 'دفعت مبكرًا: يُحسب هذا القسط مرتين في سلّم الثقة': 'Paid early: this installment counts twice on the trust ladder', 'ادفع مبكرًا لتترقّى أسرع: القسط المدفوع قبل موعده بثلاثة أيام يُحسب مرتين': 'Pay early to rank up faster: an installment paid 3 days before its date counts twice',
  'اختر البطاقة': 'Choose a card', 'تأكيد الدفع ببصمة الوجه · دفع تجريبي لا تُخصم فيه أموال': 'Confirmed with Face ID · test payment, no money is taken',
  'ادفع {x} بـ Apple Pay': 'Pay {x} with Apple Pay',
  'تذكير بالدفعة': 'Payment reminder',
  'دفعة «{x}» بقيمة {x} تُستحق غدًا': 'Your {x} payment of {x} is due tomorrow',
  'دفعة «{x}» بقيمة {x} تُستحق بعد {x} أيام': 'Your {x} payment of {x} is due in {x} days',
  'تأخرت دفعة': 'Payment late',
  'دفعة «{x}» متأخرة. سدّدها أو اطلب مهلة خلال {x} أيام قبل تطبيق السند لأمر': 'Your {x} payment is late. Pay it or ask for a grace within {x} days, before the promissory note applies',
  'آخر يوم في المهلة': 'Last day of grace',
  'اليوم آخر يوم لسداد دفعة «{x}» أو طلب مهلة قبل تطبيق السند لأمر': 'Today is the last day to pay your {x} payment or ask for a grace before the promissory note applies',
  'طُبّق السند لأمر': 'Promissory note applied',
  'متأخر · المهلة حتى {x}': 'Late · grace until {x}',
  'مستحق غدًا': 'Due tomorrow',
  'متبقي {x} أيام': '{x} days left',
  'متبقي {x} يوم': '{x} days left',
  'طُبّق السند لأمر على «{x}»': 'Promissory note applied to {x}',
  'انتهت مهلة {x} أيام بلا سداد أو طلب مهلة، فتوقف التقسيط وأصبح كامل المتبقي {x} مستحقًا دفعة واحدة. لا غرامات ولا زيادة.': 'The {x}-day grace ended with no payment or grace request, so installments stopped and the whole remaining {x} is due at once. No fees, no increase.',
  'تأخرت دفعة «{x}» ({x})': 'Your {x} payment ({x}) is late',
  'سدّدها أو اطلب مهلة قبل نهاية {x}. بعدها يُطبّق السند لأمر ويتوقف التقسيط، ويصبح كامل المتبقي {x} مستحقًا دفعة واحدة. لا غرامات تأخير.': 'Pay it or ask for a grace before the end of {x}. After that the promissory note applies, installments stop, and the whole remaining {x} is due at once. No late fees.',
  'اطلب مهلة شهر': 'Ask for a one-month grace',
  'تذكير: دفعة «{x}» بقيمة {x} تُستحق {x}.': 'Reminder: your {x} payment of {x} is due {x}.',
  'اليوم': 'today',
  'غدًا': 'tomorrow',
  'بعد {x} أيام': 'in {x} days',
  'طُبّق السند لأمر: توقف التقسيط، والمطلوب كامل المتبقي دفعة واحدة.': 'Promissory note applied: installments stopped; the whole rest is due at once.',
  'طُبّق السند لأمر: لا يمكن طلب مهلة': 'Promissory note applied: no grace possible',
  'المهل المستخدمة {x} من {x}': 'Graces used {x} of {x}',
  'طُبّق السند لأمر على هذا الطلب، ولا يمكن طلب مهلة له': 'The promissory note applies to this purchase; a grace cannot be requested',
  'استخدمت المهلة المتاحة لهذا الطلب ({x} من {x})': 'You have used the grace available for this purchase ({x} of {x})',
  'مرور يوم': 'Next day',
  'المتبقي عليك {x}': 'You owe {x}', 'الدفعات': 'Payments', 'الطلبات': 'Purchases', 'مستحق الآن': 'Due now', 'لا شيء مستحق اليوم': 'Nothing due today',
  'متأخر {x} يوم': '{x} days late', 'مستحق اليوم': 'Due today', '{x} يوم متبقي': '{x} days left', 'الحالية': 'Current', 'المكتملة': 'Completed',
  'لا توجد مشتريات حالية': 'No current purchases', 'لا توجد مشتريات مكتملة بعد': 'No completed purchases yet', 'تسوّق الآن': 'Shop now',
  'الدفعات القادمة': 'Upcoming payments', 'لا توجد دفعات قادمة': 'No upcoming payments', 'الدفعة': 'Payment', 'تأكيد سداد {x}': 'Confirm paying {x}',
  'تم سداد {x} لـ {x} (دفع تجريبي)': 'Paid {x} to {x} (test payment)', 'تم سداد {x} (دفع تجريبي)': 'Paid {x} (test payment)', '(عرض)': '(deal)',
  'الأولى': 'First', 'الثانية': 'Second', 'الثالثة': 'Third', 'الرابعة': 'Fourth', 'الخامسة': 'Fifth', 'السادسة': 'Sixth', 'السابعة': 'Seventh', 'الثامنة': 'Eighth',
  'التاسعة': 'Ninth', 'العاشرة': 'Tenth', 'الحادية عشرة': 'Eleventh', 'الثانية عشرة': 'Twelfth',

  // Shop
  'متاجر شريكة تقسّط معها مباشرة من التطبيق': 'Partner stores you can pay in installments right in the app', 'قسّط على 4 بلا أي زيادة': 'Split in 4, no extra cost',
  'اختر من المتاجر الشريكة، وادفع ربع المبلغ اليوم والباقي على 3 أشهر.': 'Pick from partner stores: pay a quarter today and the rest over 3 months.',
  'عروض': 'Deals', 'لفترة محدودة': 'Limited time', 'اشترِ وقسّط': 'Buy in installments', 'كلما اكتمل العدد زاد الخصم': 'Bigger group, better price',
  'اكتملت مجموعتك': 'Your group is full', 'مجموعتك: {x} من {x}': 'Your group: {x} of {x}', 'المتاجر الشريكة': 'Partner stores', 'متاجر وأسعار تجريبية': 'Sample stores and prices',
  'إلكترونيات': 'Electronics', 'أزياء': 'Fashion', 'المنزل': 'Home', 'عطور وتجميل': 'Fragrance & beauty', 'رياضة': 'Sport',
  'تقنية بلس': 'Tech Plus', 'أجهزة وإكسسوارات': 'Devices & accessories', 'شحن مجاني': 'Free shipping', 'سماعات لاسلكية': 'Wireless earbuds', 'شاحن سريع': 'Fast charger',
  'جهاز لوحي 11 إنش': '11-inch tablet', 'ساعة ذكية': 'Smartwatch', 'البيت الذكي': 'Smart Home', 'أجهزة منزلية ذكية': 'Smart home devices', 'خصم 10%': '10% off',
  'مكنسة روبوت': 'Robot vacuum', 'كاميرا مراقبة': 'Security camera', 'سماعة منزلية': 'Smart speaker', 'أناقة': 'Anaqa', 'أزياء رجالية ونسائية': 'Men’s and women’s fashion',
  'تشكيلة الشتاء': 'Winter collection', 'حقيبة جلد': 'Leather bag', 'حذاء رياضي': 'Sneakers', 'ساعة كلاسيكية': 'Classic watch', 'نظارة شمسية': 'Sunglasses',
  'بيت الدار': 'Bayt Al-Dar', 'أثاث وديكور': 'Furniture & decor', 'توصيل خلال يومين': '2-day delivery', 'طقم أواني': 'Cookware set', 'مصباح أرضي': 'Floor lamp',
  'سجادة': 'Rug', 'كنب ثلاثي': '3-seat sofa', 'دار العود': 'Dar Al-Oud', 'عطور ودهن عود': 'Perfume & oud oil', 'هدية مع كل طلب': 'Gift with every order',
  'دهن عود 12 مل': 'Oud oil 12 ml', 'عطر فرنسي': 'French perfume', 'مبخرة كهربائية': 'Electric incense burner', 'منطقة الرياضة': 'Sport Zone', 'معدات ولياقة': 'Gear & fitness',
  'دراجة رياضية': 'Exercise bike', 'جهاز مشي': 'Treadmill', 'حقيبة رياضية': 'Gym bag', 'قسّطها مع Pay leeway': 'Pay with Pay leeway', 'لم نجد هذا المتجر': 'Store not found',
  'أضف للسلة': 'Add to cart', 'منتجات وأسعار تجريبية': 'Sample products and prices', 'المتجر': 'Store',

  // Account
  'المعلومات الشخصية': 'Personal details', 'الاسم والجوال والبريد والعنوان والدخل': 'Name, phone, email, address and income', 'الحساب': 'Account',
  'الحد الائتماني': 'Spending limit', 'حدودك والمتاح منها وطلب الزيادة': 'Your limits, what’s left and raise requests', 'السندات لأمر': 'Promissory notes',
  '{x} سند ساري بإجمالي {x}': '{x} active notes totalling {x}', 'لا توجد سندات سارية': 'No active notes', 'مسح ودفع': 'Scan & pay', 'امسح رمز الدفع في المتجر': 'Scan the store’s payment code',
  'مزايا Pay leeway': 'Pay leeway features', 'سلّم الثقة': 'Trust ladder', 'باقي {x} قسط في موعده لـ{x}': '{x} more on-time payments to {x}', 'أعلى مستوى': 'Top level',
  'قسطك يوم راتبك': 'Pay on payday', 'أقساطك يوم {x} من كل شهر': 'Payments on day {x} of each month', 'اجعل أقساطك في يوم نزول راتبك': 'Line up payments with your salary day',
  'الجمعية الرقمية': 'Digital Jamiya', '{x} جمعية': '{x} jamiyas', 'ادّخر مع أهلك وأصدقائك بلا فوائد': 'Save with family and friends, no interest',
  'صدقة مع كل قسط': 'Charity round-up', 'مفعّلة · تصدّقت بـ {x}': 'On · you gave {x}', 'قرّب قسطك ويذهب الفرق صدقة': 'Round up each payment and give the difference',
  'أصدر بطاقتك وأضفها لـ Apple Wallet': 'Get your card and add it to Apple Wallet', 'طرق الدفع': 'Payment methods', 'البطاقات وApple Pay والطريقة الافتراضية': 'Cards, Apple Pay and your default',
  'الدفع التلقائي': 'Auto-pay', 'يُخصم القسط تلقائيًا في موعده': 'Each payment is charged on its due date', 'متوقف — تدفع كل قسط بنفسك': 'Off — you pay each one yourself',
  'سجل المدفوعات': 'Payment history', 'كل ما دفعته وتواريخه': 'Everything you’ve paid and when', 'الثقة والإعدادات': 'Trust & settings',
  'الهيئة الشرعية والضوابط': 'Sharia board & principles', 'القرارات والضوابط الشرعية': 'Rulings and Sharia principles', 'الشروط والأحكام': 'Terms & conditions',
  'اتفاقية الاستخدام وسياسة الخصوصية': 'User agreement and privacy policy', 'تذكير قبل موعد القسط': 'Payment reminders', 'قبل الموعد بثلاثة أيام': 'Three days before the due date',
  'قفل التطبيق الآن': 'Lock the app now', 'مركز المساعدة': 'Help center', '(محاكاة +{x} يومًا)': '(simulated +{x} days)', 'مرور شهر': 'Skip a month', 'العودة لليوم': 'Back to today',
  'تسجيل الخروج': 'Sign out', 'كمّل ملفك الشخصي': 'Complete your profile', 'تلقائية': 'Auto', 'أدوات التجربة': 'Test tools',
  'تسجيل الخروج يحذف بيانات التجربة من هذا الجوال': 'Signing out deletes the test data from this phone', 'الإصدار التجريبي 0.5 — لا أموال حقيقية': 'Test version 0.5 — no real money',
  'بطاقة Pay leeway البلاتينية': 'Pay leeway Platinum Card', 'بطاقة Pay leeway البلاتينية مجانًا': 'Free Pay leeway Platinum Card', 'مجانًا': 'Free', 'مجانًا — رتبة ماسي': 'Free — Diamond rank',
  'رتبتك ماسي: بطاقتك البلاتينية مجانًا بلا رسوم اشتراك.': 'You’re Diamond: your Platinum card is free, no subscription fee.',
  'أصحاب الرتبة الماسية في سلّم الثقة يحصلون على البطاقة البلاتينية مجانًا.': 'Diamond members on the trust ladder get the Platinum card free.',
  'البطاقة البلاتينية مجانًا لرتبتك الماسية': 'Your free Platinum card for Diamond rank', 'اشتراك {x} · قسّط في أي محل بلا زيادة': '{x} subscription · split anywhere, nothing added',
  'إصدار البطاقة البلاتينية': 'Issue the Platinum card', 'احصل على بطاقتك البلاتينية مجانًا': 'Get your free Platinum card', 'وصلت لأعلى رتبة': 'You’ve reached the top rank',
  'بطاقتك البلاتينية مجانًا بلا رسوم اشتراك، وحدّك أعلى بـ 50%.': 'Your Platinum card is free with no subscription fee, and your limit is 50% higher.',
  'الترقية إلى {x}': 'Upgrade to {x}', 'باقي {x} قسط تدفعه في موعده': '{x} more on-time payments to go', 'ستحصل على:': 'You’ll get:',
  '+5 أقساط في موعدها': '+5 on-time payments', 'إعادة الرتبة': 'Reset rank',
  'القادم {x}': 'Next {x}', 'تاريخ التطبيق الآن: {x}': 'App date now: {x}', 'رقم الهوية: {x}': 'ID number: {x}', 'مستخدم {x}': 'Used {x}', 'القسط {x} of {x} · {x}': 'Payment {x} of {x} · {x}', 'القسط {x} من {x} · {x}': 'Payment {x} of {x} · {x}',
  'المجموع المتبقي {x}': 'Total remaining {x}', 'أو 4 × {x}': 'or 4 × {x}', 'طلب {x} · {x} · {x}': 'Purchase {x} · {x} · {x}', 'الإجمالي {x} · {x}': 'Total {x} · {x}', 'عبر منصة نافذ (محاكاة) · {x}': 'Via Nafith (simulated) · {x}',
  'موثّق عبر نفاذ (محاكاة)': 'Verified with Nafath (simulated)', 'اللغة والمظهر': 'Language & appearance', 'المظهر': 'Appearance', 'فاتح': 'Light', 'داكن': 'Dark', 'تلقائي': 'Auto',
  'باقي:': 'Missing:', '. الملف الكامل يساعد على رفع حدّك.': '. A complete profile helps raise your limit.',
  'الدفعة {x}': '{x} payment', 'كل الدفعات المتبقية: {x}': 'All remaining: {x}', 'الملف الكامل يساعد على رفع حدّك.': 'A complete profile helps raise your limit.', 'الدخل': 'income', 'العنوان': 'address', 'البريد': 'email', 'المدينة': 'City', 'قطاع العمل': 'work sector',
  'رقم الجوال': 'Phone number', 'البريد الإلكتروني': 'Email', 'المدينة': 'City', 'العنوان الوطني': 'National address', 'بيانات الدخل': 'Income details', 'طريقة دفع': 'Payment method',
  'سندات سارية': 'Active notes', 'الدفع التلقائي مفعّل': 'Auto-pay on', 'الدفع التلقائي متوقف': 'Auto-pay off', 'اللغة': 'Language', 'العربية': 'العربية', 'English': 'English',
  'Arabic / English': 'Arabic / English',

  // Profile
  'تم حفظ التعديلات': 'Changes saved', 'الملف الشخصي': 'Profile', 'بياناتك تُستخدم للتواصل والشحن فقط': 'Your details are used only for contact and delivery',
  'مثال: الرياض': 'e.g. Riyadh', 'العنوان الوطني (للشحن)': 'National address (for delivery)', 'رقم المبنى، الشارع، الحي، الرمز البريدي': 'Building no., street, district, postal code',
  'حكومي': 'Government', 'خاص': 'Private', 'عسكري': 'Military', 'متقاعد': 'Retired', 'أعمال حرة': 'Self-employed', 'الدخل الشهري (\u20C1)': 'Monthly income (\u20C1)', 'مثال: 9000': 'e.g. 9000',
  'حفظ التعديلات': 'Save changes', 'مأخوذ من نفاذ ولا يمكن تعديله': 'From Nafath — can’t be edited', 'رقم الهوية': 'ID number',
  'تساعدنا على تحديد حد يناسب قدرتك على السداد. في النسخة الحقيقية يُتحقق منها إلكترونيًا.': 'Helps us set a limit you can comfortably repay. In the real version it’s verified electronically.',

  // Limit
  'سجلك الائتماني': 'Your credit record', 'من الشركة السعودية للمعلومات الائتمانية (سمة)': 'From SIMAH, the Saudi credit bureau', 'دخلك والتزاماتك': 'Your income and commitments',
  'حتى لا تتجاوز أقساطك قدرتك على السداد': 'So payments stay within what you can afford', 'التزامك بالسداد معنا': 'Your repayment record with us',
  'السداد في الموعد يرفع حدك مع الوقت': 'Paying on time raises your limit over time', 'سداد عن العميل': 'Payment on your behalf', 'بيع بربح معلوم': 'Sale at a known profit',
  '(خُفّض من {x})': '(reduced from {x})', 'المهل والتأخير': 'Grace requests and late payments', 'طلب زيادة الحد': 'Request a higher limit', 'المتاح لك الآن': 'Available now',
  'أكثر من مهلتين في آخر 5 مشتريات، أو قسط متأخر، يخفض الحد إلى النصف ويوقف البطاقة مؤقتًا': 'More than two grace requests in your last 5 purchases, or a late payment, halves your limit and pauses the card for a while',
  'كيف يُحدَّد حدّك؟': 'How is your limit set?', 'استلمنا طلبك. في النسخة الحقيقية يُراجع بعد تقييم جدارتك الائتمانية.': 'Request received. In the real version it’s reviewed after a credit assessment.',
  'الحدود في هذه النسخة ثابتة للتجربة': 'Limits are fixed in this test version',

  // Notes
  'إجمالي قيمتها': 'Total value', 'ملغاة بعد السداد': 'Cancelled after payment', 'مُلغى بعد السداد': 'Cancelled after payment', 'لا توجد سندات بعد': 'No notes yet', 'سند': 'Note',
  'قيمة السند': 'Note value', 'المتبقي من الدين': 'Debt remaining', 'سند رقم': 'Note no.',
  'كل شراء بالتقسيط يُوثَّق بسند لأمر إلكتروني عبر منصة نافذ بقيمة الدين فقط، بلا أي زيادة. يُلغى السند تلقائيًا عند سداد آخر قسط، ويمكنك الاطلاع عليه أيضًا في منصة نافذ.': 'Every installment purchase is backed by an electronic promissory note on the Nafith platform for the debt only, with nothing added. It’s cancelled automatically when you make the last payment, and you can also view it on Nafith.',

  // Payday
  'اختر اليوم الذي ينزل فيه راتبك، فتُستحق أقساطك فيه': 'Pick the day your salary arrives and your payments fall due then',
  'اجعل يوم {x} موعد أقساطي': 'Make day {x} my payment day', 'إلغاء يوم الراتب': 'Remove payday', 'يوم الاستحقاق من كل شهر': 'Due day each month',
  'يوم 27 هو الأكثر اختيارًا لأنه يوافق نزول رواتب كثير من الموظفين.': 'Day 27 is the most popular because many salaries arrive then.',
  'أقساطك القادمة ستكون في': 'Your next payments will be on', 'طبّقه على مشترياتي الحالية': 'Apply to my current purchases',
  'ينقل كل قسط غير مدفوع إلى يوم راتبك التالي، ولا يغيّر أي مبلغ، ولا يقدّم أي موعد.': 'Moves every unpaid installment to your next payday. No amount changes and nothing becomes due earlier.',
  'تم. أقساطك تُستحق يوم': 'Done. Your payments are due on day', 'من كل شهر.': 'of each month.',

  // Payment methods / history
  'تُخصم منها الأقساط، والافتراضية تُستخدم في الدفع التلقائي': 'Payments are charged here; the default is used for auto-pay',
  'يُخصم كل قسط في موعده من طريقة الدفع الافتراضية': 'Each payment is charged on time from your default method', 'متوقف — ستدفع كل قسط بنفسك': 'Off — you’ll pay each one yourself',
  'من محفظة جوالك': 'From your phone’s wallet', 'يُرسل لك تذكير قبل الخصم بثلاثة أيام، ويمكنك إيقافه في أي وقت.': 'You get a reminder three days before each charge, and can turn it off any time.',
  'بطاقاتك': 'Your cards', 'لا توجد طرق دفع بعد': 'No payment methods yet', 'الافتراضية': 'Default', 'اجعلها الافتراضية': 'Make default', 'اختر نوع طريقة الدفع': 'Choose a payment type',
  'للتجربة تُضاف بطاقة وهمية. في النسخة الحقيقية تُدخل بيانات البطاقة في صفحة بوابة دفع مرخّصة، ولا يحتفظ التطبيق برقمها.': 'For testing, a dummy card is added. In the real version card details go into a licensed payment gateway page and the app never stores the number.',
  'مدى': 'mada', 'فيزا': 'Visa', 'ماستركارد': 'Mastercard', 'بطاقة مدى': 'mada card', 'بطاقة رقمية': 'Digital card', 'إضافة طريقة دفع': 'Add payment method',
  'عند الشراء': 'At purchase', 'تلقائي': 'Auto', 'يدوي': 'Manual', 'إجمالي ما دفعته': 'Total paid', 'لا توجد مدفوعات بعد': 'No payments yet',

  // Sharia
  'الهيئة الشرعية': 'Sharia board', 'الالتزام الشرعي والنظامي لـ Pay leeway': 'Pay leeway’s Sharia and regulatory commitments', 'الهيئة': 'Board', 'الضوابط': 'Principles', 'الشروط': 'Terms',
  'رئيس الهيئة': 'Board chair', 'عضو الهيئة': 'Board member', 'بانتظار الاعتماد': 'Awaiting approval', 'الهيئة قيد التعيين': 'Board being appointed',
  'تُعيَّن هيئة شرعية مستقلة قبل الإطلاق، وتُنشر هنا أسماء أعضائها وقراراتها وتقارير التدقيق الشرعي.': 'An independent Sharia board is appointed before launch; its members, rulings and audit reports will be published here.',
  'أعضاء الهيئة': 'Board members', 'يُعلن بعد التعيين': 'Announced after appointment', 'المنتجات المعروضة على الهيئة': 'Products submitted to the board',
  'مسودة للتجربة — تُعتمد الصيغة النهائية بعد مراجعة قانونية وشرعية': 'Test draft — final wording after legal and Sharia review',
  'لا فوائد': 'No interest', 'لا يُضاف على المبلغ أي نسبة مقابل التأجيل في خطة الـ 4 دفعات.': 'Nothing is added for deferral in the 4-payment plan.',
  'ربح معلوم لا يزيد': 'A known profit that never grows', 'في المرابحة تشتري Pay leeway السلعة ثم تبيعها لك بثمن ثابت يُذكر في العقد، ولا يتغير بعد ذلك.': 'In murabaha, Pay leeway buys the item then sells it to you at a fixed price stated in the contract, which never changes.',
  'التملك والقبض قبل البيع': 'Ownership and possession before sale', 'لا تبيعك Pay leeway سلعة قبل أن تملكها وتدخل في ضمانها.': 'Pay leeway never sells you an item before owning it and bearing its risk.',
  'سند لأمر بقيمة الدين فقط': 'Promissory note for the debt only', 'يُوثّق الدين بسند لأمر عبر نافذ بمبلغه الحقيقي بلا زيادة، ويُلغى عند السداد.': 'The debt is backed by a Nafith promissory note for its true amount, nothing added, cancelled on payment.',
  'لا غرامات تأخير': 'No late fees', 'لا يُفرض أي مبلغ إضافي إذا تأخرت.': 'Nothing extra is charged if you’re late.', 'البديل عند المماطلة': 'If someone able to pay refuses',
  'إن تأخر القادر على السداد بلا عذر، تحلّ بقية الأقساط بدل أي غرامة.': 'If someone able to pay delays without excuse, the remaining installments fall due instead of any fee.',
  'مهلة شهر للمعسر': 'A month’s grace in hardship', 'من تعسّر يُمهل شهرًا بلا أي زيادة، من زر «مهلة» بجانب القسط.': 'Anyone in hardship gets a month’s grace at no extra cost, from the “Grace” button next to the payment.',
  'السداد عن العميل (4 دفعات)': 'Payment on your behalf (4 payments)', 'المرابحة (6 و12 شهرًا)': 'Murabaha (6 and 12 months)', 'السند لأمر': 'Promissory note', 'مهلة المعسر': 'Hardship grace', 'عمولة التاجر': 'Merchant commission',
  'الأهلية': 'Eligibility', 'أن تكون مقيمًا في المملكة، عمرك 18 سنة فأكثر، وتتحقق من هويتك عبر نفاذ.': 'You live in Saudi Arabia, are 18 or older, and verify your identity with Nafath.',
  'الموافقة على الشراء': 'Purchase approval', 'كل عملية تقسيط تخضع لتقييم الأهلية والحد المتاح لك، ويحق لـ Pay leeway رفض العملية.': 'Every purchase is subject to eligibility and your available limit; Pay leeway may decline it.',
  'الدفعة الأولى': 'First payment', 'تُدفع عند الشراء، وتُستحق بقية الأقساط شهريًا في المواعيد الظاهرة في جدولك.': 'Paid at purchase; the rest fall due monthly on the dates in your schedule.',
  'توافق على توقيع سند لأمر إلكتروني عبر نافذ بقيمة الدين فقط، يُلغى عند السداد الكامل.': 'You agree to sign an electronic promissory note on Nafith for the debt only, cancelled once fully paid.',
  'التأخر والمماطلة': 'Late payment', 'لا غرامات تأخير. عند المماطلة بلا عذر تحلّ الأقساط المتبقية، ويحق للشركة المطالبة بالسند نظامًا.': 'No late fees. If you delay without excuse the remaining installments fall due and the company may claim the note by law.',
  'الاسترجاع': 'Returns', 'إذا قبل التاجر الاسترجاع تُلغى الأقساط المتبقية ويُعاد إليك ما دفعته.': 'If the merchant accepts a return, remaining installments are cancelled and what you paid is refunded.',
  'خصوصية البيانات': 'Data privacy', 'تُستخدم بياناتك وفق نظام حماية البيانات الشخصية، ولا تُشارك إلا مع الجهات اللازمة لتقديم الخدمة.': 'Your data is used under the Personal Data Protection Law and shared only with parties needed to provide the service.',

  // Trust ladder
  'برونزي': 'Bronze', 'فضي': 'Silver', 'ذهبي': 'Gold', 'ماسي': 'Diamond', 'الحد الأساسي': 'Base limit', 'خطط 4 دفعات و6 و12 شهرًا': '4-payment, 6 and 12-month plans',
  'حد أعلى بـ 15%': '15% higher limit', 'أولوية في العروض الحصرية': 'Priority on exclusive deals', 'حد أعلى بـ 30%': '30% higher limit', 'شحن مجاني لدى متاجر مختارة': 'Free shipping at selected stores',
  'دعم بأولوية': 'Priority support', 'حد أعلى بـ 50%': '50% higher limit', 'اشتراك البطاقة مجانًا (قريبًا)': 'Free card subscription (soon)', 'مدير علاقة خاص': 'Personal relationship manager',
  'كل قسط تدفعه في موعده يرفعك درجة': 'Every on-time payment moves you up', 'البداية': 'Start', 'من {x} قسطًا في موعده': 'From {x} on-time payments', 'قسط في موعده': 'on-time payments',
  'باقي': 'Only', 'قسط في موعده للوصول إلى': 'more on-time payments to reach', 'أثناء التقييد لا تُطبّق زيادة الحد من سلّم الثقة.': 'While your account is restricted, trust-ladder limit boosts don’t apply.',
  'المبلغ بجانب كل مستوى هو حد «4 دفعات». الدفع المبكر قبل الموعد بثلاثة أيام أو أكثر يُحسب مرتين ويسرّع ترقيتك.': 'The amount beside each level is the 4-payment limit. Paying 3 or more days early counts twice and speeds up your upgrade.',

  // Charity
  'سقيا الماء': 'Water for all', 'كفالة الأيتام': 'Orphan sponsorship', 'إطعام المحتاجين': 'Feeding the needy', 'فرّج كربة: سداد عن المعسرين': 'Relieve a debtor in hardship',
  'قرّب قسطك، ويذهب الفرق صدقة': 'Round up your payment and give the difference', 'تصدّقت حتى الآن': 'Given so far', 'عدد الصدقات': 'Donations',
  'تفعيل الصدقة بالتقريب': 'Turn on round-up giving', 'عند سداد كل قسط يُضاف الفرق حتى أقرب رقم تختاره.': 'With each payment, the difference up to your chosen amount is given.',
  'قرّب إلى أقرب': 'Round up to the nearest', 'لمن تذهب صدقتك؟': 'Where should it go?', '{x} ← صدقة {x}': '{x} → gives {x}',
  'تجريبي: في النسخة الحقيقية تُحوَّل الصدقات إلى جهات خيرية مرخّصة، ويصلك إيصال بها.': 'Test only: in the real version donations go to licensed charities and you get a receipt.',

  // Group buying
  'انضم لمجموعتي في Pay leeway واشترِ {x} بخصم {x}% — رمز المجموعة: {x}': 'Join my group on Pay leeway and get {x} {x}% off — group code: {x}', '(شراء جماعي)': '(group buy)',
  'كلما اكتمل العدد، حصل الجميع على خصم {x}%': 'When the group fills up, everyone saves {x}%', 'ابدأ مجموعة وانضم': 'Start a group and join', 'ادعُ أصدقاءك': 'Invite friends',
  'محاكاة: انضمام شخص': 'Simulate: someone joins', 'تم الشراء — اشترِ مرة أخرى': 'Bought — buy again', 'اشترِ بسعر المجموعة وقسّط': 'Buy at group price in installments',
  'العرض غير موجود': 'Deal not found', '% للمجموعة': '% as a group', 'المجموعة': 'The group', 'مغادرة المجموعة': 'Leave group', 'اكتملت المجموعة! سعرك الآن {x}': 'Group complete! Your price is now {x}',
  'عرض تجريبي. الخصم يتحمّله التاجر، ولكل عضو عقده وأقساطه الخاصة.': 'Sample deal. The merchant funds the discount, and each member has their own contract and payments.',
  'أو 4 دفعات × {x} بلا زيادة': 'or 4 × {x}, no extra cost', '{x} أشخاص': '{x} people', '{x} · {x} أشخاص': '{x} · {x} people',

  // Jamiya
  'دفع مساهمة {x}': 'Pay contribution {x}', 'دُفعت مساهمة الشهر {x} (دفع تجريبي)': 'Month {x} contribution paid (test payment)', '{x} أعضاء · {x} شهريًا': '{x} members · {x} / month',
  'المجموع الشهري': 'Monthly pot', 'دفعت': 'Paid', 'دورك': 'Your turn', 'ادفع مساهمة الشهر {x}: {x}': 'Pay month {x} contribution: {x}', 'دورك أنت': 'Your turn',
  'دور {x}': '{x}’s turn', 'استلمت {x}': 'Received {x}', 'مساهمتك مدفوعة': 'Paid', 'مساهمتك مستحقة': 'Due',
  'استلمت دورك، وسندك لأمر يغطي مساهماتك المتبقية: {x}. يُلغى عند إكمالها.': 'You’ve had your turn; your promissory note covers your remaining contributions: {x}. It’s cancelled when they’re done.',
  'كل عضو يستلم قبل إكمال مساهماته يوقّع سندًا لأمر بقيمتها المتبقية فقط.': 'Anyone paid out before finishing their contributions signs a promissory note for what’s left only.',
  'لم نجد هذه الجمعية': 'Jamiya not found', 'لا مساهمة مستحقة الآن. جرّب «مرور شهر» من حسابي.': 'Nothing due now. Try “Skip a month” in Account.', 'جدول الجمعية': 'Schedule', 'الضمان': 'Guarantee',
  'جمعية تجريبية — الأعضاء والمبالغ للتجربة فقط': 'Test jamiya — members and amounts are for testing only', 'تجتمع مجموعة': 'Form a group', 'من 3 إلى 12 شخصًا يتفقون على مبلغ شهري': '3 to 12 people agree on a monthly amount',
  'يدفع الجميع كل شهر': 'Everyone pays monthly', 'يُخصم المبلغ تلقائيًا في يوم الراتب': 'Charged automatically on payday', 'يستلم واحد كل شهر': 'One person collects each month',
  'كل عضو يستلم المجموع مرة واحدة بدوره': 'Everyone collects the pot once, in turn', 'ادّخر مع أهلك وأصدقائك بلا فوائد، ونحن ننظّم ونضمن': 'Save with family and friends, no interest — we organize and guarantee it',
  'أنشئ جمعية جديدة': 'Start a new jamiya', 'كيف تعمل؟': 'How it works', 'جمعياتي': 'My jamiyas', 'جمعية العائلة': 'Family jamiya',
  'ما تدفعه يساوي ما تستلمه بالضبط، بلا أي زيادة. رسم الإدارة ثابت مقابل التنظيم والتحصيل، وكل عضو يوقّع سندًا لأمر يضمن التزامه.': 'You receive exactly what you pay in, nothing added. A fixed management fee covers organizing and collection, and each member signs a promissory note.',
  'اكتب اسمًا للجمعية': 'Give the jamiya a name', 'الجمعية تحتاج 3 أعضاء على الأقل': 'A jamiya needs at least 3 members', 'المساهمة الشهرية مع أقساطك تتجاوز 33% من دخلك': 'The contribution plus your payments is over 33% of your income',
  'إنشاء الجمعية وتوقيع السند': 'Create the jamiya and sign the note', 'جمعية جديدة': 'New jamiya', 'اسم الجمعية': 'Jamiya name', 'المبلغ الشهري لكل عضو': 'Monthly amount per member',
  'الأعضاء ({x} مع نفسك)': 'Members ({x} including you)', 'اسم العضو أو رقم جواله': 'Member name or phone', 'دورك في الاستلام': 'Your turn to collect', 'تدفع كل شهر': 'You pay monthly',
  'رسم الإدارة (ثابت)': 'Management fee (fixed)', 'تستلم في دورك': 'You collect', 'موعد استلامك': 'You collect on', 'أول مساهمة': 'First contribution', 'أنشئ الجمعية': 'Create jamiya',
  'في النسخة الحقيقية يصل كل عضو دعوة، ويوافق ويوثّق هويته بنفاذ.': 'In the real version each member gets an invite, accepts and verifies with Nafath.', 'الملخص': 'Summary',
  'لأنك تستلم قبل اكتمال مساهماتك، توقّع سندًا لأمر بـ {x} (المساهمات المتبقية بعد دورك)، ويُلغى عند إكمالها.': 'Because you collect before finishing your contributions, you sign a promissory note for {x} (what’s left after your turn), cancelled when complete.',
  'تنبيه: المساهمة مع أقساطك تقارب {x}% من دخلك.': 'Heads up: the contribution plus your payments is about {x}% of your income.',
  'الشهر {x} · {x}': 'Month {x} · {x}', '{x} من {x} أشهر': '{x} of {x} months', 'دورك: {x}': 'Your turn: {x}', 'المساهمة القادمة: {x}': 'Next contribution: {x}',
  'أحمد': 'Ahmed', 'سارة': 'Sara', 'خالد': 'Khalid', 'نورة': 'Noura', 'فهد': 'Fahad', 'ريم': 'Reem',

  // Order details
  'الطلب': 'Purchase', 'لم نجد هذا الطلب': 'Purchase not found', 'ادفع القسط التالي {x}': 'Pay next {x}', 'سداد كامل المتبقي {x}': 'Pay off {x}', 'دُفع {x}': 'Paid {x}',
  'ثمن السلع عند التاجر': 'Price at the store', 'ربح Pay leeway (معلوم وثابت)': 'Pay leeway profit (known, fixed)', 'المتبقي': 'Remaining', 'جدول الأقساط': 'Schedule', 'مهلة': 'Grace',
  'اشترت Pay leeway السلعة من التاجر وقبضتها قبل أن تبيعها لك بثمن مقسّط معلوم. هذا الثمن لا يزيد أبدًا مهما تأخر السداد.': 'Pay leeway bought the item from the merchant and took possession before selling it to you at a known installment price. That price never grows, however late you pay.',
  'سددت Pay leeway الثمن للتاجر نيابةً عنك، وتسدد أنت المبلغ نفسه على 4 دفعات بلا أي زيادة. تأخذ Pay leeway عمولتها من التاجر لا منك.': 'Pay leeway paid the merchant for you, and you repay the same amount in 4 payments with nothing added. Pay leeway’s fee comes from the merchant, not you.',
  'قيمة السند تساوي الدين المتبقي بعد الدفعة الأولى، بلا أي زيادة. يُلغى السند تلقائيًا عند سداد آخر قسط.': 'The note equals the debt left after the first payment, nothing added. It’s cancelled automatically with the last payment.',
  'العقد': 'Contract', 'سجل العقد': 'Contract log', 'المشتريات': 'Items', 'مرابحة': 'Murabaha',

  // Offer
  'رمز غير صالح': 'Invalid code', 'امسح مرة أخرى': 'Scan again', 'تأكيد الشراء ودفع {x}': 'Confirm purchase and pay {x}', 'نوع العقد': 'Contract type',
  'ربح Pay leeway (ثابت)': 'Pay leeway profit (fixed)', 'الثمن الإجمالي': 'Total price', 'الثمن الإجمالي {x}': 'Total price {x}', 'تدفع اليوم': 'You pay today', 'ثم {x} أقساط شهرية': 'Then {x} monthly payments',
  'من {x}': 'from {x}', 'سند لأمر عبر نافذ': 'Promissory note via Nafith', 'غرامة التأخير': 'Late fee', 'وافق وادفع {x}': 'Agree and pay {x}', 'تم الشراء': 'Purchase complete',
  'جارٍ تنفيذ العقد…': 'Executing the contract…', 'عرض أقساطي لهذا الشراء': 'View payments for this purchase', 'العودة للرئيسية': 'Back to home',
  'أقساطك بعد الشراء {x}% من دخلك — في الحد الآمن': 'Your payments after this purchase: {x}% of income — within the safe range',
  'تنبيه: أقساطك بعد الشراء ستبلغ {x}% من دخلك. تأكد أنها مريحة لك.': 'Heads up: your payments will reach {x}% of your income. Make sure that’s comfortable.',
  'لا يمكن إتمام الشراء: أقساطك ستبلغ {x}% من دخلك، والحد الأعلى 33%. جرّب خطة أطول أو مبلغًا أقل.': 'Can’t complete this purchase: payments would reach {x}% of your income, above the 33% cap. Try a longer plan or a smaller amount.',
  'الشراء من': 'Buying from', 'الإجمالي عند التاجر': 'Store total', 'اختر طريقة التقسيط': 'Choose a plan', 'أقساطك الشهرية يوم': 'Monthly payments on day', '— يوم راتبك': '— your payday',
  'ماذا سيحدث عند موافقتك': 'What happens when you agree', 'ملخص العقد': 'Contract summary', 'دفع تجريبي — لا تُخصم أي أموال ولا يُصدر سند حقيقي': 'Test payment — no money is charged and no real note is issued',
  'أضف دخلك الشهري لنحميك من أقساط فوق طاقتك': 'Add your monthly income so we can keep payments affordable', '20% تنبيه': '20% alert', '33% حد': '33% cap',
  'يتجاوز المتاح لك ({x})': 'Over your available limit ({x})', 'قرأت خطوات العقد وأوافق عليها، وأوافق على توقيع سند لأمر بمبلغ {x}': 'I’ve read the contract steps and agree, including signing a promissory note for {x}',
  'بدون أي زيادة': 'Nothing added', '6 أشهر': '6 months', '12 شهرًا': '12 months', 'مرابحة بربح 6% معلوم من البداية': 'Murabaha, 6% profit known upfront', 'مرابحة بربح 12% معلوم من البداية': 'Murabaha, 12% profit known upfront',
  '{x} · {x}': '{x} · {x}',
  'وعدك بالشراء': 'Your purchase promise', 'طلبت من Pay leeway شراء السلعة لك. هذا وعد وليس عقد بيع.': 'You asked Pay leeway to buy the item for you. This is a promise, not a sale.',
  'Pay leeway تشتري من التاجر': 'Pay leeway buys from the merchant', 'تُصدر الفاتورة باسم Pay leeway وتُحدَّد القطعة بعينها.': 'The invoice is issued to Pay leeway and the exact item is identified.',
  'القبض والضمان': 'Possession and risk', 'يفرز التاجر القطعة لـ Pay leeway وتصبح على ضمانها: لو تلفت الآن فالخسارة عليها لا عليك.': 'The merchant sets the item aside for Pay leeway and it bears the risk: if it’s damaged now, the loss is Pay leeway’s, not yours.',
  'البيع لك بثمن معلوم': 'Sold to you at a known price', 'تبيعك Pay leeway السلعة بثمن ثابت مقسّط لا يزيد أبدًا.': 'Pay leeway sells you the item at a fixed installment price that never grows.',
  'الشحن إليك': 'Shipped to you', 'يشحن التاجر السلعة إليك نيابةً عن Pay leeway.': 'The merchant ships the item to you on Pay leeway’s behalf.',
  'طلب السداد عنك': 'Payment request', 'طلبت من Pay leeway أن تسدد للتاجر عنك.': 'You asked Pay leeway to pay the merchant for you.', 'السداد للتاجر': 'Merchant paid',
  'سددت Pay leeway الثمن كاملًا للتاجر، وتسدد أنت على 4 دفعات بلا أي زيادة.': 'Pay leeway paid the merchant in full; you repay in 4 payments, nothing added.',
  'توقيع سند لأمر': 'Promissory note signed', 'توقّع سندًا لأمر إلكترونيًا عبر منصة نافذ بمبلغ الدين المتبقي فقط، بلا أي زيادة، ويُلغى عند السداد الكامل.': 'You sign an electronic promissory note on Nafith for the remaining debt only, nothing added, cancelled once fully paid.',
  'هذا الرمز ليس رمز دفع من Pay leeway': 'This isn’t a Pay leeway payment code', 'الرمز طويل جدًا': 'The code is too long', 'تعذّرت قراءة الرمز': 'Couldn’t read the code',
  'اسم المتجر غير صالح': 'Invalid store name', 'السلة فارغة أو غير صالحة': 'The cart is empty or invalid', 'منتج غير صالح في السلة': 'Invalid item in cart', 'اسم منتج غير صالح': 'Invalid item name',
  'سعر غير صالح': 'Invalid price', 'كمية غير صالحة': 'Invalid quantity',

  // Scan
  'السماح بالكاميرا': 'Allow camera', 'جرّب بطلب تجريبي بدون مسح': 'Try a sample order without scanning', 'نحتاج إذنًا لاستخدام الكاميرا': 'We need camera permission',
  'لمسح رمز الدفع الظاهر في صفحة الدفع بالمتجر.': 'To scan the payment code on the store’s checkout page.', 'وجّه الكاميرا إلى رمز QR في صفحة الدفع': 'Point the camera at the QR code on the checkout page',

  // Hardship
  'فقدان عمل أو دخل': 'Lost job or income', 'ظرف صحي': 'Health reasons', 'ظرف عائلي': 'Family reasons', 'سبب آخر': 'Other reason', 'تتأخر المواعيد شهرًا': 'Dates move one month',
  'كل قسط لم يُدفع ينتقل شهرًا واحدًا': 'Every unpaid installment moves one month', 'المبلغ لا يتغير': 'The amount stays the same', 'لا زيادة ولا غرامة ولا رسوم': 'No increase, fee or charge',
  'السند لأمر كما هو': 'The note stays the same', 'بقيمة الدين نفسه دون أي إضافة': 'For the same debt, nothing added', 'تأكيد طلب مهلة شهر': 'Confirm one-month grace request',
  'طلب مهلة': 'Request grace', 'مهلة شهر بلا أي زيادة لمن يمر بظرف يمنعه من السداد': 'A month’s grace at no extra cost if something stops you paying', 'الشراء': 'Purchase',
  'اختر الشراء': 'Choose the purchase', 'ما سبب التعثّر؟': 'What’s the reason?', 'اكتب سبب التعثّر باختصار': 'Briefly describe the reason', 'اكتب السبب لإرسال الطلب': 'Write the reason to send the request',
  'راجع المواعيد الجديدة': 'Review the new dates', 'إرسال طلب مهلة شهر': 'Send one-month grace request', 'سورة البقرة، الآية 280': 'Al-Baqarah, verse 280',
  'تم قبول مهلة شهر': 'One-month grace approved', 'في النسخة الحقيقية يراجع فريق Pay leeway الطلب. هنا يُقبل تلقائيًا للتجربة.': 'In the real version the Pay leeway team reviews it. Here it’s approved automatically for testing.',
  'لا توجد أقساط حالية عليك': 'You have no current payments', 'المبلغ': 'Amount', 'الموعد الحالي ← الجديد': 'Current → new date', 'نفس المبلغ تمامًا قبل المهلة وبعدها': 'Exactly the same amount before and after',
  'هذه ستكون المهلة رقم {x} في آخر {x} مشتريات. بعدها تُوقف البطاقة مؤقتًا ويُخفض حدّك إلى النصف، دون أي زيادة على المبالغ.': 'This will be grace request {x} in your last {x} purchases. After it, the card is paused and your limit halved for a while, with nothing added to any amount.',
  'مهلك في آخر {x} مشتريات: {x} من {x}. تجاوز {x} يوقف البطاقة ويخفض الحد مؤقتًا.': 'Grace requests in your last {x} purchases: {x} of {x}. Going over {x} pauses the card and lowers your limit for a while.',

  // Card
  'الباقة': 'Plan', 'بياناتك': 'Your details', 'الدفع': 'Payment', 'الاشتراك في البطاقة': 'Card subscription', 'رقم الجوال 10 أرقام ويبدأ بـ 05': 'Phone number is 10 digits starting with 05',
  'البريد الإلكتروني غير صحيح': 'Invalid email', 'أكّد صحة بياناتك للمتابعة': 'Confirm your details to continue', 'أضف طريقة دفع من حسابك أولًا': 'Add a payment method in your account first',
  'وافق على شروط الاشتراك للمتابعة': 'Accept the subscription terms to continue', 'الاشتراك ودفع {x}': 'Subscribe and pay {x}', 'الخطوة {x} من 3 · {x}': 'Step {x} of 3 · {x}',
  'رقم الجوال (لإرسال رموز التحقق)': 'Phone (for verification codes)', 'البريد الإلكتروني (للفواتير) — اختياري': 'Email (for invoices) — optional', 'أقرّ بأن بياناتي صحيحة ومحدّثة': 'I confirm my details are correct and up to date',
  'الرسوم': 'Fee', 'التجديد': 'Renewal', 'تلقائي، ويمكنك الإلغاء متى شئت': 'Automatic — cancel any time', 'قرأت شروط اشتراك البطاقة وأوافق عليها': 'I’ve read and accept the card subscription terms',
  'اشترك وادفع {x}': 'Subscribe and pay {x}', 'نجهّز بطاقتك…': 'Preparing your card…', 'نتحقق من الدفع ونصدر بطاقتك الرقمية': 'Verifying payment and issuing your digital card', 'اختر باقتك': 'Choose your plan',
  'يشمل الاشتراك': 'Includes', 'تأكيد بياناتك': 'Confirm your details', 'طريقة دفع الاشتراك': 'Subscription payment method', 'لا توجد طرق دفع': 'No payment methods', 'ملخص الاشتراك': 'Subscription summary',
  'رسوم الاشتراك ثابتة مقابل خدمات البطاقة، لا تزيد بزيادة مشترياتك ولا بمدة السداد، ولا فوائد على الأقساط. تُعرض صيغتها على الهيئة الشرعية.': 'The subscription fee is fixed for card services. It doesn’t grow with your spending or repayment time, and there’s no interest on payments. Its wording goes to the Sharia board.',
  'مبروك! بطاقتك جاهزة': 'Congratulations! Your card is ready', 'اشتراك': 'Subscription', '· قسّط في أي محل بلا زيادة': '· split anywhere, nothing added', 'مضافة إلى Apple Wallet': 'Added to Apple Wallet',
  'بعد إضافتها ادفع عبر Apple Pay بلمسة من جوالك أو ساعتك': 'Once added, pay with Apple Pay from your phone or watch',
  'سوبرماركت الحي': 'Neighborhood Market', 'صيدلية الشفاء': 'Al-Shifa Pharmacy', 'محطة وقود': 'Fuel station', 'مقهى القهوة المختصة': 'Specialty Coffee', 'مكتبة المعرفة': 'Al-Maarifa Bookstore',
  'البطاقة موقوفة لأن حسابك مقيّد مؤقتًا.': 'The card is paused because your account is restricted for now.', 'البطاقة مجمّدة. ألغِ التجميد أولًا.': 'The card is frozen. Unfreeze it first.',
  'رُفضت العملية: {x} تتجاوز المتاح لك': 'Declined: {x} is over your available limit', 'الدفع في {x} {x}': 'Paying at {x} {x}', 'مشتريات من المحل': 'In-store purchase',
  'تم الدفع في {x}: {x}، مقسّطة على 4 بلا زيادة (محاكاة)': 'Paid at {x}: {x}, split in 4 with nothing added (simulated)', 'اشتراك يتيح لك التقسيط في أي محل': 'A subscription to split payments anywhere',
  'اشترك الآن': 'Subscribe now', 'موقوفة': 'Paused', 'مجمّدة': 'Frozen', 'إلغاء التجميد': 'Unfreeze', 'تجميد': 'Freeze', 'تجربة دفع': 'Test payment', 'الحد': 'Limit',
  'بدأ في': 'Started', 'يتجدد في': 'Renews', 'إلغاء الاشتراك': 'Cancel subscription', 'إعدادات البطاقة': 'Card settings', 'الدفع الإلكتروني': 'Online payments',
  'الشراء من المواقع والتطبيقات': 'Shopping on websites and apps', 'الدفع اللاتلامسي': 'Contactless', 'الدفع بلمسة في المحلات': 'Tap to pay in stores', 'تجميد البطاقة': 'Freeze card',
  'يوقف كل العمليات مؤقتًا': 'Pauses all transactions', '4 دفعات': '4 payments', 'اشتراك وبطاقة تجريبيان — لا تُخصم أي أموال': 'Test subscription and card — no money is charged',
  'المتاح للبطاقة': 'Available on card', 'تدفع ربع المبلغ عند الشراء، والباقي على 3 أشهر بلا أي زيادة.': 'Pay a quarter at purchase and the rest over 3 months, nothing added.', 'اشتراكك': 'Your subscription',
  'إلغاء الاشتراك وإيقاف البطاقة': 'Cancel subscription and stop the card', 'عمليات البطاقة': 'Card transactions', 'لا توجد عمليات بعد — جرّب «تجربة دفع»': 'No transactions yet — try “Test payment”',
  'بطاقة وعمليات تجريبية. البطاقة الحقيقية تُصدر عبر جهة مرخّصة لإصدار البطاقات.': 'Test card and transactions. The real card is issued through a licensed card issuer.',
  'ألغِ متى شئت': 'Cancel any time', 'وفّر شهرين': 'Save two months', 'قسّط في أي محل': 'Split anywhere', 'ادفع بالبطاقة في أي مكان وقسّط على 4 بلا زيادة': 'Pay with the card anywhere and split in 4, nothing added',
  'أضفها إلى Apple Wallet وادفع بلمسة': 'Add it to Apple Wallet and tap to pay', 'تحكّم كامل': 'Full control', 'جمّد البطاقة أو أوقف الدفع الإلكتروني في أي وقت': 'Freeze the card or turn off online payments any time',
  'فريق خاص لمشتركي البطاقة': 'A dedicated team for cardholders', 'ستُضاف بطاقة Pay leeway المنتهية بـ': 'The Pay leeway card ending in',
  'إلى Apple Wallet، فتدفع بها عبر Apple Pay بلمسة من جوالك أو ساعتك.': 'will be added to Apple Wallet, so you can pay with Apple Pay from your phone or watch.',
  'محاكاة: الإضافة الحقيقية تتطلب جهة مرخّصة لإصدار البطاقات وموافقة Apple.': 'Simulation: the real thing needs a licensed card issuer and Apple’s approval.', 'جارٍ تفعيل البطاقة في Wallet…': 'Activating the card in Wallet…',
  'البطاقة جاهزة للدفع عبر Apple Pay': 'Card ready for Apple Pay', 'إضافة إلى Apple Wallet': 'Add to Apple Wallet',
  'عليك {x} قسط متأخر. سدّده ليُرفع التقييد.': 'You have {x} late payment. Pay it to lift the restriction.', 'حسابك مقيّد مؤقتًا': 'Your account is restricted for now',
  'طلبت {x} مهل في آخر {x} مشتريات، والحد المسموح {x}. يُرفع التقييد عندما تقل المهل في آخر {x} مشتريات.': 'You requested {x} grace periods in your last {x} purchases; the limit is {x}. The restriction lifts once that drops within your last {x} purchases.',
};

const MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const PATTERNS = Object.keys(EN)
  .filter((k) => k.includes('{x}'))
  .sort((a, b) => b.replace(/\{x\}/g, '').length - a.replace(/\{x\}/g, '').length)
  .map((k) => [new RegExp('^' + k.split('{x}').map(esc).join('(.+?)') + '$'), EN[k]]);

// In English the riyal sign goes before the amount (⃁ 21.20); Arabic keeps 21.20 ⃁, which reads with the sign on the left.
const riyalFirst = (s) => s.replace(/([\d][\d,.]*) \u20C1/g, '\u20C1 $1');

const tidy = (s) => {
  let out = riyalFirst(s.replace(/ر\.س/g, 'SAR')).replace(/·/g, '·');
  MONTHS_AR.forEach((m, i) => { out = out.split(m).join(MONTHS_EN[i]); });
  return out;
};

function lookup(s, depth) {
  const k = s.trim();
  if (!k) return s;
  if (EN[k] !== undefined) return s.replace(k, EN[k]);
  if (depth < 3) {
    for (const [re, en] of PATTERNS) {
      const m = k.match(re);
      if (m) {
        let i = 1;
        return s.replace(k, en.replace(/\{x\}/g, () => lookup(m[i++] ?? '', depth + 1)));
      }
    }
  }
  if (k.includes('، ')) return s.replace(k, k.split('، ').map((x) => lookup(x, depth + 1)).join(', '));
  return tidy(s);
}

// Translate one string for the current language.
export function tr(s) {
  if (current !== 'en' || typeof s !== 'string') return s;
  if (!/[\u0600-\u06FF]/.test(s)) return s.includes('\u20C1') ? riyalFirst(s) : s;
  return tidy(lookup(s, 0));
}

// Translate whatever a <Text> holds: a string, or a list of strings and numbers from JSX.
export function trChildren(children) {
  if (current !== 'en') return children;
  if (typeof children === 'string') return tr(children);
  if (Array.isArray(children) && children.every((c) => typeof c === 'string' || typeof c === 'number')) {
    const whole = children.join('');
    const t = tr(whole);
    if (!/[\u0621-\u064A]/.test(t)) return t; // the whole sentence had a full translation
    return children.map((c) => (typeof c === 'string' ? tr(c) : c));
  }
  if (Array.isArray(children)) return children.map((c) => (typeof c === 'string' ? tr(c) : c));
  return children;
}
