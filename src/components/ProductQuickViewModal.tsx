import React, { useEffect, useState } from 'react';
import { X, Heart, Minus, Plus, ShoppingBag, Check } from 'lucide-react';
import { ASSETS, Product, formatEgp } from '../data/products';

interface ProductQuickViewModalProps {
  product: Product | null;
  isFavorite: boolean;
  onClose: () => void;
  onToggleFavorite: (productId: string) => void;
  onAddToCart: (product: Product, variantId: string, quantity: number) => void;
}

export const ProductQuickViewModal: React.FC<ProductQuickViewModalProps> = ({
  product,
  isFavorite,
  onClose,
  onToggleFavorite,
  onAddToCart,
}) => {
  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addedFlash, setAddedFlash] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedVariantId(product.variants[0]?.id || '');
      setQuantity(1);
      setAddedFlash(false);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];

  const handleAdd = () => {
    onAddToCart(product, activeVariant.id, quantity);
    setAddedFlash(true);
    window.setTimeout(() => {
      setAddedFlash(false);
      onClose();
    }, 550);
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6 bg-[#1A2817]/45 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div
        data-lenis-prevent
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[#FAF6F3] rounded-2xl border border-[#1A2817]/12 shadow-2xl grid grid-cols-1 md:grid-cols-2"
      >
        {/* Product Image Column */}
        <div className="relative bg-[#F4EEE6] min-h-[260px] md:min-h-[440px] flex items-center justify-center overflow-hidden">
          {product.photoUrl ? (
            <img
              src={product.photoUrl}
              alt={product.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <div
              className="w-[82%] aspect-square bg-no-repeat"
              style={{
                backgroundImage: `url(${ASSETS.tinsSheet})`,
                backgroundSize: '200% 200%',
                backgroundPosition: product.spritePos || '0% 0%',
              }}
              aria-label={product.name}
            />
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق المعاينة"
            className="md:hidden absolute top-3.5 left-3.5 w-9 h-9 rounded-full bg-[#FAF6F3]/90 text-[#1A2817] flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Details & Contiguous Purchase Module */}
        <div className="p-6 sm:p-7 flex flex-col">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#5E625A]">
                <span className="font-semibold text-[#3C4732]">{product.kicker}</span>
                <span aria-hidden="true">·</span>
                <span>{product.origin}</span>
              </div>
              <h3 className="mt-1.5 font-ruqaa text-3xl font-bold text-[#1A2817] leading-snug">
                {product.name}
              </h3>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className="hidden md:inline-flex w-9 h-9 rounded-full hover:bg-[#1A2817]/8 text-[#1A2817] items-center justify-center shrink-0 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="mt-3 flex items-baseline gap-3 tabular-nums">
            <span className="text-2xl font-bold text-[#1A2817]">
              {formatEgp(activeVariant.priceEgp)}
            </span>
            {product.oldPriceEgp && activeVariant.id === product.variants[0].id && (
              <span className="text-sm text-[#5E625A] line-through">
                {formatEgp(product.oldPriceEgp)}
              </span>
            )}
            <span className="text-xs text-[#3C4732]">شامل ضريبة القيمة المضافة</span>
          </div>

          <p className="mt-3.5 text-sm text-[#5E625A] leading-relaxed">{product.description}</p>

          {/* Variant Selector */}
          <div className="mt-5">
            <label className="block text-xs font-semibold text-[#1A2817] mb-2">
              اختر الحجم / العبوة
            </label>
            <div className="flex flex-wrap gap-2">
              {product.variants.map((v) => {
                const selected = v.id === activeVariant.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariantId(v.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors ${
                      selected
                        ? 'bg-[#1A2817] text-[#F3F1EA] border-[#1A2817]'
                        : 'bg-white text-[#1A2817] border-[#1A2817]/15 hover:border-[#1A2817]/40'
                    }`}
                  >
                    {v.label} — {formatEgp(v.priceEgp)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tasting & Brewing Details */}
          <div className="mt-5 pt-4 border-t border-[#1A2817]/10 space-y-2 text-xs text-[#5E625A]">
            <p>
              <strong className="text-[#1A2817] font-semibold">الحصاد: </strong>
              {product.harvest}
            </p>
            <p>
              <strong className="text-[#1A2817] font-semibold">إيحاءات الطعم: </strong>
              {product.tastingNotes.join(' · ')}
            </p>
            <p>
              <strong className="text-[#1A2817] font-semibold">طريقة التحضير المقترحة: </strong>
              {product.brewingTip}
            </p>
          </div>

          {/* Quantity + Add to Bag */}
          <div className="mt-auto pt-6 flex items-center gap-3">
            <div className="inline-flex items-center h-11 rounded-full border border-[#1A2817]/20 bg-white px-1">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="تقليل الكمية"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#1A2817] hover:bg-[#FAF6F3]"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-8 text-center text-sm font-semibold tabular-nums">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="زيادة الكمية"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#1A2817] hover:bg-[#FAF6F3]"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className="flex-1 h-11 px-5 rounded-full bg-[#1A2817] text-[#F3F1EA] text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#3C4732] transition-colors whitespace-nowrap"
            >
              {addedFlash ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>تمت الإضافة للسلة</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  <span>أضف للسلة · {formatEgp(activeVariant.priceEgp * quantity)}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onToggleFavorite(product.id)}
              aria-label={isFavorite ? 'إزالة من المفضلة' : 'حفظ في المفضلة'}
              className={`w-11 h-11 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                isFavorite
                  ? 'border-[#B44C3B] text-[#B44C3B] bg-[#B44C3B]/6'
                  : 'border-[#1A2817]/20 text-[#5E625A] hover:text-[#1A2817]'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
