export const CDN = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/';

export function higgsImg(file: string, w: number): string {
  return `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(CDN + file)}&w=${w}&q=85`;
}

export const ASSETS = {
  heroLoop: CDN + 'hf_20261213_161615_7c61dd58-a5be-4133-97a6-c62824b9c5ab.mp4',
  film: CDN + 'hf_20261214_021608_416de1ca-618e-4b4f-9c7c-067d1033ba79.mp4',
  sipLoop: CDN + 'hf_20261213_161621_ac940ab6-5e58-4e15-8f3a-d0000deb3a56.mp4',
  heroStill: higgsImg('hf_20261213_155323_51b5da59-417e-439d-9191-6817b803fdd5.png', 1920),
  pourStill: higgsImg('hf_20261213_155325_8f59ddd3-ca5c-4b3f-8c20-e8ae7991133a.png', 1920),
  sipStill: higgsImg('hf_20261213_155329_89d3cd8e-9923-48aa-8d14-77b2bd3c8361.png', 1920),
  shopStill: higgsImg('hf_20261213_155333_8e7c4911-c297-4d2f-84e9-18c94c600f50.png', 1920),
  tinsSheet: higgsImg('hf_20261213_155336_4d9372ef-2982-4e23-a70e-333128673a6f.png', 1024),
};

export type ProductCategory = 'ceremonial' | 'blends' | 'tools' | 'sets';

export interface ProductVariant {
  id: string;
  label: string;
  priceEgp: number;
  servings?: string;
}

export interface Product {
  id: string;
  kicker: string;
  name: string;
  subtitle: string;
  category: ProductCategory;
  priceEgp: number;
  oldPriceEgp?: number;
  variants: ProductVariant[];
  origin: string;
  harvest: string;
  caffeine: string;
  tastingNotes: string[];
  description: string;
  brewingTip: string;
  spritePos?: string; // CSS background-position for the 2x2 tins sheet
  photoUrl?: string; // Generated studio photo path
  featuredSlot?: 1 | 2 | 3 | 4;
  bestseller?: boolean;
  inStock: boolean;
}

export const PRODUCTS: Product[] = [
  {
    id: 'origin-ceremonial',
    kicker: 'أصل واحد',
    name: 'درجة احتفالية فاخرة',
    subtitle: 'أصل واحد · أوجي، اليابان',
    category: 'ceremonial',
    priceEgp: 890,
    variants: [
      { id: '30g', label: '30 جم (15 كوب)', priceEgp: 890, servings: '15 كوب' },
      { id: '60g', label: '60 جم (30 كوب)', priceEgp: 1650, servings: '30 كوب' },
      { id: '100g', label: '100 جم (50 كوب)', priceEgp: 2590, servings: '50 كوب' },
    ],
    origin: 'أوجي، كيوتو — اليابان',
    harvest: 'القطفة الأولى الربيعية (إيتشيبان تشا)',
    caffeine: 'متوسط — طاقة هادئة تدوم 5 ساعات',
    tastingNotes: ['أومامي ناعم', 'شوكولاتة بيضاء', 'نهاية حلوة نقية'],
    description:
      'أوراق تينتشا مظلّلة لمدة 28 يوماً ومطحونة ببطء على رحى الجرانيت الياباني لإنتاج مسحوق زمردي فائق النعومة بلا أي مرارة.',
    brewingTip: '2 جم ماتشا مع 60 مل ماء دافئ بدرجة 78° مئوية، يُخفق بحركة W لمدة 25 ثانية.',
    spritePos: '0% 0%',
    featuredSlot: 1,
    bestseller: true,
    inStock: true,
  },
  {
    id: 'grade-premium',
    kicker: 'النخب الأول',
    name: 'ماتشا نخب ممتاز',
    subtitle: 'الحصاد الأول · كاغوشيما',
    category: 'ceremonial',
    priceEgp: 740,
    variants: [
      { id: '30g', label: '30 جم (15 كوب)', priceEgp: 740, servings: '15 كوب' },
      { id: '60g', label: '60 جم (30 كوب)', priceEgp: 1390, servings: '30 كوب' },
      { id: '100g', label: '100 جم (50 كوب)', priceEgp: 2190, servings: '50 كوب' },
    ],
    origin: 'كاغوشيما — جنوب اليابان',
    harvest: 'حصاد مايو المبكر',
    caffeine: 'متوسط — تركيز صافٍ',
    tastingNotes: ['أعشاب طازجة', 'كاجو محمّص خفيف', 'قوام مخملي'],
    description:
      'توازن مثالي بين العمق والنعومة؛ مناسبة للشرب الصافي التقليدي أو مع حليب الشوفان واللوز لمشروب يومي راقٍ.',
    brewingTip: '2 جم مع 50 مل ماء 80° مئوية، يُشرب صافياً أو فوق مكعبات الثلج مع 120 مل حليب.',
    spritePos: '100% 0%',
    featuredSlot: 2,
    bestseller: true,
    inStock: true,
  },
  {
    id: 'flavor-vanilla',
    kicker: 'نكهة خاصة',
    name: 'ضباب الفانيليا',
    subtitle: 'مزيج احتفالي · فانيليا طبيعية',
    category: 'blends',
    priceEgp: 680,
    variants: [
      { id: '40g', label: '40 جم (20 كوب)', priceEgp: 680, servings: '20 كوب' },
      { id: '80g', label: '80 جم (40 كوب)', priceEgp: 1250, servings: '40 كوب' },
    ],
    origin: 'نيشيو، اليابان · قرون فانيليا مدغشقر',
    harvest: 'خلطة حرفية بدون سكر مضاف',
    caffeine: 'متوسط',
    tastingNotes: ['فانيليا دافئة', 'كريمة ناعمة', 'ماتشا حلوة'],
    description:
      'ماتشا نيشيو الحجرية ممزوجة ببودرة قرون فانيليا مدغشقر الطبيعية 100% دون أي محليات صناعية أو نكهات مضافة.',
    brewingTip: 'مثالية للآيس ماتشا لاتيه: 2.5 جم مع 40 مل ماء دافئ ثم حليب بارد وعسل أبيض خفيف.',
    spritePos: '0% 100%',
    featuredSlot: 3,
    inStock: true,
  },
  {
    id: 'blend-gold-reserve',
    kicker: 'مزيج ملكي',
    name: 'الاحتياطي الذهبي',
    subtitle: 'مطحون بالحجر · أوجي',
    category: 'ceremonial',
    priceEgp: 1150,
    oldPriceEgp: 1290,
    variants: [
      { id: '30g', label: '30 جم — إصدار محدود', priceEgp: 1150, servings: '15 كوب' },
      { id: '60g', label: '60 جم — عبوة التذوّق', priceEgp: 2150, servings: '30 كوب' },
    ],
    origin: 'مزارع أوجي العائلية — اليابان',
    harvest: 'أوراق مختارة يدوياً · إصدار موسمي',
    caffeine: 'مرتفع نسبياً مع ثيانين عالٍ للاسترخاء',
    tastingNotes: ['حلاوة زبدية', 'أومامي عميق', 'رغوة كثيفة'],
    description:
      'أعلى درجاتنا الاحتفالية؛ تُطحن على أحجار الجرانيت البطيئة بمعدل 30 جراماً في الساعة فقط للحفاظ على العطر الزمردي الكامل.',
    brewingTip: 'تُحضر بأسلوب الكويتشا الكثيف أو الأوسوتشا الخفيف بماء 75° مئوية للاستمتاع بكل طبقات النكهة.',
    spritePos: '100% 100%',
    featuredSlot: 4,
    bestseller: true,
    inStock: true,
  },
  {
    id: 'barista-latte-blend',
    kicker: 'ماتشا يومية',
    name: 'خلطة لاتيه الباريستا',
    subtitle: 'قوام غني · للحليب البارد والساخن',
    category: 'blends',
    priceEgp: 560,
    variants: [
      { id: '50g', label: '50 جم (25 كوب)', priceEgp: 560, servings: '25 كوب' },
      { id: '100g', label: '100 جم (50 كوب)', priceEgp: 990, servings: '50 كوب' },
    ],
    origin: 'شيزوكا — اليابان',
    harvest: 'القطفة الأولى والثانية المتوازنة',
    caffeine: 'متوسط',
    tastingNotes: ['طعم ماتشا واضح مع الحليب', 'لمسة مكسرات', 'لون أخضر زاهٍ'],
    description:
      'صُممت خصيصاً لعشّاق الماتشا لاتيه اليومي لتبرز نكهة الماتشا ولونها الأخضر النابض حتى مع الحليب كامل الدسم أو النباتي.',
    brewingTip: '3 جم ماتشا + 40 مل ماء 80° مئوية + 150 مل حليب مبخّر أو مثلج.',
    photoUrl: '/src/assets/images/product_latte_blend_1797264241290.jpg',
    bestseller: true,
    inStock: true,
  },
  {
    id: 'stone-hojicha',
    kicker: 'شاي محمّص',
    name: 'هوجيتشا مطحونة بالحجر',
    subtitle: 'تحميص فحمي بطيء · كافيين منخفض',
    category: 'blends',
    priceEgp: 620,
    variants: [
      { id: '50g', label: '50 جم (25 كوب)', priceEgp: 620, servings: '25 كوب' },
      { id: '100g', label: '100 جم (50 كوب)', priceEgp: 1120, servings: '50 كوب' },
    ],
    origin: 'كيوتو — اليابان',
    harvest: 'أوراق خريفية محمّصة على نار هادئة',
    caffeine: 'منخفض جداً — مثالي للمساء',
    tastingNotes: ['كراميل دافئ', 'كاكاو محمّص', 'بندق ناعم'],
    description:
      'بديل مسائي دافئ للقهوة والماتشا؛ أوراق شاي أخضر محمصة ببطء ومطحونة ناعماً لتذوب فوراً في الماء أو الحليب الساخن.',
    brewingTip: '2.5 جم مع 45 مل ماء 85° مئوية ثم 140 مل حليب شوفان دافئ.',
    photoUrl: '/src/assets/images/product_hojicha_tin_1797264240380.jpg',
    inStock: true,
  },
  {
    id: 'chasen-whisk-100',
    kicker: 'أداة تقليدية',
    name: 'مضرب تشاسن من الخيزران',
    subtitle: '100 شوكة · نحت يدوي',
    category: 'tools',
    priceEgp: 650,
    variants: [
      { id: '100-prong', label: '100 شوكة (خيزران ذهبي)', priceEgp: 650 },
      { id: '80-prong', label: '80 شوكة (كلاسيك)', priceEgp: 580 },
    ],
    origin: 'تاكاياما، نارا — اليابان',
    harvest: 'خيزران طبيعي مجفف لثلاث سنوات',
    caffeine: 'بدون — أداة تحضير',
    tastingNotes: ['رغوة كثيفة ومتجانسة', 'مرونة عالية', 'عمر طويل'],
    description:
      'منحوت يدوياً من قطعة واحدة من الخيزران الذهبي بـ 100 شوكة دقيقة لخفق الماتشا وتكوين طبقة الرغوة المخملية في ثوانٍ.',
    brewingTip: 'انقع أطراف المضرب في ماء دافئ 30 ثانية قبل الخفق ليصبح الخيزران مرناً.',
    photoUrl: '/src/assets/images/product_chasen_whisk_1797264238682.jpg',
    bestseller: true,
    inStock: true,
  },
  {
    id: 'ceramic-chawan-bowl',
    kicker: 'خزف يدوي',
    name: 'وعاء تشاوان خزفي مرقّش',
    subtitle: 'طلاء حجري غير لامع · 450 مل',
    category: 'tools',
    priceEgp: 980,
    variants: [
      { id: 'speckled-stone', label: 'حجري مرقّش (450 مل)', priceEgp: 980 },
      { id: 'moss-rim', label: 'حافة طحلبية (450 مل)', priceEgp: 1050 },
    ],
    origin: 'مينو — اليابان',
    harvest: 'مشغول على دولاب الفخار يدوياً',
    caffeine: 'بدون — أداة تحضير',
    tastingNotes: ['قاعدة واسعة للخفق', 'حفظ مثالي للحرارة', 'ملمس طيني دافئ'],
    description:
      'وعاء تشاوان خزفي بقاعدة مسطحة مريحة لحركة مضرب الخيزران، بطلاء حجري مرقّش يبرز خضرة الماتشا الزمردية.',
    brewingTip: 'يُدفّأ الوعاء بقليل من الماء الساخن ثم يُجفف قبل نخل بودرة الماتشا داخله.',
    photoUrl: '/src/assets/images/product_chawan_bowl_1797264240841.jpg',
    inStock: true,
  },
  {
    id: 'complete-ritual-set',
    kicker: 'مجموعة هدايا',
    name: 'مجموعة طقوس الماتشا المتكاملة',
    subtitle: 'علبة احتفالية + وعاء + مضرب + ملعقة',
    category: 'sets',
    priceEgp: 2450,
    oldPriceEgp: 2780,
    variants: [
      { id: 'origin-set', label: 'مع ماتشا أصل واحد 30 جم', priceEgp: 2450 },
      { id: 'gold-set', label: 'مع الاحتياطي الذهبي 30 جم', priceEgp: 2690 },
    ],
    origin: 'أوجي ومينو — اليابان',
    harvest: 'علبة إهداء فاخرة مع كتيّب التحضير بالعربية',
    caffeine: 'شامل 15 كوباً احتفالياً',
    tastingNotes: ['توفير 330 ج.م', 'جاهزة للإهداء', 'شحن مجاني في مصر'],
    description:
      'كل ما تحتاجه لتجربة تحضير الماتشا اليابانية الأصيلة في المنزل: وعاء تشاوان مرقّش، مضرب خيزران 100 شوكة، ملعقة تشاشاكو، وعلبة ماتشا احتفالية.',
    brewingTip: 'تأتي داخل صندوق كتان طبيعي محكم مع بطاقة إهداء قابلة للكتابة عند إتمام الطلب.',
    photoUrl: '/src/assets/images/product_ritual_set_1797264240997.jpg',
    bestseller: true,
    inStock: true,
  },
  {
    id: 'uji-tasting-duo',
    kicker: 'ثنائي التذوّق',
    name: 'ثنائي الحجر والذهب',
    subtitle: 'أصل واحد 30 جم + الاحتياطي الذهبي 30 جم',
    category: 'sets',
    priceEgp: 1850,
    oldPriceEgp: 2040,
    variants: [
      { id: 'duo-30', label: 'عبوتان × 30 جم (30 كوب)', priceEgp: 1850 },
      { id: 'duo-60', label: 'عبوتان × 60 جم (60 كوب)', priceEgp: 3490 },
    ],
    origin: 'أوجي، كيوتو — اليابان',
    harvest: 'مقارنة نكهات موسم الربيع',
    caffeine: 'متوسط إلى عالٍ بنعومة الثيانين',
    tastingNotes: ['توفير 190 ج.م', 'مثالي للتذوّق المقارن', 'شحن مجاني'],
    description:
      'ثنائي يجمع بين نعومة "أصل واحد" وعمق "الاحتياطي الذهبي" لتكتشف الفارق الدقيق بين حصادات أوجي الفاخرة.',
    brewingTip: 'احفظ العلب مغلقة في الثلاجة بعد الفتح للحفاظ على اللون الزمردي والرائحة الطازجة.',
    spritePos: '0% 0%',
    inStock: true,
  },
];

export const CATEGORY_LABELS: Record<'all' | ProductCategory, string> = {
  all: 'جميع المنتجات',
  ceremonial: 'ماتشا احتفالية',
  blends: 'مزائج ونكهات',
  tools: 'أدوات التحضير',
  sets: 'مجموعات الهدايا',
};

export interface GovernorateOption {
  id: string;
  name: string;
  shippingEgp: number;
  eta: string;
}

export const GOVERNORATES: GovernorateOption[] = [
  { id: 'cairo', name: 'القاهرة', shippingEgp: 75, eta: 'خلال 24 – 48 ساعة' },
  { id: 'giza', name: 'الجيزة والشيخ زايد وأكتوبر', shippingEgp: 75, eta: 'خلال 24 – 48 ساعة' },
  { id: 'alex', name: 'الإسكندرية', shippingEgp: 90, eta: 'خلال 2 – 3 أيام عمل' },
  { id: 'delta', name: 'الدلتا (المنصورة · طنطا · الزقازيق · دمياط)', shippingEgp: 100, eta: 'خلال 2 – 4 أيام عمل' },
  { id: 'canal', name: 'مدن القناة (الإسماعيلية · بورسعيد · السويس)', shippingEgp: 100, eta: 'خلال 2 – 4 أيام عمل' },
  { id: 'redsea', name: 'البحر الأحمر وشرم الشيخ والغردقة', shippingEgp: 120, eta: 'خلال 3 – 5 أيام عمل' },
  { id: 'upper', name: 'صعيد مصر (أسيوط · المنيا · الأقصر · أسوان)', shippingEgp: 120, eta: 'خلال 3 – 5 أيام عمل' },
];

export const FREE_SHIPPING_THRESHOLD_EGP = 1500;

export type PaymentMethodId = 'instapay' | 'vodafone_cash' | 'card' | 'fawry' | 'cod';

export interface PaymentMethodInfo {
  id: PaymentMethodId;
  title: string;
  subtitle: string;
  feeEgp: number;
  badgeText: string;
}

export const PAYMENT_METHODS: PaymentMethodInfo[] = [
  {
    id: 'instapay',
    title: 'إنستا باي (InstaPay)',
    subtitle: 'تحويل لحظي من أي بنك مصري عبر عنوان الدفع السريع بدون رسوم إضافية',
    feeEgp: 0,
    badgeText: 'الأسرع · بدون رسوم',
  },
  {
    id: 'vodafone_cash',
    title: 'فودافون كاش والمحافظ الإلكترونية',
    subtitle: 'يدعم فودافون كاش، اتصالات كاش، أورنج كاش، و WE Pay بالجنيه المصري',
    feeEgp: 0,
    badgeText: 'دفع فوري بالموبايل',
  },
  {
    id: 'card',
    title: 'بطاقة ميزة / فيزا / ماستركارد',
    subtitle: 'دفع إلكتروني مشفّر بالعملة المحلية (ج.م) مع خيار التقسيط البنكي',
    feeEgp: 0,
    badgeText: 'ميزة · Visa · Mastercard',
  },
  {
    id: 'fawry',
    title: 'فوري باي (Fawry)',
    subtitle: 'احصل على كود دفع فوري وادفع نقداً في أقرب منفذ فوري خلال 48 ساعة',
    feeEgp: 0,
    badgeText: 'أكثر من 300 ألف منفذ',
  },
  {
    id: 'cod',
    title: 'الدفع عند الاستلام',
    subtitle: 'ادفع نقداً أو ببطاقتك عبر ماكينة المندوب عند استلام الطلب',
    feeEgp: 25,
    badgeText: 'رسوم تحصيل 25 ج.م (مجاناً فوق 2,000 ج.م)',
  },
];

export function formatEgp(amount: number): string {
  return `${amount.toLocaleString('en-US')} ج.م`;
}
