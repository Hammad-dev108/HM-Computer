import React, { useState, useEffect } from 'react';
import {
  X,
  CheckCircle2,
  Truck,
  ShieldCheck,
  MessageCircle,
  Copy,
  Check,
  Building2,
  Phone,
  User,
  MapPin,
  FileText,
  ShoppingBag,
  Printer,
  FileDown,
  Loader2,
  ExternalLink,
} from 'lucide-react';
import { POPULAR_CITIES } from '../data/products';
import { CartItem, CheckoutFormData, OrderConfirmation } from '../types';
import {
  formatPKR,
  generateOrderConfirmationWhatsAppUrl,
  STORE_PHONE_DISPLAY,
  STORE_EMAIL,
  STORE_LOCATION,
} from '../utils/formatters';
import {
  openPrintReceiptWindow,
  generateAndDownloadReceiptPDF,
} from '../utils/receiptPrinter';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  discount: number;
  promoCode?: string;
  onOrderCompleted: () => void;
}

export default function CheckoutModal({
  isOpen,
  onClose,
  items,
  discount,
  promoCode,
  onOrderCompleted,
}: CheckoutModalProps) {
  const [formData, setFormData] = useState<CheckoutFormData>({
    fullName: '',
    phone: '',
    alternatePhone: '',
    city: 'Karachi',
    deliveryAddress: '',
    orderNotes: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderConfirmation | null>(null);
  const [copiedOrderId, setCopiedOrderId] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  // Reset confirmation state whenever modal is closed
  useEffect(() => {
    if (!isOpen) {
      setConfirmedOrder(null);
      setIsSubmitting(false);
      setCopiedOrderId(false);
      setIsGeneratingPdf(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const isFreeShipping = subtotal >= 15000 || promoCode === 'FREEKHI';
  const shippingFee = isFreeShipping ? 0 : 250;
  const total = Math.max(0, subtotal + shippingFee - discount);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName.trim() || !formData.phone.trim() || !formData.deliveryAddress.trim()) {
      alert('Please fill in your name, mobile number, and delivery address.');
      return;
    }

    if (items.length === 0) {
      alert('Your cart is empty. Please add items to your cart.');
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      const generatedOrderId = `HMC-${Math.floor(10000 + Math.random() * 90000)}`;
      // Deep snapshot of all items in cart so they are safely preserved in confirmation slip
      const order: OrderConfirmation = {
        orderId: generatedOrderId,
        items: items.map((item) => ({ ...item, product: { ...item.product } })),
        subtotal,
        shippingFee,
        discount,
        total,
        customer: { ...formData },
        timestamp: new Date().toLocaleString('en-PK', { timeZone: 'Asia/Karachi' }),
        paymentMethod: 'Cash on Delivery (COD)',
      };

      setConfirmedOrder(order);
      setIsSubmitting(false);
    }, 400);
  };

  const handleDoneAndReset = () => {
    // 1. Completely clear cart from state & localStorage
    onOrderCompleted();

    // 2. Reset modal state and checkout form inputs
    setConfirmedOrder(null);
    setFormData({
      fullName: '',
      phone: '',
      alternatePhone: '',
      city: 'Karachi',
      deliveryAddress: '',
      orderNotes: '',
    });
    setCopiedOrderId(false);
    setIsSubmitting(false);

    // 3. Close the checkout modal
    onClose();
  };

  const handleModalClose = () => {
    if (confirmedOrder) {
      handleDoneAndReset();
    } else {
      onClose();
    }
  };

  const handleCopyOrderId = (id: string) => {
    navigator.clipboard?.writeText(id);
    setCopiedOrderId(true);
    setTimeout(() => setCopiedOrderId(false), 2000);
  };

  const handlePrintReceipt = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (!confirmedOrder) return;
    openPrintReceiptWindow(confirmedOrder);
  };

  const handleDownloadPDF = async (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (!confirmedOrder || isGeneratingPdf) return;
    setIsGeneratingPdf(true);
    try {
      await generateAndDownloadReceiptPDF(confirmedOrder);
    } catch (err) {
      console.error('Failed to generate and download PDF:', err);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <div
      id="checkout-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm overflow-y-auto animate-fadeIn print:static print:inset-auto print:bg-white print:p-0 print:m-0 print:overflow-visible print:backdrop-blur-none"
      onClick={handleModalClose}
    >
      <div
        id="checkout-modal-card"
        className="relative w-full max-w-2xl bg-slate-900 border border-slate-700/90 rounded-2xl shadow-2xl overflow-hidden my-6 print:bg-white print:border-none print:shadow-none print:max-w-none print:w-full print:m-0 print:p-0 print:overflow-visible"
        onClick={(e) => e.stopPropagation()}
      >
        {/* On-screen Modal Content (Hidden when printing receipt or saving PDF) */}
        <div id="checkout-screen-content" className="print:hidden">
          {/* Header */}
          <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/80">
          <div className="flex items-center gap-2">
            <Truck className="w-5 h-5 text-cyan-400" />
            <div>
              <h3 className="text-base font-bold text-white leading-snug">
                {confirmedOrder ? 'Order Confirmed!' : 'Cash on Delivery Checkout'}
              </h3>
              <p className="text-[11px] text-slate-400">
                {confirmedOrder
                  ? 'Your hardware order has been successfully booked.'
                  : 'Fast shipping across Pakistan • Pay at your doorstep'}
              </p>
            </div>
          </div>

          <button
            id="close-checkout-modal-btn"
            onClick={handleModalClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Order Confirmation Screen */}
        {confirmedOrder ? (
          <div className="p-6 sm:p-7 space-y-5">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 rounded-full bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center mx-auto text-emerald-400">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                Order Confirmed!
              </h3>
              <p className="text-xs text-slate-300 max-w-md mx-auto">
                Thank you, <strong className="text-white">{confirmedOrder.customer.fullName}</strong>! Your Cash on Delivery order is booked for dispatch to{' '}
                <strong className="text-cyan-400">{confirmedOrder.customer.city}</strong>.
              </p>
            </div>

            {/* Order Meta Header Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-slate-400 text-[11px]">Order #:</span>
                <span className="font-mono font-bold text-cyan-400">
                  #{confirmedOrder.orderId}
                </span>
                <button
                  onClick={() => handleCopyOrderId(confirmedOrder.orderId)}
                  className="flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[10px] font-mono text-slate-300 transition-colors"
                  title="Copy Order ID"
                >
                  {copiedOrderId ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span className="text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center gap-3 text-[11px] text-slate-400">
                <span className="font-medium text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-500/30">
                  Cash on Delivery
                </span>
                <span className="hidden sm:inline font-mono">{confirmedOrder.timestamp}</span>
              </div>
            </div>

            {/* 1. Multi-Item Order Slip */}
            <div className="rounded-xl bg-slate-950 border border-slate-800 overflow-hidden">
              <div className="px-4 py-2.5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider">
                  <ShoppingBag className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Order Slip &amp; Items</span>
                </div>
                <span className="text-[11px] font-mono text-cyan-400 bg-cyan-950/80 border border-cyan-500/30 px-2 py-0.5 rounded-full">
                  {confirmedOrder.items.reduce((s, i) => s + i.quantity, 0)} Items Total
                </span>
              </div>

              {/* Items List */}
              <div className="p-3 space-y-2 max-h-52 overflow-y-auto divide-y divide-slate-800/60">
                {confirmedOrder.items.map((item, idx) => (
                  <div
                    key={`${item.product.id}-${idx}`}
                    className="pt-2 first:pt-0 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        width={40}
                        height={40}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-lg object-cover bg-slate-900 border border-slate-800 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="font-bold text-white truncate text-xs">
                          {item.product.name}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono flex items-center gap-1.5">
                          <span className="text-white font-semibold">Qty: {item.quantity}</span>
                          <span>×</span>
                          <span>{formatPKR(item.product.price)} each</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="font-mono font-bold text-cyan-400 text-xs">
                        {formatPKR(item.product.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Price Calculations in Order Slip */}
              <div className="p-3.5 bg-slate-900/50 border-t border-slate-800 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Items Subtotal:</span>
                  <span className="font-mono text-white">{formatPKR(confirmedOrder.subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Cash on Delivery Shipping:</span>
                  <span className="font-mono">
                    {confirmedOrder.shippingFee === 0 ? (
                      <span className="text-emerald-400 font-semibold">FREE Delivery</span>
                    ) : (
                      formatPKR(confirmedOrder.shippingFee)
                    )}
                  </span>
                </div>
                {confirmedOrder.discount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Discount Applied:</span>
                    <span className="font-mono">-{formatPKR(confirmedOrder.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center pt-2 border-t border-slate-800 font-bold text-white">
                  <span>Total Payable at Doorstep:</span>
                  <span className="text-cyan-400 font-mono text-base font-extrabold">
                    {formatPKR(confirmedOrder.total)}
                  </span>
                </div>
              </div>
            </div>

            {/* Customer & Delivery Summary Card */}
            <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300">
              <div>
                <span className="text-[11px] text-slate-500 block">Recipient:</span>
                <span className="font-medium text-white">{confirmedOrder.customer.fullName}</span>
                <span className="font-mono text-slate-400 block text-[11px]">{confirmedOrder.customer.phone}</span>
                {confirmedOrder.customer.alternatePhone && (
                  <span className="font-mono text-slate-500 block text-[10px]">Alt: {confirmedOrder.customer.alternatePhone}</span>
                )}
              </div>
              <div>
                <span className="text-[11px] text-slate-500 block">Delivery Address:</span>
                <span className="text-slate-200 block leading-snug">
                  {confirmedOrder.customer.deliveryAddress}, <strong className="text-cyan-400">{confirmedOrder.customer.city}</strong>
                </span>
                {confirmedOrder.customer.orderNotes && (
                  <span className="text-[11px] text-slate-400 italic block mt-0.5">
                    &quot;{confirmedOrder.customer.orderNotes}&quot;
                  </span>
                )}
              </div>
            </div>

            {/* Print Receipt & Download PDF Action Buttons */}
            <div className="space-y-2.5 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  id="print-order-receipt-btn"
                  type="button"
                  onClick={handlePrintReceipt}
                  className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-cyan-300 hover:text-white font-bold text-xs border border-slate-700 hover:border-cyan-500/60 transition-all active:scale-95 shadow-md cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-cyan-400" />
                  <span>Print Receipt</span>
                </button>

                <button
                  id="download-pdf-receipt-btn"
                  type="button"
                  disabled={isGeneratingPdf}
                  onClick={handleDownloadPDF}
                  className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-emerald-300 hover:text-white font-bold text-xs border border-slate-700 hover:border-emerald-500/60 transition-all active:scale-95 shadow-md cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isGeneratingPdf ? (
                    <>
                      <Loader2 className="w-4 h-4 text-emerald-400 animate-spin" />
                      <span>Generating PDF...</span>
                    </>
                  ) : (
                    <>
                      <FileDown className="w-4 h-4 text-emerald-400" />
                      <span>Download PDF</span>
                    </>
                  )}
                </button>
              </div>

              {/* Fallback Notice */}
              <div className="p-3 rounded-xl bg-slate-950/85 border border-slate-800 flex items-start gap-2.5 text-left">
                <ExternalLink className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <p className="text-[11px] leading-relaxed text-slate-300">
                  <strong className="text-cyan-300 font-semibold">Note:</strong> If print preview does not open, click the{' '}
                  <span className="text-white font-bold inline-flex items-center gap-0.5">
                    Pop-out / Open in New Tab icon
                    <ExternalLink className="inline w-3 h-3 text-cyan-400" />
                  </span>{' '}
                  at top right of AI Studio preview.
                </p>
              </div>

              <p className="text-[11px] text-center text-slate-400">
                📄 <strong>Download PDF</strong> saves the official invoice directly to your files, or choose <span className="text-cyan-300 font-semibold">&quot;Save as PDF&quot;</span> in print preview.
              </p>
            </div>

            {/* WhatsApp Direct Confirmation Button */}
            <div className="space-y-2 pt-1">
              <a
                id="whatsapp-confirm-order-btn"
                href={generateOrderConfirmationWhatsAppUrl(confirmedOrder)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs tracking-wide shadow-lg shadow-emerald-600/30 transition-all hover:scale-[1.01]"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Send Full Order Receipt to HM Computer WhatsApp</span>
              </a>

              <p className="text-[11px] text-center text-slate-400">
                Contact HM Computer directly at{' '}
                <strong className="text-cyan-400">{STORE_PHONE_DISPLAY}</strong> for quick courier tracking.
              </p>
            </div>

            {/* Done / Back to Store Button */}
            <div className="pt-2 text-center">
              <button
                id="done-back-to-store-btn"
                onClick={handleDoneAndReset}
                className="w-full sm:w-auto px-8 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition-all shadow-md active:scale-95"
              >
                Done / Back to Store
              </button>
            </div>
          </div>
        ) : (
          /* Checkout Input Form */
          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">
            
            {/* Payment Method Notice */}
            <div className="p-3.5 rounded-xl bg-cyan-950/40 border border-cyan-500/30 flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-cyan-900/60 border border-cyan-400/40 flex items-center justify-center text-cyan-300 shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="text-xs text-slate-300">
                <span className="font-bold text-white block">
                  Payment Method: Cash on Delivery (COD)
                </span>
                Pay with cash directly to the courier delivery agent when you inspect your parcel.
              </div>
            </div>

            {/* Fields Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-cyan-400" />
                    Full Name *
                  </span>
                </label>
                <input
                  id="checkout-full-name-input"
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) =>
                    setFormData({ ...formData, fullName: e.target.value })
                  }
                  placeholder="e.g. Muhammad Ali / Hamza Khan"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30"
                />
              </div>

              {/* Phone Number */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-cyan-400" />
                    Mobile / WhatsApp Number *
                  </span>
                </label>
                <input
                  id="checkout-phone-input"
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                  placeholder="0314-7766953"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 font-mono"
                />
              </div>

              {/* City Selection */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-cyan-400" />
                    Destination City *
                  </span>
                </label>
                <select
                  id="checkout-city-select"
                  value={formData.city}
                  onChange={(e) =>
                    setFormData({ ...formData, city: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-500"
                >
                  {POPULAR_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c} {c === 'Karachi' ? '(Fastest 24h Delivery)' : ''}
                    </option>
                  ))}
                  <option value="Other City">Other City in Pakistan</option>
                </select>
              </div>

              {/* Alternate Contact */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-500" />
                    Alternate Phone (Optional)
                  </span>
                </label>
                <input
                  id="checkout-alt-phone-input"
                  type="tel"
                  value={formData.alternatePhone}
                  onChange={(e) =>
                    setFormData({ ...formData, alternatePhone: e.target.value })
                  }
                  placeholder="0312-9876543"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>
            </div>

            {/* Delivery Address */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                  Full Delivery Address (House / Office #, Street, Area) *
                </span>
              </label>
              <textarea
                id="checkout-address-input"
                required
                rows={2}
                value={formData.deliveryAddress}
                onChange={(e) =>
                  setFormData({ ...formData, deliveryAddress: e.target.value })
                }
                placeholder="House / Flat / Shop #, Street, Sector / Block, Landmark..."
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>

            {/* Order Notes */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                <span className="flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-slate-500" />
                  Delivery Instructions (Optional)
                </span>
              </label>
              <input
                id="checkout-notes-input"
                type="text"
                value={formData.orderNotes}
                onChange={(e) =>
                  setFormData({ ...formData, orderNotes: e.target.value })
                }
                placeholder="e.g. Call before delivery, deliver after 2 PM"
                className="w-full px-3.5 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>

            {/* Price Summary Preview */}
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Items Subtotal:</span>
                <span className="font-mono">{formatPKR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Shipping Fee (COD):</span>
                <span className="font-mono">
                  {shippingFee === 0 ? 'FREE' : formatPKR(shippingFee)}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Discount:</span>
                  <span className="font-mono">-{formatPKR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-bold text-white pt-2 border-t border-slate-800">
                <span>Total Due on Delivery:</span>
                <span className="text-cyan-400 font-mono text-base">
                  {formatPKR(total)}
                </span>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                id="confirm-cod-order-btn"
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-extrabold text-xs tracking-wide shadow-lg shadow-cyan-500/25 transition-all active:scale-95 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span>Booking Order...</span>
                ) : (
                  <>
                    <Truck className="w-4 h-4" />
                    <span>Confirm Cash on Delivery Order • {formatPKR(total)}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
        </div>

        {/* 2. Official Printable & PDF Receipt View (Visible ONLY when printing or saving as PDF) */}
        {confirmedOrder && (
          <div id="printable-order-receipt" className="hidden print:block w-full bg-white text-slate-900 font-sans p-6 sm:p-10">
            {/* Header: Store Name & Contact */}
            <div className="border-b-2 border-slate-900 pb-5 mb-6 flex items-start justify-between">
              <div>
                <h1 className="text-2xl font-black tracking-tight text-slate-950">
                  HM COMPUTER
                </h1>
                <p className="text-xs font-bold text-cyan-800 tracking-wider uppercase mt-0.5">
                  Online Hardware Store • Pakistan
                </p>
                <p className="text-xs text-slate-600 mt-2">
                  <strong>Dispatch Hub:</strong> {STORE_LOCATION}
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  <strong>Contact / WhatsApp:</strong> {STORE_PHONE_DISPLAY} &nbsp;|&nbsp; <strong>Email:</strong> {STORE_EMAIL}
                </p>
              </div>

              <div className="text-right">
                <div className="inline-block px-3 py-1 bg-slate-100 border border-slate-300 rounded font-mono font-bold text-xs uppercase mb-2">
                  Official Order Receipt
                </div>
                <div className="text-sm font-bold text-slate-950">
                  Order ID: <span className="font-mono text-cyan-800 font-black">#{confirmedOrder.orderId}</span>
                </div>
                <div className="text-xs text-slate-600 mt-0.5">
                  Date: <span className="font-medium text-slate-800">{confirmedOrder.timestamp}</span>
                </div>
                <div className="text-xs font-semibold text-emerald-800 mt-0.5">
                  Payment Mode: Cash on Delivery (COD)
                </div>
              </div>
            </div>

            {/* Customer Details & Shipping Destination */}
            <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 border border-slate-200 rounded-lg mb-6 text-xs">
              <div>
                <span className="font-bold text-slate-500 uppercase tracking-wider text-[10px] block mb-1">
                  Customer &amp; Contact:
                </span>
                <div className="text-sm font-bold text-slate-950">{confirmedOrder.customer.fullName}</div>
                <div className="text-slate-700 font-mono mt-1">Phone: {confirmedOrder.customer.phone}</div>
                {confirmedOrder.customer.alternatePhone && (
                  <div className="text-slate-600 font-mono text-[11px]">Alt Phone: {confirmedOrder.customer.alternatePhone}</div>
                )}
              </div>

              <div>
                <span className="font-bold text-slate-500 uppercase tracking-wider text-[10px] block mb-1">
                  Delivery Destination:
                </span>
                <div className="text-slate-900 font-medium leading-snug">
                  {confirmedOrder.customer.deliveryAddress}
                </div>
                <div className="text-xs font-bold text-slate-950 mt-1">
                  City: <span className="text-cyan-900 font-extrabold">{confirmedOrder.customer.city}</span>, Pakistan
                </div>
                {confirmedOrder.customer.orderNotes && (
                  <div className="text-slate-600 italic text-[11px] mt-1">
                    Order Note: &quot;{confirmedOrder.customer.orderNotes}&quot;
                  </div>
                )}
              </div>
            </div>

            {/* Itemized Table */}
            <div className="mb-6">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b-2 border-slate-900 bg-slate-100 text-slate-900">
                    <th className="py-2.5 px-3 font-bold text-center w-12">#</th>
                    <th className="py-2.5 px-3 font-bold">Item Description &amp; Warranty</th>
                    <th className="py-2.5 px-3 font-bold text-center w-16">Qty</th>
                    <th className="py-2.5 px-3 font-bold text-right w-28">Unit Price</th>
                    <th className="py-2.5 px-3 font-bold text-right w-32">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {confirmedOrder.items.map((item, index) => {
                    const lineTotal = item.product.price * item.quantity;
                    return (
                      <tr key={index} className="border-b border-slate-200">
                        <td className="py-2.5 px-3 text-center text-slate-500 font-mono">{index + 1}</td>
                        <td className="py-2.5 px-3">
                          <div className="font-bold text-slate-950">{item.product.name}</div>
                          <div className="text-[11px] text-slate-600">
                            Category: {item.product.category.toUpperCase()} &nbsp;•&nbsp; Warranty: {item.product.warranty}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-center font-bold text-slate-950 font-mono">
                          {item.quantity}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono text-slate-800">
                          {formatPKR(item.product.price)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-950">
                          {formatPKR(lineTotal)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Grand Total Calculation & COD Instructions */}
            <div className="flex justify-between items-start border-t border-slate-200 pt-4 mb-6">
              <div className="w-1/2 pr-6 text-[11px] text-slate-600 space-y-1">
                <div className="font-bold text-slate-900 uppercase tracking-wider text-[10px]">
                  Cash on Delivery Terms:
                </div>
                <p>• Payment mode is strictly <strong>Cash on Delivery (COD)</strong> upon parcel handover.</p>
                <p>• Please inspect parcel flyer seal before handing cash to the courier representative.</p>
                <p>• For courier tracking updates or warranty queries, WhatsApp: <strong>{STORE_PHONE_DISPLAY}</strong>.</p>
              </div>

              <div className="w-1/2 pl-6 space-y-2 text-xs">
                <div className="flex justify-between text-slate-700">
                  <span>Items Subtotal:</span>
                  <span className="font-mono font-semibold">{formatPKR(confirmedOrder.subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-700">
                  <span>Courier Shipping (COD):</span>
                  <span className="font-mono font-semibold">
                    {confirmedOrder.shippingFee === 0 ? 'FREE Shipping' : formatPKR(confirmedOrder.shippingFee)}
                  </span>
                </div>
                {confirmedOrder.discount > 0 && (
                  <div className="flex justify-between text-emerald-800 font-semibold">
                    <span>Discount Applied:</span>
                    <span className="font-mono">-{formatPKR(confirmedOrder.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center pt-2.5 border-t-2 border-slate-900 text-sm font-bold text-slate-950">
                  <span>Grand Total Payable (COD):</span>
                  <span className="font-mono text-base font-black text-slate-950">
                    {formatPKR(confirmedOrder.total)}
                  </span>
                </div>
              </div>
            </div>

            {/* Footer Verification Notice */}
            <div className="border-t border-dashed border-slate-300 pt-4 text-center text-[11px] text-slate-500">
              <p className="font-semibold text-slate-700">Thank you for shopping with HM Computer Pakistan!</p>
              <p className="mt-0.5">Dispatched from Karachi with 100% Genuine Quality Guarantee &amp; 7-Day Replacement Warranty.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
