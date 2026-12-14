import React, { useMemo, useState } from 'react';
import { Heart, Search, ShoppingBag, Eye, Truck, ShieldCheck, CreditCard, Sparkles } from 'lucide-react';
import {
  ASSETS,
  CATEGORY_LABELS,
  FREE_SHIPPING_THRESHOLD_EGP,
  PRODUCTS,
  Product,
  ProductCategory,
  formatEgp,
} from '../data/products';

interface CatalogSectionProps {
  favorites: string[];
  onToggleFavorite: (productId: string) => void;
  onAddToCart: (product: Product, variantId?: string) => void;
  onQuickView: (product: Product) => void;
  onOpenCart: () => void;
  onOpenAccount: () => void;
}

type SortMode = 'featured' | 'price-asc' | 'price-desc';

const CATEGORIES: Array<'all' | ProductCategory> = ['all', 'ceremonial', 'blends', 'tools', 'sets'];

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  favorites,
  onToggleFavorite,
  onAddToCart,
  onQuickView,
  onOpenCart,
  onOpenAccount,
}) => {
  const [activeCategory, setActiveCategory] = useState<'all' | ProductCategory>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('featured');

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    let list = PRODUCTS.filter((p) => {
      if (activeCategory !== 'all' && p.category !== activeCategory) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.kicker.toLowerCase().includes(q) ||
        p.origin.toLowerCase().includes(q) ||
        p.tastingNotes.some((n) => n.toLowerCase().includes(q))
      );
    });

    if (sortMode === 'price-asc') {
      list = [...list].sort((a, b) => a.priceEgp - b.priceEgp);
    } else if (sortMode === 'price-desc') {
      list = [...list].sort((a, b) => b.priceEgp - a.priceEgp);
    } else {
      list = [...list].sort((a, b) => Number(Boolean(b.bestseller)) - Number(Boolean(a.bestseller)));
    }
    return list;
  }, [activeCategory, searchTerm, sortMode]);

  return (
    <section
      id="catalog"
      className="relative z-[2] bg-[#FAF6F3] text-[#1A2817] border-t border-[#1A2817]/10"
      aria-label="المتجر الكامل لمنتجات ورق / سكون"
    >
      {/* Editorial Header */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-20 pb-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 border-b border-[#1A2817]/10">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-medium text-[#5E625A] mb-3">
              <span>متجر ورق / سكون</span>
              <span aria-hidden="true">·</span>
              <span>الشحن لجميع محافظات مصر</span>
              <span aria-hidden="true">·</span>
              <span>الأسعار بالجنيه المصري</span>
            </div>
            <h2 className="font-ruqaa text-4xl sm:text-5xl lg:text-6xl font-bold text-[#1A2817] leading-tight">
              مجموعتنا الكاملة من الماتشا والأدوات
            </h2>
            <p className="mt-4 text-[15px] sm:text-base text-[#5E625A] leading-relaxed max-w-xl">
              من حصاد أوجي وكاغوشيما الربيعي المطحون ببطء على أحجار الجرانيت، إلى أواني التشاوان الخزفية ومضارب الخيزران اليدوية — مع شحن مبرّد وسريع داخل مصر.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-[#3C4732]">
            <span className="font-medium">
              شحن مجاني للطلبات فوق {formatEgp(FREE_SHIPPING_THRESHOLD_EGP)}
            </span>
            <span aria-hidden="true" className="text-[#1A2817]/30">
              /
            </span>
            <button
              type="button"
              onClick={onOpenCart}
              className="underline underline-offset-4 font-semibold hover:text-[#1A2817] transition-colors"
            >
              عرض سلة التسوق
            </button>
          </div>
        </div>

        {/* Filter Bar + Search + Sort */}
        <div className="mt-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 text-sm font-medium rounded-full whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#1A2817] text-[#F3F1EA]'
                      : 'bg-[#EFE6D6]/70 text-[#3C4732] hover:bg-[#EFE6D6]'
                  }`}
                >
                  {CATEGORY_LABELS[cat]}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <div className="relative flex-1 md:w-60">
              <Search className="w-4 h-4 text-[#5E625A] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="ابحث عن ماتشا، أداة، نكهة..."
                className="w-full h-10 pr-10 pl-4 rounded-full bg-white/80 border border-[#1A2817]/15 text-sm text-[#1A2817] placeholder:text-[#5E625A]/70 focus:outline-none focus:border-[#1A2817]"
              />
            </div>

            <select
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              aria-label="ترتيب المنتجات"
              className="h-10 px-4 rounded-full bg-white/80 border border-[#1A2817]/15 text-sm font-medium text-[#1A2817] focus:outline-none focus:border-[#1A2817] shrink-0"
            >
              <option value="featured">الأكثر مبيعاً</option>
              <option value="price-asc">السعر: من الأقل للأعلى</option>
              <option value="price-desc">السعر: من الأعلى للأقل</option>
            </select>
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="my-16 py-16 text-center bg-[#F4EEE6]/60 rounded-2xl border border-[#1A2817]/10">
            <p className="font-ruqaa text-2xl text-[#1A2817]">لم نجد منتجات مطابقة لبحثك</p>
            <p className="mt-2 text-sm text-[#5E625A]">جرّب كلمة أخرى أو استعرض جميع أصناف الماتشا والأدوات.</p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setActiveCategory('all');
              }}
              className="mt-5 px-6 py-2.5 rounded-full bg-[#1A2817] text-[#F3F1EA] text-sm font-medium hover:bg-[#3C4732] transition-colors"
            >
              عرض كل المنتجات
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {filteredProducts.map((product) => {
              const isFav = favorites.includes(product.id);
              return (
                <article
                  key={product.id}
                  className="group bg-[#FDFBF8] rounded-xl border border-[#1A2817]/8 overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(26,40,23,0.08)]"
                >
                  {/* Image frame */}
                  <div className="relative aspect-[4/3] bg-[#F4EEE6] overflow-hidden">
                    <div
                      onClick={() => onQuickView(product)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onQuickView(product);
                        }
                      }}
                      className="w-full h-full flex items-center justify-center cursor-pointer"
                    >
                      {product.photoUrl ? (
                        <img
                          src={product.photoUrl}
                          alt={product.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div
                          className="h-[112%] aspect-square bg-no-repeat transition-transform duration-500 group-hover:scale-105"
                          style={{
                            backgroundImage: `url(${ASSETS.tinsSheet})`,
                            backgroundSize: '200% 200%',
                            backgroundPosition: product.spritePos || '0% 0%',
                          }}
                          aria-label={product.name}
                        />
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleFavorite(product.id)}
                      aria-label={isFav ? 'إزالة من المفضلة' : 'حفظ في المفضلة'}
                      className={`absolute top-3.5 left-3.5 w-9 h-9 rounded-full bg-[#FAF6F3]/90 backdrop-blur-sm flex items-center justify-center transition-colors ${
                        isFav ? 'text-[#B44C3B]' : 'text-[#5E625A] hover:text-[#1A2817]'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                    </button>

                    {product.oldPriceEgp && (
                      <span className="absolute top-3.5 right-3.5 text-[11px] font-semibold text-[#1A2817] bg-[#FAF6F3]/90 backdrop-blur-sm px-2.5 py-1 rounded-md">
                        وفّر {formatEgp(product.oldPriceEgp - product.priceEgp)}
                      </span>
                    )}
                  </div>

                  {/* Body */}
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center gap-2 text-xs text-[#5E625A]">
                      <span className="font-medium text-[#3C4732]">{product.kicker}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{product.origin}</span>
                    </div>

                    <div className="mt-2 flex items-baseline justify-between gap-3">
                      <h3
                        onClick={() => onQuickView(product)}
                        className="text-lg font-semibold text-[#1A2817] cursor-pointer hover:text-[#3C4732] transition-colors"
                      >
                        {product.name}
                      </h3>
                      <div className="text-left shrink-0 tabular-nums">
                        <span className="text-base font-bold text-[#1A2817]">
                          {formatEgp(product.priceEgp)}
                        </span>
                        {product.oldPriceEgp && (
                          <span className="block text-xs text-[#5E625A] line-through">
                            {formatEgp(product.oldPriceEgp)}
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="mt-1.5 text-sm text-[#5E625A] line-clamp-2 leading-relaxed">
                      {product.description}
                    </p>

                    <div className="mt-3 text-xs text-[#5E625A] flex items-center gap-1.5 flex-wrap">
                      {product.tastingNotes.map((note, idx) => (
                        <React.Fragment key={note}>
                          {idx > 0 && <span aria-hidden="true">·</span>}
                          <span>{note}</span>
                        </React.Fragment>
                      ))}
                    </div>

                    <div className="mt-auto pt-5 flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => onAddToCart(product)}
                        className="flex-1 h-10 px-4 rounded-full bg-[#1A2817] text-[#F3F1EA] text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#3C4732] transition-colors whitespace-nowrap"
                      >
                        <ShoppingBag className="w-4 h-4" />
                        <span>أضف للسلة</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onQuickView(product)}
                        className="h-10 px-4 rounded-full border border-[#1A2817]/25 text-[#1A2817] text-sm font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[#1A2817]/6 transition-colors whitespace-nowrap"
                      >
                        <Eye className="w-4 h-4" />
                        <span>التفاصيل</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Egyptian Payment & Craftsmanship Trust Strip */}
      <div className="border-y border-[#1A2817]/10 bg-[#F4EEE6]/65 mt-12">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="flex items-start gap-3.5">
            <CreditCard className="w-5 h-5 text-[#3C4732] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-[#1A2817]">دفع محلي مرن بالجنيه المصري</h3>
              <p className="mt-1 text-xs text-[#5E625A] leading-relaxed">
                إنستا باي، فودافون كاش والمحافظ الإلكترونية، بطاقات ميزة وفيزا، فوري باي، أو الدفع عند الاستلام.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <Truck className="w-5 h-5 text-[#3C4732] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-[#1A2817]">توصيل سريع ومبرّد داخل مصر</h3>
              <p className="mt-1 text-xs text-[#5E625A] leading-relaxed">
                24–48 ساعة للقاهرة والجيزة، و2–4 أيام لجميع المحافظات. شحن مجاني للطلبات فوق {formatEgp(FREE_SHIPPING_THRESHOLD_EGP)}.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <Sparkles className="w-5 h-5 text-[#3C4732] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-[#1A2817]">مطحونة حديثاً في أوجي</h3>
              <p className="mt-1 text-xs text-[#5E625A] leading-relaxed">
                دفعات صغيرة مشحونة جوياً في عبوات معتمة محكمة الإغلاق لحفظ اللون الزمردي ونكهة الأومامي.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <ShieldCheck className="w-5 h-5 text-[#3C4732] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-[#1A2817]">ضمان النقاء والجودة 100%</h3>
              <p className="mt-1 text-xs text-[#5E625A] leading-relaxed">
                شاي ياباني نقي بدون سكر أو ألوان صناعية، مع استبدال واسترجاع سهل خلال 14 يوماً.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Clean Minimal Footer */}
      <footer className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-12">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-8 border-b border-[#1A2817]/10">
          <div>
            <a href="#s1" className="font-ruqaa text-3xl font-bold text-[#1A2817] inline-flex items-center gap-2">
              <span>ورق</span>
              <span className="text-[#98A648] font-sans font-normal text-xl">/</span>
              <span>سكون</span>
            </a>
            <p className="mt-2 text-sm text-[#5E625A] max-w-md">
              دار ماتشا متخصصة في الحصاد الياباني المطحون بالحجر — نُقدّم تجربة تحضير هادئة تصل إلى باب بيتك في مصر.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-[#3C4732]">
            <a href="#s1" className="hover:text-[#1A2817] transition-colors">
              القصة والطحن
            </a>
            <a href="#s2" className="hover:text-[#1A2817] transition-colors">
              طقس السكب
            </a>
            <a href="#catalog" className="hover:text-[#1A2817] transition-colors">
              كل المنتجات
            </a>
            <button type="button" onClick={onOpenAccount} className="hover:text-[#1A2817] transition-colors">
              متابعة طلباتي
            </button>
            <button type="button" onClick={onOpenCart} className="hover:text-[#1A2817] transition-colors">
              سلة التسوق
            </button>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#5E625A]">
          <p>© {new Date().getFullYear()} ورق / سكون للماتشا المطحونة بالحجر — القاهرة، مصر.</p>
          <p className="flex items-center gap-2 flex-wrap">
            <span>وسائل الدفع المعتمدة:</span>
            <span className="text-[#1A2817] font-medium">إنستا باي</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#1A2817] font-medium">فودافون كاش</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#1A2817] font-medium">ميزة / فيزا</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#1A2817] font-medium">فوري</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#1A2817] font-medium">الدفع عند الاستلام</span>
          </p>
        </div>
      </footer>
    </section>
  );
};
