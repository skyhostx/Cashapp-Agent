import React, { useState, useEffect } from 'react';
import { CartItem } from '../types';
import {
  calculateOrderPricing,
  formatUsd,
  getCartItemUnitPrice,
  NO_DISCOUNT_MAX_USD,
  OFFICIAL_PROMO_CODE,
  PROMO_DISCOUNT_PERCENT,
  PROMO_MIN_ORDER_USD,
} from '../utils/pricing';
import {
  ShoppingBag,
  X,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShieldCheck,
  Zap,
  Tag,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Layers,
} from 'lucide-react';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  promoCode: string;
  onPromoCodeChange: (code: string) => void;
  onUpdateQuantity: (cartKey: string, quantity: number) => void;
  onRemoveItem: (cartKey: string) => void;
  onProceedToCheckout: (appliedPromoCode?: string) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  promoCode,
  onPromoCodeChange,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
}) => {
  const [promoInput, setPromoInput] = useState(promoCode);

  useEffect(() => {
    setPromoInput(promoCode);
  }, [promoCode, isOpen]);

  if (!isOpen) return null;

  const totalUnits = items.reduce((acc, item) => acc + item.quantity, 0);
  const subtotalUsd = items.reduce(
    (acc, item) => acc + getCartItemUnitPrice(item) * item.quantity,
    0
  );
  const pricing = calculateOrderPricing(subtotalUsd, promoCode);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    onPromoCodeChange(promoInput.trim().toUpperCase());
  };

  const handleRemovePromo = () => {
    setPromoInput('');
    onPromoCodeChange('');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#0d141b] border-l border-slate-800 shadow-2xl flex flex-col justify-between">
          {/* Top Bar */}
          <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#00D632] text-black font-black flex items-center justify-center">
                <ShoppingBag className="w-4 h-4 text-black" />
              </div>
              <div>
                <h3 className="text-base font-black text-white font-['Outfit',sans-serif]">
                  Your Cart ({items.length} {items.length === 1 ? 'variant' : 'variants'} &bull; {totalUnits} qty)
                </h3>
                <span className="text-[11px] text-emerald-400 font-medium">
                  Instant Crypto Checkout
                </span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Item List */}
          <div className="p-5 flex-1 overflow-y-auto space-y-4">
            {items.length === 0 ? (
              <div className="text-center py-16 space-y-3">
                <div className="w-16 h-16 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-slate-500">
                  <ShoppingBag className="w-8 h-8 stroke-1" />
                </div>
                <div className="text-base font-bold text-white">Your cart is empty</div>
                <p className="text-xs text-slate-400 max-w-xs mx-auto">
                  Explore our verified BTC Enabled or Non-BTC Cash App accounts and add your preferred tier or variant.
                </p>
                <button
                  onClick={onClose}
                  className="mt-4 px-5 py-2.5 rounded-xl bg-[#00D632] text-black font-extrabold text-xs cursor-pointer"
                >
                  Browse Accounts
                </button>
              </div>
            ) : (
              items.map((item) => {
                const unitPrice = getCartItemUnitPrice(item);
                const itemSubtotal = unitPrice * item.quantity;
                return (
                  <div
                    key={item.cartKey}
                    className="p-4 rounded-2xl bg-black/40 border border-slate-800 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1 min-w-0">
                        <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                          {item.product.limitDisplay} Limit
                        </div>
                        <h4 className="text-sm font-black text-white leading-snug">
                          {item.product.name}
                        </h4>
                        <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-950/90 border border-emerald-700/50 text-[10px] font-bold text-emerald-300">
                          <Layers className="w-3 h-3 text-[#00D632] shrink-0" />
                          <span>Variant: {item.variantLabel}</span>
                        </div>
                        <div className="text-xs text-emerald-400 font-bold pt-0.5">
                          ${formatUsd(unitPrice)} USD / unit
                        </div>
                      </div>
                      <button
                        onClick={() => onRemoveItem(item.cartKey)}
                        className="p-1.5 text-slate-500 hover:text-red-400 transition-colors cursor-pointer shrink-0"
                        title="Remove variant from cart"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Quantity Controls */}
                    <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                      <div className="flex items-center gap-2 bg-slate-900 rounded-lg p-1 border border-slate-800">
                        <button
                          onClick={() => onUpdateQuantity(item.cartKey, item.quantity - 1)}
                          className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                          title="Decrease"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2 text-xs font-bold text-white min-w-[20px] text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => onUpdateQuantity(item.cartKey, item.quantity + 1)}
                          className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                          title="Increase"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right">
                        <div className="text-[10px] text-slate-400">Subtotal:</div>
                        <div className="text-sm font-black text-white">
                          ${formatUsd(itemSubtotal)} USD
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Bottom Checkout Section */}
          {items.length > 0 && (
            <div className="p-5 border-t border-slate-800 bg-slate-900/80 space-y-4">
              {/* Promo Code Box */}
              <div className="p-3 rounded-2xl bg-black/45 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-[#00D632]" />
                    <span>Promo Code (Orders &gt; ${PROMO_MIN_ORDER_USD})</span>
                  </span>
                  <span className="text-[#00D632] font-mono">{PROMO_DISCOUNT_PERCENT}% OFF</span>
                </div>

                <form onSubmit={handleApplyPromo} className="flex gap-2">
                  <input
                    id="cart-promo-input"
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder={`Enter ${OFFICIAL_PROMO_CODE}`}
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono uppercase text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00D632]"
                  />
                  {promoCode ? (
                    <button
                      type="button"
                      onClick={handleRemovePromo}
                      className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold cursor-pointer"
                    >
                      Remove
                    </button>
                  ) : (
                    <button
                      id="cart-apply-promo-btn"
                      type="submit"
                      className="px-3.5 py-2 rounded-xl bg-[#00D632] hover:bg-[#00FF3D] text-black text-xs font-black cursor-pointer transition-colors"
                    >
                      Apply
                    </button>
                  )}
                </form>

                {pricing.promoApplied && pricing.promoCode && (
                  <div className="flex items-center gap-1.5 text-[11px] text-[#00D632] font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {pricing.promoCode} applied! You save ${formatUsd(pricing.discountAmountUsd)} ({PROMO_DISCOUNT_PERCENT}% OFF).
                    </span>
                  </div>
                )}

                {pricing.promoError && (
                  <div className="flex items-start gap-1.5 text-[11px] text-amber-300 font-semibold leading-snug">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-400" />
                    <span>{pricing.promoError}</span>
                  </div>
                )}

                {!pricing.promoApplied && !pricing.promoError && (
                  pricing.promoEligible ? (
                    <button
                      type="button"
                      onClick={() => {
                        setPromoInput(OFFICIAL_PROMO_CODE);
                        onPromoCodeChange(OFFICIAL_PROMO_CODE);
                      }}
                      className="w-full py-1.5 px-2.5 rounded-lg bg-emerald-950/80 hover:bg-emerald-900/80 border border-emerald-600/40 text-[11px] font-bold text-emerald-300 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Sparkles className="w-3 h-3 text-[#00D632]" />
                      <span>Order over ${PROMO_MIN_ORDER_USD}! Tap to apply {OFFICIAL_PROMO_CODE} (10% OFF)</span>
                    </button>
                  ) : subtotalUsd <= NO_DISCOUNT_MAX_USD ? (
                    <div className="text-[10px] text-slate-400 leading-snug">
                      No discount on orders up to ${NO_DISCOUNT_MAX_USD}. Orders above ${NO_DISCOUNT_MAX_USD} get up to 3% auto discount; orders above ${PROMO_MIN_ORDER_USD} unlock {PROMO_DISCOUNT_PERCENT}% promo code.
                    </div>
                  ) : (
                    <div className="text-[10px] text-slate-400 leading-snug">
                      Automatic <strong className="text-emerald-300">{pricing.autoDiscountPercent}% discount</strong> applied (max 3% up to ${PROMO_MIN_ORDER_USD}). Add <strong className="text-white">${formatUsd(pricing.amountNeededForPromo)}</strong> more to unlock <strong className="text-[#00D632]">{OFFICIAL_PROMO_CODE} (10% OFF)</strong>.
                    </div>
                  )
                )}
              </div>

              {/* Price Summary */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Subtotal:</span>
                  <span className="text-slate-200 font-bold">${formatUsd(pricing.subtotalUsd)} USD</span>
                </div>
                {pricing.discountAmountUsd > 0 && (
                  <div className="flex items-center justify-between text-xs text-[#00D632] font-bold">
                    <span>{pricing.discountLabel}:</span>
                    <span>-${formatUsd(pricing.discountAmountUsd)} USD</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Delivery &amp; 30-Day Warranty:</span>
                  <span className="text-[#00D632] font-bold">FREE Included</span>
                </div>
                <div className="flex items-center justify-between text-base font-black text-white pt-2 border-t border-slate-800">
                  <span>Total Amount:</span>
                  <span className="text-[#00D632] font-['Outfit',sans-serif] text-xl">
                    ${formatUsd(pricing.finalTotalUsd)} USD
                  </span>
                </div>
              </div>

              <button
                id="cart-proceed-checkout-btn"
                onClick={() => {
                  onClose();
                  onProceedToCheckout(
                    pricing.promoApplied && pricing.promoCode ? pricing.promoCode : ''
                  );
                }}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-[#00A827] via-[#00D632] to-[#00FF44] hover:from-[#00B82B] text-black font-black text-sm shadow-xl shadow-[#00D632]/25 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Zap className="w-4 h-4 fill-black" />
                <span>Proceed to Instant Checkout (${formatUsd(pricing.finalTotalUsd)})</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </button>

              <div className="flex flex-wrap items-center justify-center gap-1.5 text-[10px] text-slate-400">
                <ShieldCheck className="w-3.5 h-3.5 text-[#00D632]" />
                <span>
                  BSC &bull; TRX &bull; ETH &bull; SOL &bull; BTC &bull; LTC &bull; DOGE &bull;{' '}
                  <strong className="text-pink-300">SKRILL</strong>
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
