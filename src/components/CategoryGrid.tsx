import React, { memo } from 'react';
import {
  BatteryCharging,
  HardDrive,
  Usb,
  Cpu,
  MousePointer,
  Headphones,
  LayoutGrid
} from 'lucide-react';
import { CATEGORIES } from '../data/products';
import { CategoryId } from '../types';

interface CategoryGridProps {
  selectedCategory: CategoryId;
  onSelectCategory: (category: CategoryId) => void;
}

const CategoryGrid = memo(function CategoryGrid({
  selectedCategory,
  onSelectCategory,
}: CategoryGridProps) {
  const getCategoryIcon = (id: CategoryId) => {
    switch (id) {
      case 'batteries':
        return <BatteryCharging className="w-6 h-6 text-emerald-400" />;
      case 'storage':
        return <HardDrive className="w-6 h-6 text-cyan-400" />;
      case 'portable':
        return <Usb className="w-6 h-6 text-sky-400" />;
      case 'ram':
        return <Cpu className="w-6 h-6 text-indigo-400" />;
      case 'peripherals':
        return <MousePointer className="w-6 h-6 text-amber-400" />;
      case 'headphones':
        return <Headphones className="w-6 h-6 text-purple-400" />;
      default:
        return <LayoutGrid className="w-6 h-6 text-cyan-400" />;
    }
  };

  return (
    <section aria-label="Category Selection" id="category-filter-section" className="py-10 bg-slate-900/60 border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <span>Explore Categories</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Select Hardware Category
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Genuine laptop spares, storage upgrades, and high-performance PC accessories
            </p>
          </div>

          {/* Quick Clear / All Button */}
          {selectedCategory !== 'all' && (
            <button
              id="clear-category-filter-btn"
              onClick={() => onSelectCategory('all')}
              className="self-start md:self-auto text-xs font-semibold text-cyan-400 hover:text-cyan-300 underline underline-offset-4 decoration-cyan-500/50 hover:decoration-cyan-400 transition-colors"
            >
              Reset to All Hardware ({CATEGORIES[0].itemCount} items)
            </button>
          )}
        </div>

        {/* Category Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3 sm:gap-4">
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.id;

            return (
              <button
                key={cat.id}
                id={`category-card-btn-${cat.id}`}
                onClick={() => onSelectCategory(cat.id)}
                className={`relative flex flex-col items-center text-center p-4 sm:p-5 rounded-2xl border transition-all duration-200 group focus:outline-none ${
                  isSelected
                    ? 'bg-gradient-to-b from-slate-800 to-slate-900 border-cyan-500 shadow-lg shadow-cyan-500/20 scale-[1.03] ring-2 ring-cyan-500/30'
                    : 'bg-slate-950/70 hover:bg-slate-800/80 border-slate-800 hover:border-slate-700 shadow-sm hover:scale-[1.01]'
                }`}
              >
                {/* Badge if available */}
                {cat.badge && (
                  <span
                    className={`absolute -top-2.5 px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide shadow-sm ${
                      isSelected
                        ? 'bg-cyan-500 text-slate-950 ring-1 ring-cyan-300'
                        : 'bg-slate-800 text-cyan-300 border border-slate-700'
                    }`}
                  >
                    {cat.badge}
                  </span>
                )}

                {/* Icon Container with glowing ring */}
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 transition-transform group-hover:scale-110 ${
                    isSelected
                      ? 'bg-cyan-950/90 border border-cyan-400/50 shadow-md shadow-cyan-500/30'
                      : 'bg-slate-900 border border-slate-800 group-hover:border-slate-700'
                  }`}
                >
                  {getCategoryIcon(cat.id)}
                </div>

                {/* Title */}
                <span
                  className={`text-xs sm:text-sm font-bold leading-snug tracking-tight mb-1 transition-colors ${
                    isSelected ? 'text-white' : 'text-slate-300 group-hover:text-white'
                  }`}
                >
                  {cat.name}
                </span>

                {/* Item Count */}
                <span
                  className={`text-[11px] font-mono ${
                    isSelected ? 'text-cyan-400 font-semibold' : 'text-slate-400'
                  }`}
                >
                  {cat.itemCount} Products
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
});

export default CategoryGrid;
