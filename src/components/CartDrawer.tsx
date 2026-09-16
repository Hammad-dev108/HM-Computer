import React, { useState, useEffect, memo } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  ArrowRight,
  MessageCircle,
  Truck,
  ShieldCheck,
  Tag,
  Check
} from 'lucide-react';
import { CartItem } from '../types';
import {
  formatPKR,
  generateCartWhatsAppUrl,
} from '../utils/formatters';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onOpenCheckout: (discount: number, promoCode: string) => void;
}

const CartDrawer = memo(function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onOpenCheckout,
}: CartDrawerProps) {
  const [promoInput, setPromoInput] = useState('');
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);

  // Auto-reset promo if cart is emptied
  useEffect(() => {
    if (items.length === 0 && (appliedPromo || promoDiscount > 0)) {
      setAppliedPromo(null);
      setPromoDiscount(0);
      setPromoInput('');
      setPromoError(null);
    }
  }, [items.length, appliedPromo, promoDiscount]);

  if (!isOpen) return null;

  // Pricing calculations
  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  // Free shipping threshold: Rs. 15,000
  const FREE_SHIPPING_THRESHOLD = 15000;
  const isFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD || appliedPromo === 'FREEKHI';
  const shippingFee = items.length === 0 ? 0 : isFreeShipping ? 0 : 250;

  const total = Math.max(0, subtotal + shippingFee - promoDiscount);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    setPromoError(null);
    const code = promoInput.trim().toUpperCase();

    if (code === 'WELCOMEPK') {
      setPromoDiscount(500);
      setAppliedPromo('WELCOMEPK');
      setPromoInput('');
    } else if (code === 'FREEKHI') {
      setAppliedPromo('FREEKHI');
      setPromoInput('');
    } else {
      setPromoError('Invalid coupon. Try "WELCOMEPK" for Rs. 500 off or "FREEKHI" for free delivery.');
    }
  };

  const handleRemovePromo = () => {
    setAppliedPromo(null);
    setPromoDiscount(0);
    setPromoError(null);
  };

  return (
    <div
      id="cart-drawer-backdrop"
      className="fixed inset-0 z-50 overflow-hidden bg-black/75 backdrop-blur-sm transition-opacity animate-fadeIn"
      onClick={onClose}
    >
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-0 sm:pl-10 w-full sm:w-auto justify-end">
        <div
          id="cart-drawer-panel"
          className="w-full sm:w-[420px] max-w-full sm:max-w-md bg-slate-900 border-l border-slate-800 shadow-2xl flex flex-col h-full"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Drawer Header */}
          <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/70">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-cyan-950 border border-cyan-500/40 flex items-center justify-center">
                <ShoppingCart className="w-4 h-4 text-cyan-400" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white leading-tight">
                  Shopping Cart
                </h3>
                <span className="text-[11px] text-slate-400">
                  {items.reduce((s, i) => s + i.quantity, 0)} items in your cart
                </span>
              </div>
            </div>

            <button
              id="close-cart-drawer-btn"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Progress Indicator */}
          {items.length > 0 && (
            <div className="bg-slate-950/90 border-b border-slate-800/80 px-5 py-3">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-slate-300 font-medium flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-cyan-400" />
                  {isFreeShipping ? (
                    <span className="text-emerald-400 font-semibold">
                      🎉 Free Cash on Delivery Qualified!
                    </span>
                  ) : (
                    <span>
                      Add{' '}
                      <strong className="text-cyan-400 font-mono">
                        {formatPKR(FREE_SHIPPING_THRESHOLD - subtotal)}
                      </strong>{' '}
                      more for Free Shipping
                    </span>
                  )}
                </span>
                <span className="text-[11px] text-slate-500 font-mono">
                  Min Rs. 15,000
                </span>
              </div>
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)}%`,
                  }}
                />
              </div>
            </div>
          )}

          {/* Items List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {items.length === 0 ? (
              <div className="text-center py-16 space-y-4">
                <div className="w-16 h-16 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center mx-auto text-slate-500">
                  <ShoppingCart className="w-8 h-8 text-slate-500" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white">Your cart is empty</h4>
                  <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                    Explore our selection of genuine laptop batteries, SSDs, RAM, and gaming peripherals.
                  </p>
                </div>
                <button
                  id="empty-cart-browse-btn"
                  onClick={onClose}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition-colors shadow-md"
                >
                  <span>Browse Hardware</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.product.id}
                  id={`cart-item-${item.product.id}`}
                  className="flex gap-3.5 p-3 rounded-xl bg-slate-950/60 border border-slate-800/90 hover:border-slate-700 transition-all"
                >
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    width={64}
                    height={64}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        'https://images.unsplash.com/photo-1591488320449-011701bb6704?w=600&auto=format&fit=crop&q=80';
                    }}
                    className="w-16 h-16 object-cover rounded-lg bg-slate-900 border border-slate-800 shrink-0"
                  />
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-xs font-bold text-white line-clamp-1 leading-snug">
                          {item.product.name}
                        </h4>
                        <button
                          id={`cart-remove-item-${item.product.id}`}
                          onClick={() => onRemoveItem(item.product.id)}
                          className="text-slate-500 hover:text-rose-400 p-0.5 transition-colors"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="text-[11px] text-cyan-400 font-mono font-bold">
                        {formatPKR(item.product.price)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mt-2 pt-1 border-t border-slate-800/60">
                      <div className="flex items-center border border-slate-700 rounded-md bg-slate-900">
                        <button
                          id={`cart-decrease-qty-${item.product.id}`}
                          onClick={() =>
                            onUpdateQuantity(item.product.id, item.quantity - 1)
                          }
                          className="px-2 py-0.5 text-slate-300 hover:text-white hover:bg-slate-800 text-xs transition-colors"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 py-0.5 font-mono text-xs font-bold text-white">
                          {item.quantity}
                        </span>
                        <button
                          id={`cart-increase-qty-${item.product.id}`}
                          onClick={() =>
                            onUpdateQuantity(item.product.id, item.quantity + 1)
                          }
                          className="px-2 py-0.5 text-slate-300 hover:text-white hover:bg-slate-800 text-xs transition-colors"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="text-xs font-extrabold text-white font-mono">
                        {formatPKR(item.product.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Drawer Footer / Checkout Area */}
          {items.length > 0 && (
            <div className="p-5 border-t border-slate-800 bg-slate-950/90 space-y-3.5">
              {/* Promo code form */}
              <div>
                {!appliedPromo ? (
                  <form onSubmit={handleApplyPromo} className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                      <input
                        id="cart-coupon-input"
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="Coupon code (e.g. WELCOMEPK)"
                        className="w-full pl-8 pr-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white placeholder-slate-500 uppercase focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                    <button
                      id="apply-coupon-btn"
                      type="submit"
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200"
                    >
                      Apply
                    </button>
                  </form>
                ) : (
                  <div className="flex items-center justify-between px-3 py-1.5 bg-emerald-950/60 border border-emerald-500/40 rounded-lg text-xs text-emerald-300">
                    <span className="flex items-center gap-1.5 font-mono">
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      Code &quot;{appliedPromo}&quot; Applied!
                    </span>
                    <button
                      onClick={handleRemovePromo}
                      className="text-[11px] text-rose-400 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                )}
                {promoError && (
                  <p className="text-[11px] text-rose-400 mt-1">{promoError}</p>
                )}
              </div>

              {/* Price Calculation Breakdown */}
              <div className="space-y-1.5 text-xs text-slate-300 pt-1">
                <div className="flex justify-between">
                  <span className="text-slate-400">Subtotal</span>
                  <span className="font-mono">{formatPKR(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Cash on Delivery Shipping</span>
                  <span className="font-mono">
                    {shippingFee === 0 ? (
                      <span className="text-emerald-400 font-bold">FREE</span>
                    ) : (
                      formatPKR(shippingFee)
                    )}
                  </span>
                </div>
                {promoDiscount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Discount</span>
                    <span className="font-mono">-{formatPKR(promoDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t border-slate-800 text-sm font-bold text-white">
                  <span>Payable at Doorstep (PKR)</span>
                  <span className="text-cyan-400 font-mono text-base">
                    {formatPKR(total)}
                  </span>
                </div>
              </div>

              {/* Checkout Action Buttons */}
              <div className="space-y-2 pt-1">
                {/* Proceed to COD Checkout Form Modal */}
                <button
                  id="cart-proceed-checkout-btn"
                  onClick={() => onOpenCheckout(promoDiscount, appliedPromo || '')}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs tracking-wide shadow-lg shadow-cyan-500/25 transition-all active:scale-95"
                >
                  <span>Proceed to COD Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {/* Instant Order via WhatsApp */}
                <a
                  id="cart-whatsapp-checkout-btn"
                  href={generateCartWhatsAppUrl(items, subtotal, shippingFee, total)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-300 font-semibold text-xs transition-all"
                >
                  <MessageCircle className="w-4 h-4 fill-emerald-400/20" />
                  <span>Send Cart Directly to WhatsApp</span>
                </a>
              </div>

              {/* Micro guarantee badge */}
              <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400 pt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Cash on Delivery • Pay only when parcel arrives</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

export default CartDrawer;
