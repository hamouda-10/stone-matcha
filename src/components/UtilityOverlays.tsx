import React, { useMemo, useState } from 'react';
import { X, Search, Heart, Package, ShoppingBag, Coffee, ArrowLeft } from 'lucide-react';
import { ASSETS, PAYMENT_METHODS, PRODUCTS, Product, formatEgp } from '../data/products';
import { OrderRecord } from '../types/store';

/* ================================
   SEARCH OVERLAY
================================ */
interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

export const SearchOverlay: React.FC<SearchOverlayProps> = ({
  open,
  onClose,
  onSelectProduct,
  onAddToCart,
}) => {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRODUCTS.slice(0, 5);
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.kicker.toLowerCase().includes(q) ||
        p.origin.toLowerCase().includes(q) ||
        p.tastingNotes.some((n) => n.toLowerCase().includes(q))
    );
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[76] flex items-start justify-center pt-20 px-4 bg-[#1A2817]/45 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="البحث في المتجر"
    >
      <div
        data-lenis-prevent
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-[#FAF6F3] rounded-2xl border border-[#1A2817]/12 shadow-2xl overflow-hidden"
      >
        <div className="p-4 border-b border-[#1A2817]/10 flex items-center gap-3">
          <Search className="w-5 h-5 text-[#5E625A] shrink-0" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن ماتشا احتفالية، فانيليا، مضرب خيزران، وعاء خزفي..."
            className="flex-1 bg-transparent text-sm text-[#1A2817] placeholder:text-[#5E625A]/70 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق البحث"
            className="w-8 h-8 rounded-full hover:bg-[#1A2817]/8 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto divide-y divide-[#1A2817]/8">
          {results.length === 0 ? (
            <p className="p-8 text-center text-sm text-[#5E625A]">لا توجد نتائج مطابقة لـ «{query}»</p>
          ) : (
            results.map((product) => (
              <div
                key={product.id}
                className="p-4 flex items-center gap-4 hover:bg-[#F4EEE6]/70 transition-colors"
              >
                <div
                  onClick={() => {
                    onClose();
                    onSelectProduct(product);
                  }}
                  className="w-14 h-14 rounded-lg bg-[#F4EEE6] shrink-0 overflow-hidden flex items-center justify-center cursor-pointer"
                >
                  {product.photoUrl ? (
                    <img
                      src={product.photoUrl}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div
                      className="w-[115%] h-[115%] bg-no-repeat"
                      style={{
                        backgroundImage: `url(${ASSETS.tinsSheet})`,
                        backgroundSize: '200% 200%',
                        backgroundPosition: product.spritePos || '0% 0%',
                      }}
                    />
                  )}
                </div>

                <div
                  onClick={() => {
                    onClose();
                    onSelectProduct(product);
                  }}
                  className="flex-1 min-w-0 cursor-pointer"
                >
                  <p className="text-sm font-semibold text-[#1A2817] truncate">{product.name}</p>
                  <p className="text-xs text-[#5E625A] truncate">{product.subtitle}</p>
                </div>

                <span className="text-sm font-bold text-[#1A2817] tabular-nums shrink-0">
                  {formatEgp(product.priceEgp)}
                </span>

                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(product);
                    onClose();
                  }}
                  className="px-3.5 h-8 rounded-full bg-[#1A2817] text-[#F3F1EA] text-xs font-medium hover:bg-[#3C4732] transition-colors shrink-0"
                >
                  أضف للسلة
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

/* ================================
   ACCOUNT, ORDERS & FAVORITES DRAWER
================================ */
interface AccountDrawerProps {
  open: boolean;
  orders: OrderRecord[];
  favorites: string[];
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

export const AccountDrawer: React.FC<AccountDrawerProps> = ({
  open,
  orders,
  favorites,
  onClose,
  onSelectProduct,
  onAddToCart,
}) => {
  const [tab, setTab] = useState<'orders' | 'favorites'>('orders');

  if (!open) return null;

  const favProducts = PRODUCTS.filter((p) => favorites.includes(p.id));

  return (
    <div
      className="fixed inset-0 z-[75] flex justify-end bg-[#1A2817]/40 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="طلباتي والمفضلة"
    >
      <div
        data-lenis-prevent
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md h-full bg-[#FAF6F3] border-r border-[#1A2817]/12 shadow-2xl flex flex-col"
      >
        <div className="px-6 py-5 border-b border-[#1A2817]/10 flex items-center justify-between">
          <h2 className="font-ruqaa text-2xl font-bold text-[#1A2817]">طلباتي والمفضلة</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-9 h-9 rounded-full hover:bg-[#1A2817]/8 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 pt-4 flex gap-2">
          <button
            type="button"
            onClick={() => setTab('orders')}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
              tab === 'orders' ? 'bg-[#1A2817] text-[#F3F1EA]' : 'bg-[#EFE6D6] text-[#3C4732]'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>طلباتي ({orders.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('favorites')}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
              tab === 'favorites' ? 'bg-[#1A2817] text-[#F3F1EA]' : 'bg-[#EFE6D6] text-[#3C4732]'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            <span>المفضلة ({favProducts.length})</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {tab === 'orders' ? (
            orders.length === 0 ? (
              <div className="py-16 text-center">
                <p className="font-ruqaa text-2xl text-[#1A2817]">لا توجد طلبات مسجلة بعد</p>
                <p className="mt-2 text-xs text-[#5E625A]">
                  ستظهر هنا جميع طلباتك وإيصالات الدفع فور إتمامك لأول طلب من المتجر.
                </p>
              </div>
            ) : (
              orders.map((ord) => (
                <div
                  key={ord.orderNumber}
                  className="p-4 rounded-xl bg-white border border-[#1A2817]/10 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#1A2817]">طلب #{ord.orderNumber}</span>
                    <span className="text-[#3C4732] font-medium">{ord.status}</span>
                  </div>
                  <p className="text-[#5E625A]">{ord.createdAt}</p>
                  <p className="text-[#5E625A]">
                    الدفع: {PAYMENT_METHODS.find((m) => m.id === ord.paymentMethod)?.title}
                  </p>
                  {ord.paymentMeta && (
                    <p className="p-2 rounded bg-[#F4EEE6] text-[#1A2817] font-medium">
                      {ord.paymentMeta}
                    </p>
                  )}
                  <div className="pt-2 border-t border-[#1A2817]/8 flex items-center justify-between font-bold text-sm text-[#1A2817]">
                    <span>{ord.items.reduce((s, i) => s + i.quantity, 0)} منتجات</span>
                    <span className="tabular-nums">{formatEgp(ord.totalEgp)}</span>
                  </div>
                </div>
              ))
            )
          ) : favProducts.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-ruqaa text-2xl text-[#1A2817]">قائمة المفضلة فارغة</p>
              <p className="mt-2 text-xs text-[#5E625A]">
                اضغط على أيقونة القلب بجانب أي منتج لحفظه والرجوع إليه بسهولة.
              </p>
            </div>
          ) : (
            favProducts.map((product) => (
              <div
                key={product.id}
                className="p-3.5 rounded-xl bg-white border border-[#1A2817]/10 flex items-center gap-3.5"
              >
                <div
                  onClick={() => {
                    onClose();
                    onSelectProduct(product);
                  }}
                  className="w-16 h-16 rounded-lg bg-[#F4EEE6] shrink-0 overflow-hidden flex items-center justify-center cursor-pointer"
                >
                  {product.photoUrl ? (
                    <img
                      src={product.photoUrl}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div
                      className="w-[115%] h-[115%] bg-no-repeat"
                      style={{
                        backgroundImage: `url(${ASSETS.tinsSheet})`,
                        backgroundSize: '200% 200%',
                        backgroundPosition: product.spritePos || '0% 0%',
                      }}
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold text-[#1A2817] truncate">{product.name}</h4>
                  <p className="text-xs font-bold text-[#3C4732] tabular-nums mt-0.5">
                    {formatEgp(product.priceEgp)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onAddToCart(product)}
                  className="w-9 h-9 rounded-full bg-[#1A2817] text-[#F3F1EA] flex items-center justify-center hover:bg-[#3C4732] shrink-0"
                  aria-label="أضف للسلة"
                >
                  <ShoppingBag className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

/* ================================
   QUICK NAVIGATION MENU DRAWER
================================ */
interface MenuDrawerProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (selector: string, toShop?: boolean) => void;
  onOpenAccount: () => void;
  onOpenCart: () => void;
}

export const MenuDrawer: React.FC<MenuDrawerProps> = ({
  open,
  onClose,
  onNavigate,
  onOpenAccount,
  onOpenCart,
}) => {
  if (!open) return null;

  const links = [
    { label: '01. المطحنة الحجرية', sub: 'الطحن البطيء لأوراق التينتشا', target: '#s1', toShop: false },
    { label: '02. السكب والخفق', sub: 'ماء 78° ورغوة مخملية', target: '#s2', toShop: false },
    { label: '03. لحظة الرشفة', sub: 'صفاء الأخضر الزمردي', target: '#s3', toShop: false },
    { label: '04. اختر كوبك المفضّل', sub: 'أشهر 4 أصناف حول الوعاء', target: '#s3', toShop: true },
    { label: '05. المتجر الكامل', sub: '10 منتجات بالأسعار المصرية', target: '#catalog', toShop: false },
  ];

  return (
    <div
      className="fixed inset-0 z-[75] flex justify-end bg-[#1A2817]/40 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="قائمة التنقل"
    >
      <div
        data-lenis-prevent
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm h-full bg-[#FAF6F3] border-r border-[#1A2817]/12 shadow-2xl flex flex-col p-6"
      >
        <div className="flex items-center justify-between pb-5 border-b border-[#1A2817]/10">
          <span className="font-ruqaa text-2xl font-bold text-[#1A2817]">ورق / سكون</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق القائمة"
            className="w-9 h-9 rounded-full hover:bg-[#1A2817]/8 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="mt-6 space-y-2 flex-1">
          {links.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                onClose();
                onNavigate(item.target, item.toShop);
              }}
              className="w-full p-3.5 rounded-xl text-right hover:bg-[#EFE6D6]/70 transition-colors flex items-center justify-between group"
            >
              <div>
                <p className="font-ruqaa text-xl font-bold text-[#1A2817]">{item.label}</p>
                <p className="text-xs text-[#5E625A] mt-0.5">{item.sub}</p>
              </div>
              <ArrowLeft className="w-4 h-4 text-[#5E625A] group-hover:text-[#1A2817] transition-colors" />
            </button>
          ))}
        </nav>

        <div className="pt-5 border-t border-[#1A2817]/10 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenAccount();
            }}
            className="h-10 rounded-full border border-[#1A2817]/25 text-xs font-semibold text-[#1A2817] hover:bg-[#1A2817]/6"
          >
            طلباتي والمفضلة
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenCart();
            }}
            className="h-10 rounded-full bg-[#1A2817] text-[#F3F1EA] text-xs font-semibold hover:bg-[#3C4732]"
          >
            سلة التسوق
          </button>
        </div>
      </div>
    </div>
  );
};

/* ================================
   CONCIERGE & BREWING GUIDE POPOVER
================================ */
interface ConciergeModalProps {
  open: boolean;
  onClose: () => void;
  onNavigateCatalog: () => void;
}

export const ConciergeModal: React.FC<ConciergeModalProps> = ({
  open,
  onClose,
  onNavigateCatalog,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[74] flex items-end justify-start p-4 sm:p-6 bg-[#1A2817]/25"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="دليل تحضير الماتشا وخدمة العملاء"
    >
      <div
        data-lenis-prevent
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm bg-[#FAF6F3] rounded-2xl border border-[#1A2817]/12 shadow-2xl overflow-hidden mb-14"
      >
        <div className="p-5 bg-[#1A2817] text-[#F3F1EA] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Coffee className="w-5 h-5 text-[#98A648]" />
            <div>
              <h3 className="font-ruqaa text-xl font-bold leading-none">دليل التحضير والمساعدة</h3>
              <p className="text-[11px] text-[#F3F1EA]/75 mt-1">خدمة عملاء ورق / سكون — القاهرة</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs text-[#5E625A] leading-relaxed">
          <div>
            <h4 className="font-semibold text-[#1A2817] mb-1">كيف تحضّر كوب ماتشا مثالي؟</h4>
            <p>
              انخل 2 جم (ملعقة خيزران ونصف) في وعاء دافئ، أضف 60 مل ماء بدرجة 78° مئوية (غير مغلي)، واخفق بسرعة بحركة W لمدة 25 ثانية حتى تتكوّن رغوة ناعمة.
            </p>
          </div>

          <div className="pt-3 border-t border-[#1A2817]/10">
            <h4 className="font-semibold text-[#1A2817] mb-1">الشحن والدفع في مصر</h4>
            <p>
              نشحن لجميع المحافظات خلال 24–72 ساعة. يمكنك الدفع عبر إنستا باي، فودافون كاش، ميزة/فيزا، فوري باي، أو الدفع عند الاستلام.
            </p>
          </div>

          <div className="pt-3 border-t border-[#1A2817]/10 flex items-center justify-between">
            <span>تواصل مباشر: 010-2400-8890</span>
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigateCatalog();
              }}
              className="font-semibold text-[#1A2817] underline underline-offset-4"
            >
              تصفّح المنتجات
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
