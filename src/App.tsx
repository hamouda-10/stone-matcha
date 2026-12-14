/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { Product } from './data/products';
import { useFilmScrollEngine } from './hooks/useFilmScrollEngine';
import { ScrollFilmStage } from './components/ScrollFilmStage';
import { CatalogSection } from './components/CatalogSection';
import { ProductQuickViewModal } from './components/ProductQuickViewModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import {
  AccountDrawer,
  ConciergeModal,
  MenuDrawer,
  SearchOverlay,
} from './components/UtilityOverlays';
import { CartItem, OrderRecord } from './types/store';

const STORAGE_CART = 'leafstill_cart_v1';
const STORAGE_FAVS = 'leafstill_favs_v1';
const STORAGE_ORDERS = 'leafstill_orders_v1';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [cart, setCart] = useState<CartItem[]>(() => readStorage<CartItem[]>(STORAGE_CART, []));
  const [favorites, setFavorites] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_FAVS, ['origin-ceremonial', 'blend-gold-reserve'])
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    readStorage<OrderRecord[]>(STORAGE_ORDERS, [])
  );

  const [inCatalog, setInCatalog] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [conciergeOpen, setConciergeOpen] = useState(false);

  const [couponCode, setCouponCode] = useState('');
  const [discountRate, setDiscountRate] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  const anyOverlayOpen =
    Boolean(quickViewProduct) ||
    cartOpen ||
    checkoutOpen ||
    searchOpen ||
    accountOpen ||
    menuOpen ||
    conciergeOpen;

  const handleCatalogScrollChange = useCallback((val: boolean) => {
    setInCatalog(val);
  }, []);

  const { scrollToTarget } = useFilmScrollEngine({
    paused: anyOverlayOpen,
    onCatalogScrollChange: handleCatalogScrollChange,
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CART, JSON.stringify(cart));
    } catch {}
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_FAVS, JSON.stringify(favorites));
    } catch {}
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ORDERS, JSON.stringify(orders));
    } catch {}
  }, [orders]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2400);
  }, []);

  const handleToggleFavorite = useCallback(
    (productId: string) => {
      setFavorites((prev) => {
        const exists = prev.includes(productId);
        const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
        showToast(exists ? 'تمت الإزالة من المفضلة' : 'تم الحفظ في المفضلة');
        return next;
      });
    },
    [showToast]
  );

  const handleAddToCart = useCallback(
    (product: Product, variantId?: string, quantity = 1) => {
      const variant =
        product.variants.find((v) => v.id === variantId) || product.variants[0];
      const key = `${product.id}::${variant.id}`;

      setCart((prev) => {
        const idx = prev.findIndex((i) => i.key === key);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + quantity };
          return copy;
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            variantId: variant.id,
            variantLabel: variant.label,
            name: product.name,
            priceEgp: variant.priceEgp,
            quantity,
            photoUrl: product.photoUrl,
            spritePos: product.spritePos,
          },
        ];
      });

      showToast(`تمت إضافة «${product.name}» إلى السلة`);
    },
    [showToast]
  );

  const handleUpdateQty = useCallback((key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const handleApplyCoupon = useCallback((rawCode: string) => {
    const code = rawCode.trim().toUpperCase();
    if (code === 'MATCHA10' || code === 'SUKOON10') {
      setCouponCode(code);
      setDiscountRate(0.1);
      return { ok: true, message: 'تم تفعيل خصم 10% بنجاح!' };
    }
    if (code === 'EGYPT15') {
      setCouponCode(code);
      setDiscountRate(0.15);
      return { ok: true, message: 'تم تفعيل خصم 15% بنجاح!' };
    }
    setCouponCode('');
    setDiscountRate(0);
    return { ok: false, message: 'كود الخصم غير صالح. جرّب MATCHA10 للحصول على خصم 10%.' };
  }, []);

  const handleOrderComplete = useCallback((order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
    setCouponCode('');
    setDiscountRate(0);
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <main className="relative min-h-screen bg-[#FAF6F3]">
      {/* Four-Beat Continuous Scroll Film Story (Grind -> Pour -> Sip -> Shop) */}
      <ScrollFilmStage
        inCatalog={inCatalog}
        cartCount={cartCount}
        favorites={favorites}
        onToggleFavorite={handleToggleFavorite}
        onAddToCart={(product) => handleAddToCart(product)}
        onQuickView={(product) => setQuickViewProduct(product)}
        onOpenCart={() => setCartOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenAccount={() => setAccountOpen(true)}
        onOpenMenu={() => setMenuOpen(true)}
        onOpenConcierge={() => setConciergeOpen(true)}
      />

      {/* Expanded Arabic Matcha Storefront Catalog in EGP */}
      <CatalogSection
        favorites={favorites}
        onToggleFavorite={handleToggleFavorite}
        onAddToCart={(product) => handleAddToCart(product)}
        onQuickView={(product) => setQuickViewProduct(product)}
        onOpenCart={() => setCartOpen(true)}
        onOpenAccount={() => setAccountOpen(true)}
      />

      {/* Quick View / Product Detail Modal */}
      <ProductQuickViewModal
        product={quickViewProduct}
        isFavorite={quickViewProduct ? favorites.includes(quickViewProduct.id) : false}
        onClose={() => setQuickViewProduct(null)}
        onToggleFavorite={handleToggleFavorite}
        onAddToCart={handleAddToCart}
      />

      {/* Shopping Bag Drawer */}
      <CartDrawer
        open={cartOpen}
        items={cart}
        couponCode={couponCode}
        discountRate={discountRate}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onApplyCoupon={handleApplyCoupon}
        onProceedCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      {/* Egyptian Local Payment Checkout Modal */}
      <CheckoutModal
        open={checkoutOpen}
        items={cart}
        discountRate={discountRate}
        onClose={() => setCheckoutOpen(false)}
        onOrderComplete={handleOrderComplete}
      />

      {/* Search, Account/Orders, Quick Menu & Concierge */}
      <SearchOverlay
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={(p) => setQuickViewProduct(p)}
        onAddToCart={(p) => handleAddToCart(p)}
      />

      <AccountDrawer
        open={accountOpen}
        orders={orders}
        favorites={favorites}
        onClose={() => setAccountOpen(false)}
        onSelectProduct={(p) => setQuickViewProduct(p)}
        onAddToCart={(p) => handleAddToCart(p)}
      />

      <MenuDrawer
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onNavigate={(selector, toShop) => {
          const offset = toShop ? window.innerHeight * 0.55 * 0.92 : 0;
          scrollToTarget(selector, offset);
        }}
        onOpenAccount={() => setAccountOpen(true)}
        onOpenCart={() => setCartOpen(true)}
      />

      <ConciergeModal
        open={conciergeOpen}
        onClose={() => setConciergeOpen(false)}
        onNavigateCatalog={() => scrollToTarget('#catalog', 0)}
      />

      {/* Subtle Toast Confirmation */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-1/2 translate-x-1/2 z-[90] px-5 py-2.5 rounded-full bg-[#1A2817] text-[#F3F1EA] text-xs font-medium shadow-xl flex items-center gap-2 pointer-events-none"
        >
          <Check className="w-3.5 h-3.5 text-[#98A648]" />
          <span>{toast}</span>
        </div>
      )}
    </main>
  );
}
