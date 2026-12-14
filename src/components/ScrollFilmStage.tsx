import React, { useMemo, useState } from 'react';
import { ASSETS, PRODUCTS, Product, formatEgp } from '../data/products';

interface ScrollFilmStageProps {
  inCatalog: boolean;
  cartCount: number;
  favorites: string[];
  onToggleFavorite: (productId: string) => void;
  onAddToCart: (product: Product, variantId?: string) => void;
  onQuickView: (product: Product) => void;
  onOpenCart: () => void;
  onOpenSearch: () => void;
  onOpenAccount: () => void;
  onOpenMenu: () => void;
  onOpenConcierge: () => void;
}

// 6 curated 4-card groupings for the 6 interactive pager dots in Beat 4
const PAGER_SETS: number[][] = [
  [0, 1, 2, 3], // The 4 classic tins
  [4, 5, 6, 7], // Latte, Hojicha, Whisk, Bowl
  [8, 9, 0, 3], // Sets & Ceremonial reserve
  [1, 4, 2, 5], // Daily & Flavored
  [0, 6, 7, 8], // Build your ritual
  [3, 1, 9, 2], // Bestsellers
];

export const ScrollFilmStage: React.FC<ScrollFilmStageProps> = ({
  inCatalog,
  cartCount,
  favorites,
  onToggleFavorite,
  onAddToCart,
  onQuickView,
  onOpenCart,
  onOpenSearch,
  onOpenAccount,
  onOpenMenu,
  onOpenConcierge,
}) => {
  const [dotIndex, setDotIndex] = useState(0);

  const stageProducts = useMemo(() => {
    const indices = PAGER_SETS[dotIndex] || PAGER_SETS[0];
    return indices.map((i) => PRODUCTS[i]).filter(Boolean);
  }, [dotIndex]);

  return (
    <>
      {/* Fixed Navigation */}
      <header className={`nav ${inCatalog ? 'scrolled-catalog' : ''}`}>
        <a href="#s1" className="nav-logo" aria-label="ورق / سكون — الصفحة الرئيسية">
          <span>ورق</span>
          <span className="slash">/</span>
          <span>سكون</span>
        </a>

        <nav className="nav-links-center" aria-label="التنقل الرئيسي">
          <a href="#s1">المطحنة</a>
          <a href="#s2">السكب</a>
          <a href="#s3">الرشفة</a>
          <a href="#s3" data-to-shop="1">
            اختر كوبك
          </a>
          <a href="#catalog">المتجر الكامل</a>
        </nav>

        <div className="nav-right">
          <button type="button" className="nav-login" onClick={onOpenAccount}>
            طلباتي
          </button>
          <button type="button" className="nav-signin" onClick={onOpenCart}>
            تسوق الآن
          </button>
          <button
            type="button"
            className="nav-ico"
            onClick={onOpenSearch}
            aria-label="بحث في المنتجات"
            title="بحث"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <circle cx="10.5" cy="10.5" r="6.5" />
              <path d="M15.5 15.5l5 5" />
            </svg>
          </button>
          <button
            type="button"
            className="nav-ico"
            onClick={onOpenCart}
            aria-label="سلة التسوق"
            title="سلة التسوق"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
              <path d="M5.5 9h13l-1.2 11h-10.6z" />
              <path d="M8.7 9V7.2a3.3 3.3 0 0 1 6.6 0V9" />
              <path d="M6 13.2h12" />
            </svg>
            {cartCount > 0 && <span className="nav-bag-count">{cartCount}</span>}
          </button>
          <button
            type="button"
            className="nav-ico"
            onClick={onOpenMenu}
            aria-label="القائمة"
            title="القائمة"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <path d="M3 6.5h18M3 12h18M3 17.5h18" />
            </svg>
          </button>
        </div>
      </header>

      {/* Fixed Pinned Continuous Film Backdrop */}
      <div id="film" aria-hidden="true">
        <canvas id="cf" />
        <div className="fade" id="fdf" />
      </div>

      {/* BEAT 1: GRIND (#s1) */}
      <section className="sec" id="s1" aria-label="الطحن بالحجر">
        <div className="stage">
          <img
            id="still1"
            className="media-layer"
            src={ASSETS.heroStill}
            alt="مطحنة شاي حجرية تقليدية فوق وعاء خزفي"
            referrerPolicy="no-referrer"
          />
          <video
            id="loop1"
            className="media-layer"
            src={ASSETS.heroLoop}
            muted
            loop
            playsInline
            autoPlay
            preload="auto"
            crossOrigin="anonymous"
          />
          <div className="fade" id="fd1" />

          {/* Rising Explode Word behind the stone mill */}
          <div id="word" aria-hidden="true">
            <div className="w1">
              <em>مـطـ</em>
              <span>حـون</span>
            </div>
            <div className="w2">بالحجر</div>
          </div>
        </div>

        {/* Hero text scrolls away normally while the stage stays pinned */}
        <div id="hero-text">
          <div className="frame" id="f1">
            <div className="crumb rv">
              <span>الرئيسية</span>
              <i aria-hidden="true" />
              <span>المطحنة</span>
            </div>

            <h1 className="big calm rv">هدوء</h1>
            <div className="big mill rv" aria-hidden="true">
              مطحنة
            </div>

            <p className="copy rv">
              أدوات تقليدية، وطقوس معاصرة.
              <br />
              أنقى ماتشا يابانية مطحونة على
              <br />
              حجر الجرانيت ببطءٍ يمنح يومك
              <br />
              سكينةً وصفاءً لا يزول.
            </p>

            <div className="cta rv">
              <a href="#catalog" className="pill">
                تسوّق الآن
              </a>
              <a href="#s2" className="circ" aria-label="الانتقال إلى خطوة السكب">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 12H5M11 6l-6 6 6 6" />
                </svg>
              </a>
            </div>

            <a href="#s2" className="slide rv" aria-label="استمر بالتمرير للأسفل">
              <div className="slide-bar" />
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 12H4M10 6l-6 6 6 6" />
              </svg>
            </a>
          </div>
        </div>
      </section>

      {/* BEAT 2: POUR (#s2) */}
      <section className="sec" id="s2" aria-label="السكب والخفق">
        <img
          id="still2"
          className="media-layer"
          src={ASSETS.pourStill}
          alt="سكب الماء الساخن فوق بودرة الماتشا داخل وعاء خزفي"
          referrerPolicy="no-referrer"
        />
        <div className="frame" id="f2">
          <div className="crumb">
            <span>الرئيسية</span>
            <i aria-hidden="true" />
            <span>السكب</span>
          </div>

          <div className="big matcha" aria-hidden="true">
            ماتشا
          </div>
          <h2 className="big pourw">اسكب</h2>

          <svg className="pour-arrow" viewBox="0 0 150 40" fill="none" aria-hidden="true">
            <path d="M2 28 C40 25 90 22 135 18" stroke="#1A2817" strokeWidth="2" strokeLinecap="round" />
            <path d="M118 6 L138 18 L121 31 Z" fill="#1A2817" />
          </svg>

          <p className="copy">
            ماء دافئ، وبودرة ناعمة كالحرير.
            <br />
            لحظةٌ خضراء صافية تعيد لك
            <br />
            التركيز في منتصف يومك.
          </p>

          <div className="cta">
            <a href="#catalog" className="pill">
              تسوّق الآن
            </a>
            <a href="#s3" className="circ" aria-label="الانتقال إلى الرشفة">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5M11 6l-6 6 6 6" />
              </svg>
            </a>
          </div>

          <a href="#s3" className="slide" aria-label="التالي: الرشفة">
            <div className="slide-bar" />
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 12H4M10 6l-6 6 6 6" />
            </svg>
          </a>
        </div>
      </section>

      {/* BEAT 3 & 4: SIP -> SHOP (#s3) */}
      <section className="sec" id="s3" aria-label="الرشفة والمتجر">
        <div className="stage">
          {/* Beat 3: Sip */}
          <div id="sipwrap">
            <img
              id="still3"
              className="media-layer"
              src={ASSETS.sipStill}
              alt="قطرات الماتشا الخضراء تنساب نحو طبق خزفي واسع"
              referrerPolicy="no-referrer"
            />
            <video
              id="loop3"
              className="media-layer"
              src={ASSETS.sipLoop}
              muted
              loop
              playsInline
              preload="auto"
              crossOrigin="anonymous"
            />
            <div className="fade" id="fd3" />

            <div className="frame" id="f3">
              <div className="crumb">
                <span>الرئيسية</span>
                <i aria-hidden="true" />
                <span>الرشفة</span>
              </div>
              <h2 className="big sip1">رشفة</h2>
              <div className="big sip2" aria-hidden="true">
                رشفة
              </div>
            </div>
          </div>

          {/* Beat 4: Shop Panel */}
          <div id="shop">
            <img
              id="shopimg"
              className="media-layer"
              src={ASSETS.shopStill}
              alt="وعاء ماتشا خزفي مرقّش على طاولة حجرية"
              referrerPolicy="no-referrer"
            />

            <div className="frame" id="f4">
              <div className="crumb bz" style={{ '--d': '0s' } as React.CSSProperties}>
                <span>الرئيسية</span>
                <i aria-hidden="true" />
                <span>المتجر</span>
              </div>

              <h2 className="big head">
                <span className="head-line">
                  <span className="wd bz" style={{ '--d': '0s' } as React.CSSProperties}>
                    اخـتـر
                  </span>
                </span>
                <span className="head-line">
                  <span className="wd bz" style={{ '--d': '0.08s' } as React.CSSProperties}>
                    كوبك
                  </span>
                  <span className="wd bz" style={{ '--d': '0.16s' } as React.CSSProperties}>
                    المفضّل
                  </span>
                </span>
              </h2>

              {/* Decorative hand-drawn swoosh + stars */}
              <svg className="swoosh" viewBox="0 0 560 230" fill="none" aria-hidden="true">
                <path
                  className="ln"
                  pathLength={1}
                  d="M330 36 C400 0 470 20 440 58 C400 104 300 92 250 128 C200 164 120 170 70 192"
                  stroke="#1A2817"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                />
                <path
                  className="st"
                  style={{ '--sd': '0.55s' } as React.CSSProperties}
                  d="M378 30 l3 -9 l3 9 l9 3 l-9 3 l-3 9 l-3 -9 l-9 -3z"
                  fill="#1A2817"
                />
                <path
                  className="st"
                  style={{ '--sd': '0.75s' } as React.CSSProperties}
                  d="M72 182 l3 -10 l3 10 l10 3 l-10 3 l-3 10 l-3 -10 l-10 -3z"
                  fill="#1A2817"
                />
                <path
                  className="st"
                  style={{ '--sd': '0.6s' } as React.CSSProperties}
                  d="M532 88 l5 -22 l5 22 l20 5 l-20 5 l-5 22 l-5 -22 l-20 -5z"
                  fill="#1A2817"
                />
                <ellipse
                  className="st"
                  style={{ '--sd': '0.5s' } as React.CSSProperties}
                  cx="372"
                  cy="66"
                  rx="4.5"
                  ry="6"
                  transform="rotate(20 372 66)"
                  fill="#1A2817"
                />
              </svg>

              <a
                href="#catalog"
                className="pill shop-cta bz"
                style={{ '--d': '0.12s' } as React.CSSProperties}
              >
                تصفّح كل المنتجات
              </a>

              {/* Four product cards framing the centered matcha bowl */}
              <div className="cards">
                {stageProducts.map((product, idx) => {
                  const slot = idx + 1;
                  const delay = slot === 1 || slot === 4 ? '0.08s' : '0.16s';
                  const isFav = favorites.includes(product.id);

                  return (
                    <article
                      key={`${dotIndex}-${product.id}`}
                      className={`card card-${slot} bz`}
                      style={{ '--d': delay } as React.CSSProperties}
                    >
                      <div className="card-top">
                        <h4>{product.kicker}</h4>
                        <button
                          type="button"
                          className={`card-heart ${isFav ? 'active' : ''}`}
                          onClick={() => onToggleFavorite(product.id)}
                          aria-label={isFav ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
                        >
                          <svg
                            viewBox="0 0 24 24"
                            fill={isFav ? 'currentColor' : 'none'}
                            stroke="currentColor"
                            strokeWidth="1.5"
                          >
                            <path d="M12 20s-7.5-4.6-7.5-10a4.2 4.2 0 0 1 7.5-2.6A4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" />
                          </svg>
                        </button>
                      </div>

                      <div
                        className="tin"
                        onClick={() => onQuickView(product)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onQuickView(product);
                          }
                        }}
                      >
                        {product.photoUrl ? (
                          <img
                            src={product.photoUrl}
                            alt={product.name}
                            className="tin-photo"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <i
                            className="tin-sprite"
                            style={{
                              backgroundImage: `url(${ASSETS.tinsSheet})`,
                              backgroundPosition: product.spritePos || '0% 0%',
                            }}
                            aria-label={product.name}
                          />
                        )}
                      </div>

                      <div className="card-title-row">
                        <h5>{product.name}</h5>
                        <span className="card-price">{formatEgp(product.priceEgp)}</span>
                      </div>
                      <p>{product.subtitle}</p>

                      <div className="card-actions">
                        <button
                          type="button"
                          className="card-btn-fill"
                          onClick={() => onAddToCart(product)}
                        >
                          أضف للسلة
                        </button>
                        <button
                          type="button"
                          className="card-btn-out"
                          onClick={() => onQuickView(product)}
                        >
                          معاينة سريعة
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Interactive 6-dot pager */}
              <div
                className="dots bz"
                style={{ '--d': '0.16s' } as React.CSSProperties}
                role="tablist"
                aria-label="تبديل مجموعة المنتجات المعروضة"
              >
                {PAGER_SETS.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    role="tab"
                    aria-selected={dotIndex === i}
                    aria-label={`المجموعة ${i + 1}`}
                    className={`dot ${dotIndex === i ? 'on' : ''}`}
                    onClick={() => setDotIndex(i)}
                  />
                ))}
              </div>

              <a href="#catalog" className="catalog-cue bz" style={{ '--d': '0.2s' } as React.CSSProperties}>
                <span>مرّر للأسفل لمشاهدة المتجر الكامل (10 منتجات بالجنيه المصري)</span>
                <span aria-hidden="true">↓</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Fixed Floating Matcha Concierge / Support Button */}
      <button
        type="button"
        className="chat"
        onClick={onOpenConcierge}
        aria-label="دليل التحضير والمساعدة"
        title="مساعدة ودليل التحضير"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 5.5h14v10H9.5L5 19z" />
          <path d="M9 11.5c1.8 1.2 4.2 1.2 6 0" />
        </svg>
      </button>
    </>
  );
};
