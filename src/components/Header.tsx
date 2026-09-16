import React, { useState, memo } from 'react';
import {
  Search,
  ShoppingCart,
  MessageCircle,
  Menu,
  X,
  Cpu,
  HardDrive,
  BatteryCharging,
  Headphones,
  MousePointer,
  Sparkles,
  PhoneCall,
  Lock
} from 'lucide-react';
import { CategoryId } from '../types';
import { STORE_PHONE_DISPLAY, STORE_PHONE_RAW } from '../utils/formatters';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  cartItemCount: number;
  onOpenCart: () => void;
  selectedCategory: CategoryId;
  onSelectCategory: (category: CategoryId) => void;
  onOpenAdmin?: () => void;
}

const Header = memo(function Header({
  searchQuery,
  onSearchChange,
  cartItemCount,
  onOpenCart,
  selectedCategory,
  onSelectCategory,
  onOpenAdmin,
}: HeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const quickCategories: { id: CategoryId; label: string; icon: React.ReactNode }[] = [
    { id: 'all', label: 'All Parts', icon: <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> },
    { id: 'batteries', label: 'Batteries', icon: <BatteryCharging className="w-3.5 h-3.5 text-emerald-400" /> },
    { id: 'storage', label: 'SSDs & HDDs', icon: <HardDrive className="w-3.5 h-3.5 text-amber-400" /> },
    { id: 'ram', label: 'RAM', icon: <Cpu className="w-3.5 h-3.5 text-cyan-400" /> },
    { id: 'peripherals', label: 'Peripherals', icon: <MousePointer className="w-3.5 h-3.5 text-purple-400" /> },
    { id: 'headphones', label: 'Audio', icon: <Headphones className="w-3.5 h-3.5 text-sky-400" /> },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#0f172a]/95 backdrop-blur-md border-b border-slate-800/80 shadow-lg shadow-black/40">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between min-h-[4rem] sm:h-20 py-2 sm:py-0 gap-1.5 sm:gap-6">
          
          {/* Brand Logo */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              id="header-brand-logo-btn"
              onClick={() => {
                onSelectCategory('all');
                onSearchChange('');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex items-center gap-2 sm:gap-2.5 text-left group transition-transform focus:outline-none"
            >
              <div className="w-8 h-8 min-[360px]:w-9 min-[360px]:h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-cyan-600 via-cyan-500 to-sky-400 flex items-center justify-center shadow-lg shadow-cyan-500/25 ring-1 ring-cyan-400/40 group-hover:shadow-cyan-400/40 group-hover:scale-105 transition-all shrink-0">
                <Cpu className="w-4 h-4 min-[360px]:w-5 min-[360px]:h-5 sm:w-6 sm:h-6 text-slate-950 stroke-[2.2]" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1 sm:gap-1.5 leading-none">
                  <span className="font-extrabold text-sm min-[360px]:text-base sm:text-xl tracking-tight text-white group-hover:text-cyan-400 transition-colors">
                    HM
                  </span>
                  <span className="font-bold text-sm min-[360px]:text-base sm:text-xl tracking-tight text-cyan-400">
                    COMPUTER
                  </span>
                </div>
                <span className="text-[8px] min-[360px]:text-[9px] sm:text-[10px] font-medium tracking-wider uppercase text-slate-400 mt-0.5">
                  Pakistan Genuine Parts
                </span>
              </div>
            </button>
          </div>

          {/* Search Bar - Center */}
          <div className="flex-1 max-w-xl hidden md:block">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-slate-400" />
              </div>
              <input
                id="main-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search SSDs, Laptop Batteries, RAM DDR4/DDR5, Keyboards..."
                className="w-full pl-10 pr-10 py-2.5 bg-slate-900/90 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all shadow-inner"
              />
              {searchQuery && (
                <button
                  id="header-clear-search-btn"
                  onClick={() => onSearchChange('')}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-white transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Action Buttons Right */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Direct WhatsApp Contact Button */}
            <a
              id="header-whatsapp-btn"
              href={`https://wa.me/${STORE_PHONE_RAW}?text=${encodeURIComponent('Salam HM Computer! I want to inquire about availability and pricing of hardware.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/80 border border-emerald-500/40 text-emerald-400 text-xs font-semibold shadow-sm transition-all hover:scale-[1.02]"
              title="Order or Inquire directly via WhatsApp"
            >
              <MessageCircle className="w-4 h-4 fill-emerald-400/20 shrink-0" />
              <span className="hidden lg:inline">WhatsApp Order</span>
              <span className="lg:hidden">WhatsApp</span>
            </a>

            {/* Shopping Cart Drawer Trigger */}
            <button
              id="header-cart-btn"
              onClick={onOpenCart}
              aria-label="View Shopping Cart"
              className="relative inline-flex items-center justify-center p-2 sm:px-4 sm:py-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700/90 border border-slate-700 text-slate-200 hover:text-white transition-all shadow-md group active:scale-95 shrink-0"
            >
              <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-400 group-hover:scale-110 transition-transform" />
              <span className="hidden sm:inline-block ml-2 text-xs font-semibold text-slate-200">
                Cart
              </span>

              {cartItemCount > 0 && (
                <span
                  id="header-cart-badge"
                  className="absolute -top-1.5 -right-1.5 bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 text-[10px] sm:text-[11px] font-extrabold w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center shadow-lg shadow-amber-500/30 animate-pulse ring-2 ring-slate-900"
                >
                  {cartItemCount > 99 ? '99+' : cartItemCount}
                </span>
              )}
            </button>

            {/* Admin Portal Quick Access */}
            {onOpenAdmin && (
              <button
                id="header-admin-portal-btn"
                onClick={onOpenAdmin}
                className="hidden xl:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800/60 hover:bg-slate-800 text-slate-300 hover:text-cyan-400 border border-slate-700/60 text-xs font-semibold transition-colors"
                title="Store Staff & Admin Portal"
              >
                <Lock className="w-3.5 h-3.5 text-cyan-400" />
                <span>Admin</span>
              </button>
            )}

            {/* Mobile Menu Toggle */}
            <button
              id="header-mobile-menu-toggle-btn"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 sm:p-2.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white focus:outline-none shrink-0"
              aria-label="Toggle Navigation Menu"
            >
              {isMobileMenuOpen ? <X className="w-4 h-4 sm:w-5 sm:h-5" /> : <Menu className="w-4 h-4 sm:w-5 sm:h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Search Input (Visible on small screens) */}
        <div className="md:hidden pb-3">
          <div className="relative">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              id="mobile-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search SSDs, Batteries, RAM, Mouse..."
              className="w-full pl-10 pr-9 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-cyan-500"
            />
            {searchQuery && (
              <button
                id="mobile-clear-search-btn"
                onClick={() => onSearchChange('')}
                className="absolute right-3 top-2.5 text-slate-400"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Desktop Quick Category Links Bar */}
        <div className="hidden md:flex items-center gap-1.5 py-2.5 border-t border-slate-800/60 overflow-x-auto scrollbar-none">
          {quickCategories.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                id={`header-nav-cat-${cat.id}`}
                onClick={() => onSelectCategory(cat.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40 shadow-sm shadow-cyan-500/10'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                {cat.icon}
                <span>{cat.label}</span>
              </button>
            );
          })}

          <div className="ml-auto hidden lg:flex items-center gap-3 text-xs text-slate-400 pl-4 border-l border-slate-800">
            <span className="flex items-center gap-1.5 text-cyan-400 font-mono">
              <PhoneCall className="w-3.5 h-3.5" />
              {STORE_PHONE_DISPLAY}
            </span>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {isMobileMenuOpen && (
        <div id="mobile-navigation-drawer" className="md:hidden bg-slate-900 border-t border-slate-800 px-4 py-4 space-y-4">
          <div>
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Browse Categories
            </div>
            <div className="grid grid-cols-2 gap-2">
              {quickCategories.map((cat) => (
                <button
                  key={cat.id}
                  id={`mobile-nav-cat-${cat.id}`}
                  onClick={() => {
                    onSelectCategory(cat.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`flex items-center gap-2 p-2.5 rounded-xl text-left text-xs font-medium border ${
                    selectedCategory === cat.id
                      ? 'bg-cyan-950/70 border-cyan-500/50 text-cyan-300'
                      : 'bg-slate-800/70 border-slate-700/60 text-slate-300'
                  }`}
                >
                  {cat.icon}
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800 flex flex-col gap-2">
            <a
              id="mobile-nav-whatsapp-order"
              href={`https://wa.me/${STORE_PHONE_RAW}?text=${encodeURIComponent('Salam HM Computer! I want to order PC hardware via WhatsApp.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Order via WhatsApp ({STORE_PHONE_DISPLAY})
            </a>

            {onOpenAdmin && (
              <button
                id="mobile-nav-admin-portal-btn"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onOpenAdmin();
                }}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs border border-slate-700 transition-colors"
              >
                <Lock className="w-3.5 h-3.5 text-cyan-400" />
                Store Admin Portal
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
});

export default Header;
