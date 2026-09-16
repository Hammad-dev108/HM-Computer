import React, { useState, useEffect, memo } from 'react';
import {
  X,
  ShoppingCart,
  MessageCircle,
  ShieldCheck,
  Truck,
  Check,
  Star,
  Zap,
  Info,
  Loader2,
  ArrowLeftRight,
} from 'lucide-react';
import { Product } from '../types';
import {
  formatPKR,
  generateProductWhatsAppUrl,
  getDiscountPercentage,
} from '../utils/formatters';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  isCompared?: boolean;
  onToggleCompare?: (product: Product) => void;
}

const ProductDetailModal = memo(function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
  isCompared = false,
  onToggleCompare,
}: ProductDetailModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  // Reset imageLoaded when active product changes
  useEffect(() => {
    setImageLoaded(false);
  }, [product?.id]);

  if (!product) return null;

  const discountPercent = getDiscountPercentage(product.price, product.originalPrice);

  const handleAdd = () => {
    onAddToCart(product, quantity);
    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
      onClose();
    }, 1200);
  };

  return (
    <div
      id="product-detail-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm overflow-y-auto animate-fadeIn"
      onClick={onClose}
    >
      <div
        id="product-detail-modal-content"
        className="relative w-full max-w-3xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          id="close-product-detail-modal-btn"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 sm:p-8">
          
          {/* Left Column: Image & Badges */}
          <div className="space-y-4">
            <div className="relative aspect-square rounded-xl overflow-hidden bg-slate-950 border border-slate-800">
              <img
                src={product.image}
                alt={product.name}
                width={500}
                height={500}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onLoad={() => setImageLoaded(true)}
                onError={(e) => {
                  setImageLoaded(true);
                  (e.target as HTMLImageElement).src =
                    'https://images.unsplash.com/photo-1591488320449-011701bb6704?w=600&auto=format&fit=crop&q=80';
                }}
                className={`w-full h-full object-cover transition-all duration-300 ease-out ${
                  imageLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.02]'
                }`}
              />

              {/* Skeleton Placeholder with Spinner */}
              {!imageLoaded && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900 select-none z-10">
                  <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-800/80 to-slate-900 animate-pulse" />
                  <div className="relative z-10 flex flex-col items-center gap-2">
                    <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
                    <span className="text-[10px] font-mono text-slate-400 font-semibold tracking-wider uppercase">
                      Loading Preview
                    </span>
                  </div>
                </div>
              )}

              {product.badge && (
                <span className="absolute top-3 left-3 z-20 px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wide bg-cyan-500 text-slate-950 shadow-md">
                  {product.badge}
                </span>
              )}
            </div>

            {/* Trust highlights */}
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3.5 space-y-2 text-xs text-slate-300">
              <div className="flex items-center gap-2 text-cyan-400">
                <Truck className="w-4 h-4 shrink-0" />
                <span className="font-semibold">Cash on Delivery (Pay when rider arrives)</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-400">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span className="font-semibold">{product.warranty}</span>
              </div>
              <div className="flex items-center gap-2 text-amber-400">
                <Zap className="w-4 h-4 shrink-0" />
                <span>Zero Bad Sectors / 100% Health Checked</span>
              </div>
            </div>
          </div>

          {/* Right Column: Specs & Buy Actions */}
          <div className="flex flex-col">
            <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 mb-1">
              <span>{product.brand}</span>
              <span>•</span>
              <span className="uppercase">{product.category}</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-white leading-snug mb-2">
              {product.name}
            </h2>

            {/* Rating */}
            <div className="flex items-center gap-2 mb-4">
              <div className="flex items-center text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <span className="text-xs text-slate-300 font-bold">{product.rating}</span>
              <span className="text-xs text-slate-500">({product.reviewsCount} customer reviews)</span>
            </div>

            {/* Price Box */}
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 mb-4 flex items-baseline justify-between">
              <div>
                <div className="text-2xl font-extrabold text-cyan-400 font-mono">
                  {formatPKR(product.price)}
                </div>
                {product.originalPrice && product.originalPrice > product.price && (
                  <div className="text-xs text-slate-400 line-through font-mono">
                    Regular: {formatPKR(product.originalPrice)}
                  </div>
                )}
              </div>
              {discountPercent > 0 && (
                <span className="px-2.5 py-1 rounded-full bg-rose-500/20 border border-rose-500/50 text-rose-300 font-bold text-xs">
                  Save {discountPercent}%
                </span>
              )}
            </div>

            {/* Description */}
            <p className="text-xs text-slate-300 leading-relaxed mb-4">
              {product.description}
            </p>

            {/* Technical Specs List */}
            <div className="mb-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Technical Specifications
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {product.specs.map((spec, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-1.5 shrink-0" />
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Compatibility Note if available */}
            {product.compatibilityNote && (
              <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-500/30 text-amber-200 text-xs flex items-start gap-2 mb-5">
                <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-amber-300">Compatibility Note: </span>
                  {product.compatibilityNote}
                </div>
              </div>
            )}

            {/* Quantity Selector & Action Buttons */}
            <div className="mt-auto space-y-3 pt-2">
              <div className="flex items-center gap-4">
                <span className="text-xs font-semibold text-slate-300">Quantity:</span>
                <div className="flex items-center border border-slate-700 rounded-lg bg-slate-950">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-3 py-1.5 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
                  >
                    -
                  </button>
                  <span className="px-4 py-1.5 font-mono text-sm font-bold text-cyan-400">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity((q) => Math.min(product.stockCount, q + 1))}
                    className="px-3 py-1.5 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
                  >
                    +
                  </button>
                </div>
                <span className="text-xs text-slate-400 font-mono">
                  {product.stockCount} units in stock • Dispatching from Karachi
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  id="modal-add-to-cart-btn"
                  onClick={handleAdd}
                  disabled={!product.inStock || product.stockCount <= 0}
                  className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-xs transition-all active:scale-95 ${
                    !product.inStock || product.stockCount <= 0
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed opacity-75'
                      : isAdded
                      ? 'bg-emerald-600 text-white'
                      : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-500/25'
                  }`}
                >
                  {!product.inStock || product.stockCount <= 0 ? (
                    <span>Currently Out of Stock</span>
                  ) : isAdded ? (
                    <>
                      <Check className="w-4 h-4 stroke-[3]" />
                      <span>Added to Cart!</span>
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="w-4 h-4" />
                      <span>Add to Cart • {formatPKR(product.price * quantity)}</span>
                    </>
                  )}
                </button>

                <a
                  id="modal-whatsapp-order-btn"
                  href={generateProductWhatsAppUrl(product)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs transition-all shadow-md shadow-emerald-700/30"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Order via WhatsApp</span>
                </a>
              </div>

              {onToggleCompare && (
                <button
                  id="modal-toggle-compare-btn"
                  onClick={() => onToggleCompare(product)}
                  className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-semibold border transition-all ${
                    isCompared
                      ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50'
                      : 'bg-slate-900/80 hover:bg-slate-850 text-slate-300 border-slate-700 hover:text-white'
                  }`}
                >
                  <ArrowLeftRight className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{isCompared ? 'Item Added to Comparison Matrix (Remove)' : 'Add to Side-by-Side Comparison'}</span>
                </button>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
});

export default ProductDetailModal;
