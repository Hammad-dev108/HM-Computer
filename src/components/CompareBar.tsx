import React from 'react';
import { ArrowLeftRight, X, Sparkles, Check } from 'lucide-react';
import { Product } from '../types';
import { formatPKR } from '../utils/formatters';

interface CompareBarProps {
  comparedProducts: Product[];
  onRemove: (productId: string) => void;
  onClear: () => void;
  onOpenComparison: () => void;
  maxItems?: number;
}

export default function CompareBar({
  comparedProducts,
  onRemove,
  onClear,
  onOpenComparison,
  maxItems = 3,
}: CompareBarProps) {
  if (comparedProducts.length === 0) return null;

  const canCompare = comparedProducts.length >= 2;
  const emptySlotsCount = Math.max(0, maxItems - comparedProducts.length);

  return (
    <aside
      id="floating-compare-bar"
      aria-label="Product comparison dock"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-1.5rem)] max-w-4xl bg-slate-900/95 backdrop-blur-xl border border-cyan-500/40 rounded-2xl p-3 sm:p-4 shadow-2xl shadow-cyan-950/60 transition-all duration-300 animate-fadeIn"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Left: Info & Indicator */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
            <ArrowLeftRight className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white tracking-tight">
                Compare Hardware
              </h3>
              <span
                id="compare-bar-count-badge"
                className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
              >
                {comparedProducts.length} / {maxItems}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {canCompare ? (
                <span className="text-emerald-400 font-medium flex items-center gap-1">
                  <Check className="w-3 h-3" /> Ready to compare side-by-side!
                </span>
              ) : (
                <span className="text-amber-400">Select at least 1 more product</span>
              )}
            </p>
          </div>
        </div>

        {/* Center: Selected Product Thumbnails */}
        <div className="flex items-center gap-2 overflow-x-auto py-1 scrollbar-none">
          {comparedProducts.map((product) => (
            <div
              key={product.id}
              id={`compare-thumb-${product.id}`}
              className="group relative flex items-center gap-2.5 bg-slate-950/80 border border-slate-700/80 hover:border-cyan-500/50 rounded-xl p-1.5 pr-3 shrink-0 transition-all max-w-[200px] sm:max-w-[220px]"
            >
              <img
                src={product.image}
                alt={product.name}
                width={40}
                height={40}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg object-cover bg-slate-900 shrink-0 border border-slate-800"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    'https://images.unsplash.com/photo-1591488320449-011701bb6704?w=600&auto=format&fit=crop&q=80';
                }}
              />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold text-white truncate">
                  {product.name}
                </p>
                <p className="text-[10px] font-mono text-cyan-400 font-bold">
                  {formatPKR(product.price)}
                </p>
              </div>
              <button
                id={`compare-remove-btn-${product.id}`}
                onClick={() => onRemove(product.id)}
                className="p-1 rounded-full bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors shrink-0"
                title={`Remove ${product.name} from comparison`}
                aria-label={`Remove ${product.name} from comparison`}
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}

          {/* Empty slot placeholders */}
          {Array.from({ length: emptySlotsCount }).map((_, index) => (
            <div
              key={`empty-slot-${index}`}
              className="hidden sm:flex items-center justify-center w-28 sm:w-32 h-12 rounded-xl border border-dashed border-slate-700/80 bg-slate-950/30 text-[11px] text-slate-500 font-mono select-none"
            >
              + Slot {comparedProducts.length + index + 1}
            </div>
          ))}
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 self-end md:self-center shrink-0">
          <button
            id="compare-clear-all-btn"
            onClick={onClear}
            className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors"
          >
            Clear
          </button>

          <button
            id="compare-now-modal-btn"
            onClick={onOpenComparison}
            disabled={!canCompare}
            className={`flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 ${
              canCompare
                ? 'bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-slate-950 shadow-lg shadow-cyan-500/25 hover:scale-[1.02] active:scale-95 cursor-pointer'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Compare Now ({comparedProducts.length})</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
