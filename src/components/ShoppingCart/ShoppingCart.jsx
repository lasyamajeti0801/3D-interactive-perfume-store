import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Lock,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useCartStore } from '../../store/cartStore';
import { PERFUME_BY_ID, PRICING_CONFIG } from '../../data/perfumes';

export function CartToast() {
  const toast = useCartStore((s) => s.lastAddedToast);
  const clearToast = useCartStore((s) => s.clearToast);
  const openCart = useCartStore((s) => s.openCart);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(clearToast, 3200);
    return () => clearTimeout(t);
  }, [toast, clearToast]);

  if (!toast) return null;

  return (
    <div className="fixed top-20 right-4 sm:right-6 z-50 animate-hud-enter">
      <div className="glass-dark-luxury text-[#FFFDF9] px-4 py-3 rounded-2xl shadow-luxury flex items-center gap-3 max-w-xs border border-[#DFBE7E]/60">
        <CheckCircle2 className="w-5 h-5 text-[#DFBE7E] shrink-0" />
        <div className="text-xs leading-snug">
          <p className="font-semibold text-[#FFFDF9]">
            Added {toast.name} ({toast.size})
          </p>
          <p className="text-[#EED9AE]/80">
            Qty {toast.quantity} added to your Velora bag
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            clearToast();
            openCart();
          }}
          className="ml-1 px-2.5 py-1 rounded-lg bg-[#C9A256] text-[#1A130D] text-[10px] font-bold uppercase tracking-wider shrink-0"
        >
          View
        </button>
      </div>
    </div>
  );
}

const INITIAL_FORM = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  pincode: '',
  paymentMethod: 'upi',
};

export function ShoppingCartDrawer() {
  const isOpen = useCartStore((s) => s.isOpen);
  const closeCart = useCartStore((s) => s.closeCart);
  const items = useCartStore((s) => s.items);
  const removeItem = useCartStore((s) => s.removeItem);
  const increaseQuantity = useCartStore((s) => s.increaseQuantity);
  const decreaseQuantity = useCartStore((s) => s.decreaseQuantity);
  const changeItemSize = useCartStore((s) => s.changeItemSize);
  const clearCart = useCartStore((s) => s.clearCart);

  const [step, setStep] = useState('bag'); // 'bag' | 'checkout' | 'confirmed'
  const [form, setForm] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState('');
  const [orderSummary, setOrderSummary] = useState(null);

  useEffect(() => {
    if (!isOpen) {
      setStep('bag');
      setFormError('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const totalCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  const total = subtotal;

  const handleFieldChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (formError) setFormError('');
  };

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    if (
      !form.fullName.trim() ||
      !form.email.trim() ||
      !form.phone.trim() ||
      !form.address.trim() ||
      !form.city.trim() ||
      !form.pincode.trim()
    ) {
      setFormError('Please fill in all delivery details to complete your order.');
      return;
    }

    const orderNumber = `VLR-${Math.floor(100000 + Math.random() * 900000)}`;
    setOrderSummary({
      orderNumber,
      customerName: form.fullName.trim(),
      email: form.email.trim(),
      itemCount: totalCount,
      total,
      paymentMethod: form.paymentMethod,
    });
    clearCart();
    setForm(INITIAL_FORM);
    setStep('confirmed');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#1A130D]/55 backdrop-blur-sm">
      <div className="flex-1" onClick={closeCart} aria-hidden="true" />
      <aside
        className="w-full max-w-md h-full bg-[#FFFDF9] border-l border-[#C9A256]/45 shadow-luxury flex flex-col"
        aria-label="Shopping Bag"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#C9A256]/25 bg-gradient-to-r from-[#FAF2E3] to-[#FFFDF9] flex items-center justify-between">
          <div className="flex items-center gap-3">
            {step === 'checkout' ? (
              <button
                type="button"
                onClick={() => setStep('bag')}
                aria-label="Back to shopping bag"
                className="w-10 h-10 rounded-full bg-[#1A130D] text-[#DFBE7E] flex items-center justify-center border border-[#C9A256]/50 hover:bg-[#2E2217] transition"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            ) : (
              <div className="w-10 h-10 rounded-full bg-[#1A130D] text-[#DFBE7E] flex items-center justify-center border border-[#C9A256]/50">
                <ShoppingBag className="w-4 h-4" />
              </div>
            )}
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#1A130D] leading-none">
                {step === 'checkout'
                  ? 'Boutique Checkout'
                  : step === 'confirmed'
                  ? 'Order Confirmed'
                  : 'Your Shopping Bag'}
              </h2>
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#8C6723] mt-1">
                {step === 'confirmed'
                  ? 'Maison Velora Concierge'
                  : `${totalCount} ${totalCount === 1 ? 'Creation' : 'Creations'} Selected`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeCart}
            aria-label="Close shopping bag"
            className="w-9 h-9 rounded-full border border-[#C9A256]/35 flex items-center justify-center text-[#2E2217] hover:bg-[#F2E8D8] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Content */}
        {step === 'confirmed' && orderSummary ? (
          <div className="flex-1 overflow-y-auto luxury-scroll p-6 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-900/10 border border-emerald-700/30 flex items-center justify-center mb-4">
              <CheckCircle2 className="w-8 h-8 text-emerald-700" />
            </div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#8C6723] font-semibold">
              Thank You, {orderSummary.customerName}
            </p>
            <h3 className="font-display text-3xl font-semibold text-[#1A130D] mt-1">
              Reservation Confirmed
            </h3>
            <p className="text-sm text-[#6A5640] mt-2 leading-relaxed max-w-xs">
              Your Maison Velora fragrances are being prepared in our ivory &amp;
              gold presentation coffret.
            </p>

            <div className="w-full mt-6 p-4 rounded-2xl bg-[#FAF4E8] border border-[#C9A256]/35 text-left space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#6A5640]">Order Reference</span>
                <span className="font-bold text-[#1A130D]">
                  {orderSummary.orderNumber}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6A5640]">Creations</span>
                <span className="font-semibold text-[#2E2217]">
                  {orderSummary.itemCount} items
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6A5640]">Payment Mode</span>
                <span className="font-semibold uppercase text-[#2E2217]">
                  {orderSummary.paymentMethod}
                </span>
              </div>
              <div className="pt-2 border-t border-[#C9A256]/25 flex justify-between text-sm">
                <span className="font-display font-semibold text-[#1A130D]">
                  Order Total
                </span>
                <span className="font-display font-bold text-[#1A130D]">
                  {PRICING_CONFIG.symbol}
                  {orderSummary.total.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setStep('bag');
                closeCart();
              }}
              className="mt-6 w-full py-3.5 px-5 rounded-xl bg-[#1A130D] text-[#FFFDF9] border border-[#C9A256]/60 text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#2E2217] transition"
            >
              Return to Showroom
            </button>
          </div>
        ) : step === 'checkout' ? (
          <form
            onSubmit={handlePlaceOrder}
            className="flex-1 flex flex-col overflow-hidden"
          >
            <div className="flex-1 overflow-y-auto luxury-scroll p-5 space-y-4">
              {/* Compact Order Summary */}
              <div className="p-3.5 rounded-2xl bg-[#FAF4E8]/80 border border-[#C9A256]/30 space-y-2">
                <p className="text-[10px] uppercase tracking-[0.18em] font-semibold text-[#8C6723]">
                  Order Summary ({totalCount} items)
                </p>
                <div className="space-y-1.5 max-h-32 overflow-y-auto luxury-scroll pr-1">
                  {items.map((item) => (
                    <div
                      key={item.key}
                      className="flex items-center justify-between text-xs text-[#2E2217]"
                    >
                      <span className="truncate pr-2">
                        {item.name} ({item.size}) × {item.quantity}
                      </span>
                      <span className="font-semibold shrink-0">
                        {PRICING_CONFIG.symbol}
                        {(item.unitPrice * item.quantity).toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="pt-2 border-t border-[#C9A256]/25 flex justify-between items-baseline">
                  <span className="text-xs font-semibold text-[#4A3928]">
                    Total Payable
                  </span>
                  <span className="font-display text-xl font-bold text-[#1A130D]">
                    {PRICING_CONFIG.symbol}
                    {total.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Delivery Form */}
              <div className="space-y-3">
                <p className="text-[10px] uppercase tracking-[0.18em] font-semibold text-[#8C6723]">
                  Delivery Information
                </p>
                <input
                  type="text"
                  placeholder="Full Name"
                  value={form.fullName}
                  onChange={(e) => handleFieldChange('fullName', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFDF9] border border-[#C9A256]/40 text-xs text-[#1A130D] placeholder-[#8C6723]/60 focus:outline-none focus:border-[#B08738]"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="email"
                    placeholder="Email Address"
                    value={form.email}
                    onChange={(e) => handleFieldChange('email', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFDF9] border border-[#C9A256]/40 text-xs text-[#1A130D] placeholder-[#8C6723]/60 focus:outline-none focus:border-[#B08738]"
                  />
                  <input
                    type="tel"
                    placeholder="Phone Number"
                    value={form.phone}
                    onChange={(e) => handleFieldChange('phone', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFDF9] border border-[#C9A256]/40 text-xs text-[#1A130D] placeholder-[#8C6723]/60 focus:outline-none focus:border-[#B08738]"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Street Address & Apartment"
                  value={form.address}
                  onChange={(e) => handleFieldChange('address', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFDF9] border border-[#C9A256]/40 text-xs text-[#1A130D] placeholder-[#8C6723]/60 focus:outline-none focus:border-[#B08738]"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    placeholder="City"
                    value={form.city}
                    onChange={(e) => handleFieldChange('city', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFDF9] border border-[#C9A256]/40 text-xs text-[#1A130D] placeholder-[#8C6723]/60 focus:outline-none focus:border-[#B08738]"
                  />
                  <input
                    type="text"
                    placeholder="PIN Code"
                    value={form.pincode}
                    onChange={(e) => handleFieldChange('pincode', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFDF9] border border-[#C9A256]/40 text-xs text-[#1A130D] placeholder-[#8C6723]/60 focus:outline-none focus:border-[#B08738]"
                  />
                </div>
              </div>

              {/* Payment Method */}
              <div className="space-y-2">
                <p className="text-[10px] uppercase tracking-[0.18em] font-semibold text-[#8C6723]">
                  Payment Method
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'upi', label: 'UPI' },
                    { id: 'card', label: 'Card' },
                    { id: 'cod', label: 'Cash on Delivery' },
                  ].map((method) => (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() =>
                        handleFieldChange('paymentMethod', method.id)
                      }
                      className={`py-2.5 px-2 rounded-xl border text-[11px] font-semibold transition ${
                        form.paymentMethod === method.id
                          ? 'bg-[#1A130D] text-[#DFBE7E] border-[#C9A256]'
                          : 'bg-[#FFFDF9] text-[#4A3928] border-[#C9A256]/35 hover:border-[#C9A256]'
                      }`}
                    >
                      {method.label}
                    </button>
                  ))}
                </div>
              </div>

              {formError && (
                <p className="text-xs text-rose-700 font-medium">{formError}</p>
              )}
            </div>

            {/* Checkout Footer */}
            <div className="p-5 border-t border-[#C9A256]/30 bg-gradient-to-t from-[#F5EBD9] to-[#FFFDF9] space-y-2.5">
              <button
                type="submit"
                className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#C9A256] via-[#DFBE7E] to-[#B08738] text-[#1A130D] font-semibold text-xs tracking-[0.18em] uppercase hover:brightness-105 transition shadow-md flex items-center justify-center gap-2"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>
                  Complete Order · {PRICING_CONFIG.symbol}
                  {total.toLocaleString('en-IN')}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setStep('bag')}
                className="w-full py-2.5 rounded-xl border border-[#C9A256]/40 text-xs font-semibold uppercase tracking-wider text-[#4A3928] hover:bg-[#F2E8D8] transition"
              >
                Back to Shopping Bag
              </button>
            </div>
          </form>
        ) : (
          <>
            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto luxury-scroll p-5 space-y-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center px-6">
                  <div className="w-16 h-16 rounded-full bg-[#FAF2E3] border border-[#C9A256]/35 flex items-center justify-center mb-4">
                    <ShoppingBag className="w-7 h-7 text-[#B08738]" />
                  </div>
                  <h3 className="font-display text-2xl text-[#2E2217] font-semibold">
                    Your Bag is Empty
                  </h3>
                  <p className="text-sm text-[#6A5640] mt-2 leading-relaxed">
                    Explore the left and right galleries of the Velora showroom
                    and click any bottle to inspect it in 360° 3D.
                  </p>
                </div>
              ) : (
                items.map((item) => {
                  const perfume = PERFUME_BY_ID[item.perfumeId];
                  return (
                    <div
                      key={item.key}
                      className="p-3.5 rounded-2xl bg-[#FAF4E8]/75 border border-[#C9A256]/30 flex gap-3.5 items-start"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-20 object-cover rounded-xl border border-[#C9A256]/30 shrink-0 bg-[#FFFDF9]"
                      />

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-[10px] uppercase tracking-[0.18em] text-[#8C6723] font-semibold">
                              {item.collection}
                            </p>
                            <h4 className="font-display text-lg font-semibold text-[#1A130D] leading-tight truncate">
                              {item.name}
                            </h4>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(item.key)}
                            aria-label={`Remove ${item.name}`}
                            className="text-[#8C6723]/70 hover:text-rose-700 p-1 transition"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Size selector inside cart */}
                        <div className="flex items-center gap-1.5 mt-2">
                          {['50ml', '100ml'].map((sz) => (
                            <button
                              key={sz}
                              type="button"
                              onClick={() =>
                                perfume &&
                                changeItemSize(item.key, perfume, sz)
                              }
                              className={`px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider border transition ${
                                item.size === sz
                                  ? 'bg-[#1A130D] text-[#DFBE7E] border-[#C9A256]'
                                  : 'bg-[#FFFDF9] text-[#4A3928] border-[#C9A256]/30 hover:border-[#C9A256]'
                              }`}
                            >
                              {sz}
                            </button>
                          ))}
                          <span className="text-[11px] text-[#6A5640] ml-auto">
                            {PRICING_CONFIG.symbol}
                            {item.unitPrice.toLocaleString('en-IN')} each
                          </span>
                        </div>

                        {/* Quantity + Line Subtotal */}
                        <div className="flex items-center justify-between mt-3">
                          <div className="inline-flex items-center rounded-lg bg-[#FFFDF9] border border-[#C9A256]/35">
                            <button
                              type="button"
                              onClick={() => decreaseQuantity(item.key)}
                              aria-label="Decrease quantity"
                              className="w-7 h-7 flex items-center justify-center text-[#2E2217] hover:bg-[#F2E8D8] rounded-l-lg"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2.5 text-xs font-bold text-[#1A130D]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => increaseQuantity(item.key)}
                              aria-label="Increase quantity"
                              className="w-7 h-7 flex items-center justify-center text-[#2E2217] hover:bg-[#F2E8D8] rounded-r-lg"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <span className="font-display text-lg font-bold text-[#1A130D]">
                            {PRICING_CONFIG.symbol}
                            {(item.unitPrice * item.quantity).toLocaleString(
                              'en-IN'
                            )}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Cart Summary Footer */}
            {items.length > 0 && (
              <div className="p-5 border-t border-[#C9A256]/30 bg-gradient-to-t from-[#F5EBD9] to-[#FFFDF9] space-y-3.5">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#4A3928]">
                    <span>Subtotal ({totalCount} items)</span>
                    <span className="font-medium">
                      {PRICING_CONFIG.symbol}
                      {subtotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#4A3928]">
                    <span>Boutique Gift Presentation</span>
                    <span className="text-[#8C6723] font-medium inline-flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> Complimentary
                    </span>
                  </div>
                  <div className="pt-2 border-t border-[#C9A256]/25 flex justify-between items-baseline">
                    <span className="font-display text-xl font-semibold text-[#1A130D]">
                      Total
                    </span>
                    <span className="font-display text-2xl font-bold text-[#1A130D]">
                      {PRICING_CONFIG.symbol}
                      {total.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#C9A256] via-[#DFBE7E] to-[#B08738] text-[#1A130D] font-semibold text-xs tracking-[0.18em] uppercase hover:brightness-105 transition shadow-md flex items-center justify-center gap-2"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Proceed to Checkout</span>
                </button>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={clearCart}
                    className="px-4 py-2.5 rounded-xl border border-[#C9A256]/40 text-xs font-semibold uppercase tracking-wider text-[#4A3928] hover:bg-[#F2E8D8] transition"
                  >
                    Clear Bag
                  </button>
                  <button
                    type="button"
                    onClick={closeCart}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-[#1A130D] text-[#FFFDF9] border border-[#C9A256]/60 text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#2E2217] transition"
                  >
                    Continue Exploring
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </aside>
    </div>
  );
}
