import React, { useEffect, useState } from 'react';
import { X, Plus, Minus, Trash2, ShoppingBag, Tag, ArrowLeft } from 'lucide-react';
import { ASSETS, FREE_SHIPPING_THRESHOLD_EGP, formatEgp } from '../data/products';
import { CartItem } from '../types/store';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  couponCode: string;
  discountRate: number;
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onApplyCoupon: (code: string) => { ok: boolean; message: string };
  onProceedCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  couponCode,
  discountRate,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onApplyCoupon,
  onProceedCheckout,
}) => {
  const [couponInput, setCouponInput] = useState(couponCode);
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const subtotal = items.reduce((sum, it) => sum + it.priceEgp * it.quantity, 0);
  const discountEgp = Math.round(subtotal * discountRate);
  const afterDiscount = Math.max(0, subtotal - discountEgp);
  const remainingForFreeShip = Math.max(0, FREE_SHIPPING_THRESHOLD_EGP - afterDiscount);
  const shipProgress = Math.min(100, (afterDiscount / FREE_SHIPPING_THRESHOLD_EGP) * 100);

  const handleCouponSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onApplyCoupon(couponInput);
    setCouponMsg({ ok: res.ok, text: res.message });
  };

  return (
    <div
      className="fixed inset-0 z-[75] flex justify-end bg-[#1A2817]/40 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="سلة التسوق"
    >
      <div
        data-lenis-prevent
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md h-full bg-[#FAF6F3] border-r border-[#1A2817]/12 shadow-2xl flex flex-col"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#1A2817]/10 flex items-center justify-between">
          <div>
            <h2 className="font-ruqaa text-2xl font-bold text-[#1A2817]">سلة التسوق</h2>
            <p className="text-xs text-[#5E625A] mt-0.5 tabular-nums">
              {items.reduce((s, i) => s + i.quantity, 0)} قطعة · الدفع بالجنيه المصري
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق السلة"
            className="w-9 h-9 rounded-full hover:bg-[#1A2817]/8 flex items-center justify-center text-[#1A2817]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free shipping progress */}
        {items.length > 0 && (
          <div className="px-6 py-3.5 bg-[#F4EEE6]/80 border-b border-[#1A2817]/8">
            <p className="text-xs text-[#3C4732] font-medium">
              {remainingForFreeShip === 0
                ? 'ممتاز! طلبك مؤهل للشحن المجاني داخل مصر.'
                : `أضف منتجات بقيمة ${formatEgp(remainingForFreeShip)} للحصول على شحن مجاني داخل مصر.`}
            </p>
            <div className="mt-2 h-1.5 rounded-full bg-[#1A2817]/10 overflow-hidden">
              <div
                className="h-full bg-[#98A648] rounded-full transition-all duration-300"
                style={{ width: `${shipProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Item list */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <div className="w-14 h-14 rounded-full bg-[#EFE6D6] flex items-center justify-center text-[#3C4732]">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <p className="mt-4 font-ruqaa text-2xl text-[#1A2817]">سلتك فارغة حالياً</p>
              <p className="mt-1.5 text-sm text-[#5E625A] max-w-xs">
                اكتشف أصناف الماتشا الاحتفالية وأدوات التحضير اليابانية المطحونة بالحجر.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 px-6 py-2.5 rounded-full bg-[#1A2817] text-[#F3F1EA] text-sm font-medium hover:bg-[#3C4732] transition-colors"
              >
                متابعة التسوق
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.key}
                className="flex gap-3.5 pb-4 border-b border-[#1A2817]/8 last:border-b-0"
              >
                <div className="w-20 h-20 rounded-lg bg-[#F4EEE6] shrink-0 overflow-hidden flex items-center justify-center">
                  {item.photoUrl ? (
                    <img
                      src={item.photoUrl}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div
                      className="w-[115%] h-[115%] bg-no-repeat"
                      style={{
                        backgroundImage: `url(${ASSETS.tinsSheet})`,
                        backgroundSize: '200% 200%',
                        backgroundPosition: item.spritePos || '0% 0%',
                      }}
                    />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-sm font-semibold text-[#1A2817] truncate">{item.name}</h4>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.key)}
                      aria-label="حذف المنتج"
                      className="text-[#5E625A] hover:text-[#B44C3B] p-1 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-[#5E625A] mt-0.5">{item.variantLabel}</p>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center h-8 rounded-full border border-[#1A2817]/15 bg-white">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.key, -1)}
                        aria-label="تقليل الكمية"
                        className="w-7 h-7 rounded-full flex items-center justify-center text-[#1A2817] hover:bg-[#FAF6F3]"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-7 text-center text-xs font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.key, 1)}
                        aria-label="زيادة الكمية"
                        className="w-7 h-7 rounded-full flex items-center justify-center text-[#1A2817] hover:bg-[#FAF6F3]"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <span className="text-sm font-bold text-[#1A2817] tabular-nums">
                      {formatEgp(item.priceEgp * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Summary + Coupon + Checkout CTA */}
        {items.length > 0 && (
          <div className="p-6 border-t border-[#1A2817]/10 bg-[#FDFBF8] space-y-4">
            <form onSubmit={handleCouponSubmit} className="flex items-center gap-2">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 text-[#5E625A] absolute right-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="كود خصم (جرّب MATCHA10)"
                  className="w-full h-9 pr-9 pl-3 rounded-lg bg-white border border-[#1A2817]/15 text-xs text-[#1A2817] placeholder:text-[#5E625A]/70 focus:outline-none focus:border-[#1A2817]"
                />
              </div>
              <button
                type="submit"
                className="h-9 px-4 rounded-lg border border-[#1A2817] text-xs font-medium text-[#1A2817] hover:bg-[#1A2817] hover:text-[#F3F1EA] transition-colors shrink-0"
              >
                تطبيق
              </button>
            </form>
            {couponMsg && (
              <p className={`text-xs ${couponMsg.ok ? 'text-[#3C4732] font-medium' : 'text-[#B44C3B]'}`}>
                {couponMsg.text}
              </p>
            )}

            <div className="space-y-1.5 text-sm">
              <div className="flex items-center justify-between text-[#5E625A]">
                <span>المجموع الفرعي</span>
                <span className="tabular-nums">{formatEgp(subtotal)}</span>
              </div>
              {discountEgp > 0 && (
                <div className="flex items-center justify-between text-[#3C4732] font-medium">
                  <span>خصم الكوبون ({Math.round(discountRate * 100)}%)</span>
                  <span className="tabular-nums">- {formatEgp(discountEgp)}</span>
                </div>
              )}
              <div className="flex items-center justify-between text-xs text-[#5E625A]">
                <span>الشحن</span>
                <span>{remainingForFreeShip === 0 ? 'مجاني' : 'يُحسب حسب المحافظة'}</span>
              </div>
              <div className="pt-2 border-t border-[#1A2817]/10 flex items-center justify-between font-bold text-base text-[#1A2817]">
                <span>الإجمالي التقديري</span>
                <span className="tabular-nums">{formatEgp(afterDiscount)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onProceedCheckout}
              className="w-full h-12 rounded-full bg-[#1A2817] text-[#F3F1EA] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#3C4732] transition-colors"
            >
              <span>إتمام الطلب واختيار وسيلة الدفع</span>
              <ArrowLeft className="w-4 h-4" />
            </button>

            <p className="text-[11px] text-center text-[#5E625A]">
              يدعم إنستا باي · فودافون كاش · ميزة / فيزا · فوري · الدفع عند الاستلام
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
