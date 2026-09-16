import React, { useState, useEffect } from 'react';
import {
  X,
  ShoppingCart,
  MessageCircle,
  ShieldCheck,
  Truck,
  Check,
  Star,
  Zap,
  ArrowLeftRight,
  Trash2,
  Layers,
  Sparkles,
  Info,
  Sliders,
} from 'lucide-react';
import { Product } from '../types';
import {
  formatPKR,
  generateProductWhatsAppUrl,
  getDiscountPercentage,
} from '../utils/formatters';

interface ComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  onRemoveProduct: (productId: string) => void;
  onAddToCart: (product: Product, quantity?: number) => void;
  onQuickView?: (product: Product) => void;
}

export default function ComparisonModal({
  isOpen,
  onClose,
  products,
  onRemoveProduct,
  onAddToCart,
  onQuickView,
}: ComparisonModalProps) {
  const [highlightDiffs, setHighlightDiffs] = useState(false);
  const [addedProductIds, setAddedProductIds] = useState<Record<string, boolean>>({});

  // Keyboard escape listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleAddToCartWithFeedback = (product: Product) => {
    onAddToCart(product, 1);
    setAddedProductIds((prev) => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setAddedProductIds((prev) => ({ ...prev, [product.id]: false }));
    }, 1800);
  };

  const pricesDifferent = products.length > 1 && new Set(products.map((p) => p.price)).size > 1;
  const warrantiesDifferent = products.length > 1 && new Set(products.map((p) => p.warranty)).size > 1;
  const stockDifferent = products.length > 1 && new Set(products.map((p) => p.inStock)).size > 1;
  const brandsDifferent = products.length > 1 && new Set(products.map((p) => p.brand)).size > 1;

  return (
    <div
      id="comparison-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-slate-950/85 backdrop-blur-md overflow-y-auto animate-fadeIn"
      onClick={onClose}
    >
      <div
        id="comparison-modal-container"
        className="relative w-full max-w-6xl max-h-[92vh] flex flex-col rounded-2xl sm:rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl shadow-cyan-950/60 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Strip */}
        <div className="flex items-center justify-between px-5 sm:px-8 py-4 sm:py-5 border-b border-slate-800 bg-slate-900/80 backdrop-blur-sm shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <ArrowLeftRight className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  Product Comparison Matrix
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  {products.length} {products.length === 1 ? 'Product' : 'Products'}
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                Side-by-side specifications, storage speed, warranty, and pricing analysis
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Highlight Differences Toggle */}
            <button
              id="compare-toggle-diff-btn"
              onClick={() => setHighlightDiffs(!highlightDiffs)}
              className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                highlightDiffs
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-sm shadow-amber-500/20'
                  : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:text-white'
              }`}
              title="Highlight row differences between models"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>{highlightDiffs ? 'Differences Highlighted' : 'Highlight Differences'}</span>
            </button>

            <button
              id="comparison-modal-close-btn"
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
              aria-label="Close comparison modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Area */}
        {products.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center justify-center">
            <Layers className="w-12 h-12 text-slate-600 mb-3" />
            <h3 className="text-base font-bold text-white">No products selected for comparison</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm">
              Use the &quot;Compare&quot; button on any hardware item in the catalog to compare specs side-by-side.
            </p>
            <button
              onClick={onClose}
              className="mt-5 px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs"
            >
              Browse Products
            </button>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 space-y-6">
            {/* Mobile Horizontal Scroll Helper */}
            <div className="block md:hidden pb-1 text-center">
              <span className="text-[11px] text-cyan-400/80 font-mono">
                ← Swipe horizontally to view all {products.length} models →
              </span>
            </div>

            {/* Comparison Grid Table */}
            <div className="overflow-x-auto pb-4">
              <div
                className="grid gap-4 min-w-[620px] md:min-w-0"
                style={{
                  gridTemplateColumns: `repeat(${products.length}, minmax(280px, 1fr))`,
                }}
              >
                {products.map((product) => {
                  const discountPercent = getDiscountPercentage(product.price, product.originalPrice);
                  const isAdded = !!addedProductIds[product.id];
                  const isInStock = product.inStock && (product.stockCount === undefined || product.stockCount > 0);

                  return (
                    <div
                      key={product.id}
                      id={`compare-column-${product.id}`}
                      className="flex flex-col rounded-2xl bg-slate-950/70 border border-slate-800 hover:border-slate-700/80 p-4 sm:p-5 transition-all relative"
                    >
                      {/* Top Header Card Info */}
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase ${
                              highlightDiffs && brandsDifferent
                                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                                : 'bg-slate-800 text-slate-300'
                            }`}
                          >
                            {product.brand}
                          </span>
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-mono text-cyan-300 bg-cyan-500/10 border border-cyan-500/20 capitalize">
                            {product.category}
                          </span>
                        </div>

                        <button
                          id={`compare-col-remove-${product.id}`}
                          onClick={() => onRemoveProduct(product.id)}
                          className="p-1.5 rounded-lg bg-slate-900 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-slate-800 transition-colors"
                          title="Remove from comparison"
                          aria-label={`Remove ${product.name} from comparison`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Product Image */}
                      <div
                        className="relative aspect-[4/3] rounded-xl bg-slate-900 overflow-hidden mb-3 border border-slate-800/80 cursor-pointer group"
                        onClick={() => onQuickView?.(product)}
                      >
                        <img
                          src={product.image}
                          alt={product.name}
                          width={400}
                          height={300}
                          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              'https://images.unsplash.com/photo-1591488320449-011701bb6704?w=600&auto=format&fit=crop&q=80';
                          }}
                        />
                        {product.badge && (
                          <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-cyan-500 text-slate-950 text-[10px] font-extrabold uppercase tracking-wide">
                            {product.badge}
                          </span>
                        )}
                        {discountPercent > 0 && (
                          <span className="absolute top-2 right-2 px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-extrabold">
                            -{discountPercent}%
                          </span>
                        )}
                      </div>

                      {/* Title & Rating */}
                      <h3
                        onClick={() => onQuickView?.(product)}
                        className="font-bold text-sm sm:text-base text-white hover:text-cyan-400 transition-colors line-clamp-2 mb-2 cursor-pointer leading-tight min-h-[2.5rem]"
                        title={product.name}
                      >
                        {product.name}
                      </h3>

                      <div className="flex items-center gap-1 text-amber-400 text-xs mb-4">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span className="font-bold text-white text-xs">{product.rating.toFixed(1)}</span>
                        <span className="text-slate-400 text-[11px]">({product.reviewsCount} reviews)</span>
                      </div>

                      {/* Price Section */}
                      <div
                        className={`p-3 rounded-xl mb-4 border transition-colors ${
                          highlightDiffs && pricesDifferent
                            ? 'bg-amber-500/10 border-amber-500/30'
                            : 'bg-slate-900/90 border-slate-800'
                        }`}
                      >
                        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block mb-0.5">
                          Price in Pakistan
                        </span>
                        <div className="flex items-baseline gap-2">
                          <span className="text-xl font-extrabold text-cyan-400 font-mono tracking-tight">
                            {formatPKR(product.price)}
                          </span>
                          {product.originalPrice && product.originalPrice > product.price && (
                            <span className="text-xs text-slate-400 line-through font-mono">
                              {formatPKR(product.originalPrice)}
                            </span>
                          )}
                        </div>
                        {discountPercent > 0 && (
                          <span className="text-[10px] text-emerald-400 font-semibold block mt-1">
                            Save {formatPKR((product.originalPrice || 0) - product.price)} ({discountPercent}% OFF)
                          </span>
                        )}
                      </div>

                      {/* Stock & Availability */}
                      <div
                        className={`p-3 rounded-xl mb-4 border transition-colors ${
                          highlightDiffs && stockDifferent
                            ? 'bg-amber-500/10 border-amber-500/30'
                            : 'bg-slate-900/60 border-slate-800'
                        }`}
                      >
                        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block mb-1">
                          Stock & Availability
                        </span>
                        <div className="flex items-center justify-between">
                          {isInStock ? (
                            <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                              In Stock {product.stockCount ? `(${product.stockCount} units)` : ''}
                            </span>
                          ) : (
                            <span className="text-xs font-semibold text-rose-400 flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-rose-400" />
                              Out of Stock
                            </span>
                          )}

                          <span className="text-[11px] text-cyan-300 font-medium flex items-center gap-1">
                            <Truck className="w-3 h-3 text-cyan-400" /> COD Valid
                          </span>
                        </div>
                      </div>

                      {/* Key Performance / Storage / Speed */}
                      <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 mb-4">
                        <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider block mb-1 flex items-center gap-1">
                          <Zap className="w-3 h-3 text-cyan-400" /> Speed & Key Specs
                        </span>
                        <p className="text-xs text-slate-200 font-mono leading-relaxed bg-slate-950/70 p-2 rounded-lg border border-slate-800/80">
                          {product.shortSpecs}
                        </p>
                      </div>

                      {/* Warranty & Guarantee */}
                      <div
                        className={`p-3 rounded-xl mb-4 border transition-colors ${
                          highlightDiffs && warrantiesDifferent
                            ? 'bg-amber-500/10 border-amber-500/30'
                            : 'bg-slate-900/60 border-slate-800'
                        }`}
                      >
                        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block mb-1">
                          Warranty Coverage
                        </span>
                        <div className="flex items-center gap-1.5 text-xs text-slate-200 font-semibold">
                          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span>{product.warranty}</span>
                        </div>
                      </div>

                      {/* Technical Specs Breakdown */}
                      <div className="flex-1 p-3 rounded-xl bg-slate-900/60 border border-slate-800 mb-5">
                        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block mb-2">
                          Detailed Specifications ({product.specs.length})
                        </span>
                        <ul className="space-y-1.5">
                          {product.specs.map((spec, idx) => (
                            <li
                              key={idx}
                              className="text-xs text-slate-300 flex items-start gap-2 leading-tight"
                            >
                              <Check className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                              <span>{spec}</span>
                            </li>
                          ))}
                        </ul>

                        {product.compatibilityNote && (
                          <div className="mt-3 pt-2.5 border-t border-slate-800 flex items-start gap-1.5 text-[11px] text-amber-300/90">
                            <Info className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                            <span>{product.compatibilityNote}</span>
                          </div>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="space-y-2 mt-auto">
                        <button
                          id={`compare-add-to-cart-${product.id}`}
                          onClick={() => handleAddToCartWithFeedback(product)}
                          disabled={!isInStock}
                          className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-bold text-xs transition-all ${
                            !isInStock
                              ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                              : isAdded
                              ? 'bg-emerald-600 text-white'
                              : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-md shadow-cyan-500/20 active:scale-95'
                          }`}
                        >
                          {!isInStock ? (
                            <span>Out of Stock</span>
                          ) : isAdded ? (
                            <>
                              <Check className="w-4 h-4 stroke-[3]" />
                              <span>Added to Cart!</span>
                            </>
                          ) : (
                            <>
                              <ShoppingCart className="w-4 h-4" />
                              <span>Add to Cart</span>
                            </>
                          )}
                        </button>

                        <a
                          id={`compare-whatsapp-order-${product.id}`}
                          href={generateProductWhatsAppUrl(product)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-emerald-950/70 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-300 text-xs font-semibold transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Order on WhatsApp</span>
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Comparison Trust Tip */}
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>
                  All hardware items are tested and verified before dispatch across Pakistan via Cash on Delivery.
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0 font-mono text-[11px]">
                <span>Compare capacity: Up to 3 models</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
