import React, { useEffect, useState } from 'react';
import {
  X,
  CheckCircle2,
  Copy,
  Check,
  Smartphone,
  CreditCard,
  Banknote,
  Building2,
  Receipt,
  ArrowRight,
  Lock,
} from 'lucide-react';
import {
  FREE_SHIPPING_THRESHOLD_EGP,
  GOVERNORATES,
  PAYMENT_METHODS,
  PaymentMethodId,
  formatEgp,
} from '../data/products';
import { CartItem, OrderRecord } from '../types/store';

interface CheckoutModalProps {
  open: boolean;
  items: CartItem[];
  discountRate: number;
  onClose: () => void;
  onOrderComplete: (order: OrderRecord) => void;
}

type CheckoutStep = 'shipping' | 'payment' | 'confirmed';

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  open,
  items,
  discountRate,
  onClose,
  onOrderComplete,
}) => {
  const [step, setStep] = useState<CheckoutStep>('shipping');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [governorateId, setGovernorateId] = useState(GOVERNORATES[0].id);
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('instapay');
  const [instapayRef, setInstapayRef] = useState('');
  const [walletNumber, setWalletNumber] = useState('');
  const [walletProvider, setWalletProvider] = useState('فودافون كاش');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [useInstallment, setUseInstallment] = useState(false);

  const [copiedHandle, setCopiedHandle] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (open) {
      setStep('shipping');
      setFormError('');
      setConfirmedOrder(null);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const gov = GOVERNORATES.find((g) => g.id === governorateId) || GOVERNORATES[0];
  const subtotalEgp = items.reduce((s, i) => s + i.priceEgp * i.quantity, 0);
  const discountEgp = Math.round(subtotalEgp * discountRate);
  const netSubtotal = Math.max(0, subtotalEgp - discountEgp);
  const shippingEgp = netSubtotal >= FREE_SHIPPING_THRESHOLD_EGP ? 0 : gov.shippingEgp;
  const codFeeEgp = paymentMethod === 'cod' && netSubtotal < 2000 ? 25 : 0;
  const totalEgp = netSubtotal + shippingEgp + codFeeEgp;

  const handleCopy = (val: string) => {
    navigator.clipboard?.writeText(val).catch(() => {});
    setCopiedHandle(true);
    window.setTimeout(() => setCopiedHandle(false), 1800);
  };

  const handleContinueToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedPhone = phone.replace(/\s+/g, '');
    if (customerName.trim().length < 3) {
      setFormError('يرجى إدخال الاسم الكامل للمستلم.');
      return;
    }
    if (!/^01[0125][0-9]{8}$/.test(cleanedPhone)) {
      setFormError('يرجى إدخال رقم موبايل مصري صحيح مكوّن من 11 رقماً (يبدأ بـ 010 أو 011 أو 012 أو 015).');
      return;
    }
    if (address.trim().length < 8) {
      setFormError('يرجى إدخال العنوان التفصيلي (الحي، الشارع، رقم العقار).');
      return;
    }
    setFormError('');
    setStep('payment');
  };

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    let paymentMeta = '';
    if (paymentMethod === 'vodafone_cash') {
      const cleaned = walletNumber.replace(/\s+/g, '');
      if (!/^01[0125][0-9]{8}$/.test(cleaned)) {
        setFormError('يرجى إدخال رقم المحفظة الإلكترونية الصحيح (11 رقماً).');
        return;
      }
      paymentMeta = `${walletProvider} — ${cleaned}`;
    } else if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 16 || cardExpiry.trim().length < 4 || cardCvv.trim().length < 3) {
        setFormError('يرجى استكمال بيانات بطاقة ميزة / فيزا / ماستركارد.');
        return;
      }
      paymentMeta = `بطاقة تنتهي بـ ${digits.slice(-4)}${useInstallment ? ' · تقسيط 6 شهور بدون فوائد' : ''}`;
    } else if (paymentMethod === 'instapay') {
      paymentMeta = instapayRef.trim()
        ? `مرجع إنستا باي: ${instapayRef.trim()}`
        : 'بانتظار تأكيد تحويل إنستا باي إلى leafstill@instapay';
    } else if (paymentMethod === 'fawry') {
      const fawryCode = String(Math.floor(700000000 + Math.random() * 299999999));
      paymentMeta = `كود فوري باي: ${fawryCode} (صالح 48 ساعة)`;
    } else {
      paymentMeta = 'الدفع نقداً أو بالبطاقة عند الاستلام';
    }

    const orderNumber = `LS-${Math.floor(1000 + Math.random() * 9000)}`;
    const record: OrderRecord = {
      orderNumber,
      createdAt: new Date().toLocaleDateString('ar-EG', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      customerName: customerName.trim(),
      phone: phone.trim(),
      governorate: gov.name,
      address: `${address.trim()}${notes.trim() ? ` — ملاحظات: ${notes.trim()}` : ''}`,
      paymentMethod,
      paymentMeta,
      items: [...items],
      subtotalEgp,
      discountEgp,
      shippingEgp,
      codFeeEgp,
      totalEgp,
      status: paymentMethod === 'fawry' ? 'بانتظار سداد كود فوري' : 'تم التأكيد — جاري التجهيز للشحن',
    };

    setConfirmedOrder(record);
    setStep('confirmed');
    onOrderComplete(record);
  };

  const renderMethodIcon = (id: PaymentMethodId) => {
    switch (id) {
      case 'instapay':
        return <Building2 className="w-5 h-5" />;
      case 'vodafone_cash':
        return <Smartphone className="w-5 h-5" />;
      case 'card':
        return <CreditCard className="w-5 h-5" />;
      case 'fawry':
        return <Receipt className="w-5 h-5" />;
      case 'cod':
        return <Banknote className="w-5 h-5" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-6 bg-[#1A2817]/50 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="إتمام الطلب والدفع"
    >
      <div
        data-lenis-prevent
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-[#FAF6F3] rounded-2xl border border-[#1A2817]/12 shadow-2xl"
      >
        {/* Top bar */}
        <div className="sticky top-0 z-10 px-6 py-4 bg-[#FAF6F3]/95 backdrop-blur-sm border-b border-[#1A2817]/10 flex items-center justify-between">
          <div>
            <h2 className="font-ruqaa text-2xl font-bold text-[#1A2817]">
              {step === 'confirmed' ? 'تم استلام طلبك بنجاح' : 'إتمام الطلب — الدفع بالجنيه المصري'}
            </h2>
            {step !== 'confirmed' && (
              <div className="mt-1 flex items-center gap-2 text-xs text-[#5E625A]">
                <span className={step === 'shipping' ? 'text-[#1A2817] font-semibold' : ''}>
                  1. بيانات الشحن
                </span>
                <span aria-hidden="true">/</span>
                <span className={step === 'payment' ? 'text-[#1A2817] font-semibold' : ''}>
                  2. وسيلة الدفع المصرية
                </span>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-9 h-9 rounded-full hover:bg-[#1A2817]/8 flex items-center justify-center text-[#1A2817]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step 3: Confirmed Receipt */}
        {step === 'confirmed' && confirmedOrder ? (
          <div className="p-6 sm:p-10 max-w-2xl mx-auto">
            <div className="text-center">
              <div className="w-14 h-14 mx-auto rounded-full bg-[#98A648]/15 text-[#3C4732] flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <p className="mt-4 text-xs font-semibold text-[#3C4732]">
                رقم الطلب #{confirmedOrder.orderNumber} · {confirmedOrder.status}
              </p>
              <h3 className="mt-1.5 font-ruqaa text-3xl sm:text-4xl font-bold text-[#1A2817]">
                شكراً لك يا {confirmedOrder.customerName.split(' ')[0]}
              </h3>
              <p className="mt-2 text-sm text-[#5E625A]">
                تجهّز طلبيتك بعناية من دفعة الماتشا الطازجة. مدة التوصيل المتوقعة إلى {confirmedOrder.governorate}:{' '}
                <strong className="text-[#1A2817]">{gov.eta}</strong>.
              </p>
            </div>

            <div className="mt-7 p-5 rounded-xl bg-[#FDFBF8] border border-[#1A2817]/10 space-y-3 text-sm">
              <div className="flex items-center justify-between border-b border-[#1A2817]/8 pb-3">
                <span className="text-[#5E625A]">طريقة الدفع</span>
                <span className="font-semibold text-[#1A2817]">
                  {PAYMENT_METHODS.find((m) => m.id === confirmedOrder.paymentMethod)?.title}
                </span>
              </div>
              {confirmedOrder.paymentMeta && (
                <div className="p-3 rounded-lg bg-[#F4EEE6] text-xs text-[#1A2817] flex items-center justify-between gap-3">
                  <span className="font-medium">{confirmedOrder.paymentMeta}</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(confirmedOrder.paymentMeta || '')}
                    className="inline-flex items-center gap-1 text-[#3C4732] font-semibold shrink-0"
                  >
                    {copiedHandle ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedHandle ? 'تم النسخ' : 'نسخ'}</span>
                  </button>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-[#5E625A]">العنوان</span>
                <span className="text-[#1A2817] text-left max-w-[65%]">{confirmedOrder.address}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5E625A]">رقم الهاتف</span>
                <span className="text-[#1A2817] tabular-nums" dir="ltr">
                  {confirmedOrder.phone}
                </span>
              </div>
              <div className="pt-3 border-t border-[#1A2817]/10 space-y-1.5">
                {confirmedOrder.items.map((it) => (
                  <div key={it.key} className="flex items-center justify-between text-xs text-[#5E625A]">
                    <span>
                      {it.name} ({it.variantLabel}) × {it.quantity}
                    </span>
                    <span className="tabular-nums text-[#1A2817] font-medium">
                      {formatEgp(it.priceEgp * it.quantity)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="pt-3 border-t border-[#1A2817]/10 flex items-center justify-between font-bold text-base text-[#1A2817]">
                <span>الإجمالي النهائي</span>
                <span className="tabular-nums">{formatEgp(confirmedOrder.totalEgp)}</span>
              </div>
            </div>

            <div className="mt-7 flex justify-center">
              <button
                type="button"
                onClick={onClose}
                className="px-8 h-11 rounded-full bg-[#1A2817] text-[#F3F1EA] text-sm font-medium hover:bg-[#3C4732] transition-colors"
              >
                العودة إلى المتجر
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Form Column */}
            <div className="lg:col-span-7 p-6 sm:p-7">
              {formError && (
                <div className="mb-5 p-3.5 rounded-xl bg-[#B44C3B]/10 border border-[#B44C3B]/25 text-xs font-medium text-[#8C2F20]">
                  {formError}
                </div>
              )}

              {step === 'shipping' ? (
                <form onSubmit={handleContinueToPayment} className="space-y-4">
                  <h3 className="text-base font-semibold text-[#1A2817]">بيانات التوصيل داخل مصر</h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#3C4732] mb-1.5">
                        الاسم الكامل *
                      </label>
                      <input
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="مثال: أحمد محمود"
                        className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#1A2817]/15 text-sm focus:outline-none focus:border-[#1A2817]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#3C4732] mb-1.5">
                        رقم الموبايل المصري *
                      </label>
                      <input
                        type="tel"
                        required
                        dir="ltr"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="01012345678"
                        className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#1A2817]/15 text-sm text-right tabular-nums focus:outline-none focus:border-[#1A2817]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#3C4732] mb-1.5">
                      المحافظة *
                    </label>
                    <select
                      value={governorateId}
                      onChange={(e) => setGovernorateId(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#1A2817]/15 text-sm focus:outline-none focus:border-[#1A2817]"
                    >
                      {GOVERNORATES.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name} — {netSubtotal >= FREE_SHIPPING_THRESHOLD_EGP ? 'شحن مجاني' : formatEgp(g.shippingEgp)} ({g.eta})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#3C4732] mb-1.5">
                      العنوان التفصيلي *
                    </label>
                    <input
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="المنطقة، اسم الشارع، رقم العمارة، الدور والشقة"
                      className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#1A2817]/15 text-sm focus:outline-none focus:border-[#1A2817]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#3C4732] mb-1.5">
                      ملاحظات للمندوب أو رسالة إهداء (اختياري)
                    </label>
                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="مثال: الاتصال قبل الوصول بنصف ساعة..."
                      className="w-full p-3.5 rounded-xl bg-white border border-[#1A2817]/15 text-sm focus:outline-none focus:border-[#1A2817]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full h-12 rounded-full bg-[#1A2817] text-[#F3F1EA] text-sm font-semibold hover:bg-[#3C4732] transition-colors"
                  >
                    المتابعة لاختيار وسيلة الدفع
                  </button>
                </form>
              ) : (
                <form onSubmit={handleConfirmOrder} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold text-[#1A2817]">
                      اختر وسيلة الدفع بالجنيه المصري
                    </h3>
                    <button
                      type="button"
                      onClick={() => setStep('shipping')}
                      className="text-xs font-medium text-[#3C4732] inline-flex items-center gap-1 hover:text-[#1A2817]"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                      <span>تعديل العنوان</span>
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {PAYMENT_METHODS.map((method) => {
                      const active = paymentMethod === method.id;
                      return (
                        <div
                          key={method.id}
                          className={`rounded-xl border transition-colors ${
                            active
                              ? 'border-[#1A2817] bg-white'
                              : 'border-[#1A2817]/12 bg-[#FDFBF8] hover:border-[#1A2817]/30'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setPaymentMethod(method.id)}
                            className="w-full p-4 flex items-start gap-3.5 text-right"
                          >
                            <div
                              className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                                active ? 'bg-[#1A2817] text-[#F3F1EA]' : 'bg-[#EFE6D6] text-[#3C4732]'
                              }`}
                            >
                              {renderMethodIcon(method.id)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2 flex-wrap">
                                <span className="text-sm font-semibold text-[#1A2817]">
                                  {method.title}
                                </span>
                                <span className="text-[11px] font-medium text-[#3C4732]">
                                  {method.badgeText}
                                </span>
                              </div>
                              <p className="mt-0.5 text-xs text-[#5E625A] leading-relaxed">
                                {method.subtitle}
                              </p>
                            </div>
                          </button>

                          {/* Dynamic sub-fields per Egyptian payment method */}
                          {active && method.id === 'instapay' && (
                            <div className="px-4 pb-4 pt-1 border-t border-[#1A2817]/8 space-y-3">
                              <div className="p-3 rounded-lg bg-[#F4EEE6] flex items-center justify-between gap-2">
                                <div className="text-xs">
                                  <span className="text-[#5E625A] block">عنوان إنستا باي الرسمي (IPA):</span>
                                  <strong className="text-[#1A2817] font-mono text-sm" dir="ltr">
                                    leafstill@instapay
                                  </strong>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleCopy('leafstill@instapay')}
                                  className="px-3 py-1.5 rounded-lg bg-white border border-[#1A2817]/15 text-xs font-medium text-[#1A2817] inline-flex items-center gap-1.5"
                                >
                                  {copiedHandle ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                                  <span>{copiedHandle ? 'تم النسخ' : 'نسخ'}</span>
                                </button>
                              </div>
                              <input
                                type="text"
                                value={instapayRef}
                                onChange={(e) => setInstapayRef(e.target.value)}
                                placeholder="رقم العملية أو حسابك على إنستا باي (اختياري الآن)"
                                className="w-full h-10 px-3 rounded-lg bg-[#FAF6F3] border border-[#1A2817]/15 text-xs focus:outline-none focus:border-[#1A2817]"
                              />
                            </div>
                          )}

                          {active && method.id === 'vodafone_cash' && (
                            <div className="px-4 pb-4 pt-2 border-t border-[#1A2817]/8 space-y-3">
                              <div className="flex flex-wrap gap-1.5">
                                {['فودافون كاش', 'اتصالات كاش', 'أورنج كاش', 'WE Pay'].map((prov) => (
                                  <button
                                    key={prov}
                                    type="button"
                                    onClick={() => setWalletProvider(prov)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                                      walletProvider === prov
                                        ? 'bg-[#1A2817] text-[#F3F1EA] border-[#1A2817]'
                                        : 'bg-[#FAF6F3] text-[#1A2817] border-[#1A2817]/15'
                                    }`}
                                  >
                                    {prov}
                                  </button>
                                ))}
                              </div>
                              <input
                                type="tel"
                                dir="ltr"
                                value={walletNumber}
                                onChange={(e) => setWalletNumber(e.target.value)}
                                placeholder="رقم المحفظة الإلكترونية (010xxxxxxxx)"
                                className="w-full h-10 px-3 rounded-lg bg-[#FAF6F3] border border-[#1A2817]/15 text-xs text-right tabular-nums focus:outline-none focus:border-[#1A2817]"
                              />
                            </div>
                          )}

                          {active && method.id === 'card' && (
                            <div className="px-4 pb-4 pt-2 border-t border-[#1A2817]/8 space-y-3">
                              <input
                                type="text"
                                dir="ltr"
                                maxLength={19}
                                value={cardNumber}
                                onChange={(e) => setCardNumber(e.target.value)}
                                placeholder="رقم البطاقة (ميزة / فيزا / ماستركارد)"
                                className="w-full h-10 px-3 rounded-lg bg-[#FAF6F3] border border-[#1A2817]/15 text-xs text-right tabular-nums focus:outline-none focus:border-[#1A2817]"
                              />
                              <div className="grid grid-cols-2 gap-3">
                                <input
                                  type="text"
                                  dir="ltr"
                                  maxLength={5}
                                  value={cardExpiry}
                                  onChange={(e) => setCardExpiry(e.target.value)}
                                  placeholder="MM/YY"
                                  className="w-full h-10 px-3 rounded-lg bg-[#FAF6F3] border border-[#1A2817]/15 text-xs text-right tabular-nums focus:outline-none focus:border-[#1A2817]"
                                />
                                <input
                                  type="password"
                                  dir="ltr"
                                  maxLength={4}
                                  value={cardCvv}
                                  onChange={(e) => setCardCvv(e.target.value)}
                                  placeholder="CVV"
                                  className="w-full h-10 px-3 rounded-lg bg-[#FAF6F3] border border-[#1A2817]/15 text-xs text-right tabular-nums focus:outline-none focus:border-[#1A2817]"
                                />
                              </div>
                              {totalEgp >= 1000 && (
                                <label className="flex items-center gap-2 text-xs text-[#3C4732] cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={useInstallment}
                                    onChange={(e) => setUseInstallment(e.target.checked)}
                                    className="accent-[#1A2817]"
                                  />
                                  <span>
                                    تقسيط على 6 شهور بدون فوائد ({formatEgp(Math.ceil(totalEgp / 6))} / شهرياً)
                                  </span>
                                </label>
                              )}
                            </div>
                          )}

                          {active && method.id === 'fawry' && (
                            <div className="px-4 pb-4 pt-2 border-t border-[#1A2817]/8 text-xs text-[#5E625A]">
                              بمجرد تأكيد الطلب سيظهر لك كود دفع فوري باي مكون من 9 أرقام للسداد في أي منفذ فوري أو تطبيق myFawry خلال 48 ساعة.
                            </div>
                          )}

                          {active && method.id === 'cod' && (
                            <div className="px-4 pb-4 pt-2 border-t border-[#1A2817]/8 text-xs text-[#5E625A]">
                              يمكنك الدفع نقداً أو ببطاقتك البنكية للمندوب عند استلام الطلب وفحص العبوة.
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="submit"
                    className="w-full h-12 rounded-full bg-[#1A2817] text-[#F3F1EA] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#3C4732] transition-colors"
                  >
                    <Lock className="w-4 h-4" />
                    <span>تأكيد الطلب الآن · {formatEgp(totalEgp)}</span>
                  </button>
                </form>
              )}
            </div>

            {/* Order Summary Column */}
            <aside className="lg:col-span-5 p-6 sm:p-7 bg-[#F4EEE6]/65 border-t lg:border-t-0 lg:border-r border-[#1A2817]/10">
              <h3 className="text-sm font-semibold text-[#1A2817] mb-4">ملخص الطلب</h3>
              <div className="space-y-3 max-h-60 overflow-y-auto pl-1">
                {items.map((it) => (
                  <div key={it.key} className="flex items-start justify-between gap-3 text-xs">
                    <div>
                      <p className="font-semibold text-[#1A2817]">{it.name}</p>
                      <p className="text-[#5E625A]">
                        {it.variantLabel} × {it.quantity}
                      </p>
                    </div>
                    <span className="font-semibold text-[#1A2817] tabular-nums shrink-0">
                      {formatEgp(it.priceEgp * it.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-5 pt-4 border-t border-[#1A2817]/10 space-y-2 text-xs">
                <div className="flex justify-between text-[#5E625A]">
                  <span>المجموع الفرعي</span>
                  <span className="tabular-nums">{formatEgp(subtotalEgp)}</span>
                </div>
                {discountEgp > 0 && (
                  <div className="flex justify-between text-[#3C4732] font-medium">
                    <span>الخصم</span>
                    <span className="tabular-nums">- {formatEgp(discountEgp)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#5E625A]">
                  <span>الشحن ({gov.name})</span>
                  <span className="tabular-nums">{shippingEgp === 0 ? 'مجاني' : formatEgp(shippingEgp)}</span>
                </div>
                {codFeeEgp > 0 && (
                  <div className="flex justify-between text-[#5E625A]">
                    <span>رسوم الدفع عند الاستلام</span>
                    <span className="tabular-nums">{formatEgp(codFeeEgp)}</span>
                  </div>
                )}
                <div className="pt-3 border-t border-[#1A2817]/10 flex justify-between text-base font-bold text-[#1A2817]">
                  <span>الإجمالي المستحق</span>
                  <span className="tabular-nums">{formatEgp(totalEgp)}</span>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-[#1A2817]/10 text-[11px] text-[#5E625A] space-y-1.5 leading-relaxed">
                <p>· جميع المعاملات مقوّمة بالجنيه المصري (EGP) بدون رسوم تحويل عملة.</p>
                <p>· تغليف محكم عازل للحرارة والضوء لضمان وصول الماتشا طازجة.</p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};
