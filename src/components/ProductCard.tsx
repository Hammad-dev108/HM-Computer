import React, { useState, memo } from 'react';
import {
  ShoppingCart,
  MessageCircle,
  ShieldCheck,
  Truck,
  Check,
  Eye,
  Star,
  Zap,
  Loader2,
  ArrowLeftRight,
} from 'lucide-react';
import { Product } from '../types';
import {
  formatPKR,
  generateProductWhatsAppUrl,
  getDiscountPercentage,
} from '../utils/formatters';

interface ProductCardProps {
  key?: React.Key;
  product: Product;
  onAddToCart: (product: Product) => void;
  onQuickView: (product: Product) => void;
  isCompared?: boolean;
  onToggleCompare?: (product: Product) => void;
}

const ProductCard = memo(function ProductCard({
  product,
  onAddToCart,
  onQuickView,
  isCompared = false,
  onToggleCompare,
}: ProductCardProps) {
  const [isAdded, setIsAdded] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const discountPercent = getDiscountPercentage(product.price, product.originalPrice);

  const isProductInStock = product.inStock && (product.stockCount === undefined || product.stockCount > 0);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isProductInStock) return;
    onAddToCart(product);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1600);
  };

  const getBadgeStyle = (badge?: string) => {
    switch (badge) {
      case 'Best Seller':
        return 'bg-amber-500 text-slate-950 border-amber-400';
      case 'Sale':
        return 'bg-rose-500 text-white border-rose-400';
      case 'Hot Deal':
        return 'bg-cyan-500 text-slate-950 border-cyan-300';
      case 'New Arrival':
        return 'bg-indigo-500 text-white border-indigo-400';
      default:
        return 'bg-emerald-500/90 text-slate-950 border-emerald-400';
    }
  };

  return (
    <div
      id={`product-card-${product.id}`}
      className="group relative flex flex-col rounded-2xl bg-slate-900/90 border border-slate-800/90 hover:border-slate-700 hover:shadow-xl hover:shadow-cyan-950/30 transition-all duration-300 overflow-hidden"
    >
      {/* Top Media Area */}
      <div className="relative aspect-[4/3] bg-slate-950 overflow-hidden cursor-pointer" onClick={() => onQuickView(product)}>
        {/* Placeholder Glow Background */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent z-10" />

        {/* Product Image with fixed aspect ratio container for zero CLS */}
        <img
          src={product.image}
          alt={product.name}
          width={500}
          height={375}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setImageLoaded(true)}
          onError={(e) => {
            setImageLoaded(true);
            (e.target as HTMLImageElement).src =
              'https://images.unsplash.com/photo-1591488320449-011701bb6704?w=600&auto=format&fit=crop&q=80';
          }}
          className={`w-full h-full object-cover object-center group-hover:scale-105 transition-all duration-300 ease-out ${
            imageLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.02]'
          }`}
        />

        {/* Loading Skeleton / Spinner State */}
        {!imageLoaded && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900 select-none z-10">
            <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-800/80 to-slate-900 animate-pulse" />
            <div className="relative z-10 flex flex-col items-center gap-2">
              <Loader2 className="w-6 h-6 text-cyan-400 animate-spin" />
              <span className="text-[10px] font-mono text-slate-400 font-semibold tracking-wider uppercase">
                Loading
              </span>
            </div>
          </div>
        )}

        {/* Badges Overlays */}
        <div className="absolute top-3 left-3 z-20 flex flex-col gap-1.5 items-start">
          {product.badge && (
            <span
              className={`px-2.5 py-0.5 rounded-md text-[11px] font-extrabold uppercase tracking-wide border shadow-md ${getBadgeStyle(
                product.badge
              )}`}
            >
              {product.badge}
            </span>
          )}
          {discountPercent > 0 && (
            <span className="px-2 py-0.5 rounded-md bg-rose-950/90 text-rose-300 border border-rose-600/60 text-[10px] font-bold">
              -{discountPercent}% OFF
            </span>
          )}
        </div>

        {/* Brand Tag & Compare Action Right */}
        <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
          {onToggleCompare && (
            <button
              id={`product-card-compare-btn-${product.id}`}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleCompare(product);
              }}
              className={`px-2 py-0.5 rounded-md text-[11px] font-semibold flex items-center gap-1 transition-all shadow-md backdrop-blur-md border ${
                isCompared
                  ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-bold ring-2 ring-cyan-400/40'
                  : 'bg-slate-950/80 hover:bg-slate-800 text-slate-300 hover:text-cyan-300 border-slate-700/80'
              }`}
              title={isCompared ? 'Remove from comparison' : 'Compare this hardware'}
              aria-pressed={isCompared}
            >
              <ArrowLeftRight className="w-3 h-3" />
              <span>{isCompared ? 'Comparing' : 'Compare'}</span>
            </button>
          )}
          <span className="px-2 py-0.5 rounded-md bg-slate-950/80 backdrop-blur-md border border-slate-700/80 text-[11px] font-mono text-slate-300 font-medium">
            {product.brand}
          </span>
        </div>

        {/* Quick View Button on Hover */}
        <button
          id={`product-quick-view-btn-${product.id}`}
          onClick={(e) => {
            e.stopPropagation();
            onQuickView(product);
          }}
          className="absolute inset-x-4 bottom-3 z-20 py-2 rounded-xl bg-slate-950/90 hover:bg-slate-900 border border-slate-700/90 text-white text-xs font-semibold backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all duration-200 flex items-center justify-center gap-1.5 shadow-lg"
        >
          <Eye className="w-3.5 h-3.5 text-cyan-400" />
          <span>Quick View Specs</span>
        </button>
      </div>

      {/* Product Content Body */}
      <div className="flex-1 flex flex-col p-4 sm:p-5">
        
        {/* Rating & Review Counter */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1 text-amber-400 text-xs">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span className="font-bold text-white text-xs">{product.rating.toFixed(1)}</span>
            <span className="text-slate-400 text-[11px]">({product.reviewsCount})</span>
          </div>
          {isProductInStock ? (
            <span className="text-[11px] font-medium text-emerald-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              In Stock
            </span>
          ) : (
            <span className="text-[11px] font-medium text-rose-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
              Out of Stock
            </span>
          )}
        </div>

        {/* Product Title */}
        <h3
          onClick={() => onQuickView(product)}
          className="font-bold text-sm sm:text-base text-white hover:text-cyan-400 transition-colors line-clamp-2 cursor-pointer leading-snug mb-1.5"
          title={product.name}
        >
          {product.name}
        </h3>

        {/* Short Specs Tag */}
        <p className="text-xs text-slate-400 line-clamp-1 mb-2 font-mono bg-slate-950/50 px-2 py-1 rounded-md border border-slate-800">
          {product.shortSpecs}
        </p>

        {/* Compare Checkbox Row */}
        {onToggleCompare && (
          <div className="flex items-center justify-between py-1 mb-2 border-y border-slate-800/60">
            <label
              htmlFor={`product-card-compare-chk-${product.id}`}
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-2 cursor-pointer select-none text-xs text-slate-300 hover:text-cyan-400 transition-colors w-full"
            >
              <input
                id={`product-card-compare-chk-${product.id}`}
                type="checkbox"
                checked={!!isCompared}
                onChange={() => onToggleCompare(product)}
                className="w-3.5 h-3.5 rounded border-slate-700 bg-slate-950 text-cyan-500 focus:ring-cyan-400 focus:ring-offset-slate-900 cursor-pointer accent-cyan-500"
              />
              <span className="text-[11px] font-medium flex items-center gap-1">
                <ArrowLeftRight className="w-3 h-3 text-cyan-400" />
                {isCompared ? (
                  <span className="text-cyan-300 font-bold">In Comparison ({product.brand})</span>
                ) : (
                  <span className="text-slate-400">Compare Specs & Price</span>
                )}
              </span>
            </label>
          </div>
        )}

        {/* Pricing in Pakistani Rupee */}
        <div className="mt-auto pt-2 mb-3">
          <div className="flex items-baseline gap-2">
            <span className="text-lg sm:text-xl font-extrabold text-cyan-400 font-mono tracking-tight">
              {formatPKR(product.price)}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-xs text-slate-400 line-through font-mono">
                {formatPKR(product.originalPrice)}
              </span>
            )}
          </div>
        </div>

        {/* Trust Badges on Card */}
        <div className="grid grid-cols-2 gap-1.5 py-2.5 px-2 mb-3.5 rounded-lg bg-slate-950/60 border border-slate-800/80 text-[11px] text-slate-300">
          <div className="flex items-center gap-1">
            <Truck className="w-3 h-3 text-cyan-400 shrink-0" />
            <span className="truncate">COD Available</span>
          </div>
          <div className="flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-emerald-400 shrink-0" />
            <span className="truncate">7-Day Warranty</span>
          </div>
        </div>

        {/* Action Buttons: Add to Cart + WhatsApp Direct */}
        <div className="grid grid-cols-2 gap-2">
          {/* Add to Cart Button */}
          <button
            id={`product-add-to-cart-btn-${product.id}`}
            onClick={handleAddToCart}
            disabled={!isProductInStock}
            className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl font-bold text-xs transition-all duration-200 active:scale-95 ${
              !isProductInStock
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed opacity-75'
                : isAdded
                ? 'bg-emerald-600 text-white'
                : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-md shadow-cyan-500/20'
            }`}
          >
            {!isProductInStock ? (
              <span>Out of Stock</span>
            ) : isAdded ? (
              <>
                <Check className="w-4 h-4 stroke-[3]" />
                <span>Added!</span>
              </>
            ) : (
              <>
                <ShoppingCart className="w-4 h-4" />
                <span>Add to Cart</span>
              </>
            )}
          </button>

          {/* Quick WhatsApp Order Button preconfigured with product name */}
          <a
            id={`product-whatsapp-order-btn-${product.id}`}
            href={generateProductWhatsAppUrl(product)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-300 hover:text-emerald-200 font-semibold text-xs transition-all hover:scale-[1.02] active:scale-95"
            title={`Order ${product.name} directly via WhatsApp`}
          >
            <MessageCircle className="w-3.5 h-3.5 fill-emerald-400/20" />
            <span className="truncate">WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
});

export default ProductCard;
