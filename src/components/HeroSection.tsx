import React, { memo } from 'react';
import {
  ShieldCheck,
  Zap,
  Truck,
  ArrowRight,
  MessageCircle,
  Cpu,
  HardDrive,
  BatteryCharging,
  CheckCircle2
} from 'lucide-react';
import { STORE_PHONE_RAW } from '../utils/formatters';
import OptimizedImage from './OptimizedImage';

interface HeroSectionProps {
  onExploreClick: () => void;
  onSelectCategory: (cat: any) => void;
}

const HeroSection = memo(function HeroSection({ onExploreClick, onSelectCategory }: HeroSectionProps) {
  return (
    <section aria-label="Hero Showcase" id="hero-showcase-section" className="relative overflow-hidden bg-gradient-to-b from-[#0f172a] via-[#0d1527] to-[#0b1120] border-b border-slate-800/80 pt-10 pb-16 lg:pt-14 lg:pb-20">
      {/* High-tech background grid & glowing ambient light */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <div className="absolute -top-40 left-1/4 w-96 h-96 bg-cyan-500/30 rounded-full blur-3xl" />
        <div className="absolute top-1/2 right-10 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 left-10 w-80 h-80 bg-amber-500/15 rounded-full blur-3xl" />
        <div
          className="w-full h-full"
          style={{
            backgroundImage: `radial-gradient(rgba(6, 182, 212, 0.15) 1px, transparent 1px)`,
            backgroundSize: '24px 24px',
          }}
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          
          {/* Left Hero Content */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            
            {/* Top Badges */}
            <div className="inline-flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-950/90 border border-cyan-500/40 text-cyan-300 text-xs font-semibold shadow-sm">
                <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                Original Guarantee & 7-Day Checking
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-950/80 border border-amber-500/40 text-amber-300 text-xs font-semibold shadow-sm">
                <Truck className="w-3.5 h-3.5 text-amber-400" />
                Cash on Delivery Nationwide
              </span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Upgrade Your PC & Laptop —{' '}
              <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-amber-300 bg-clip-text text-transparent">
                100% Genuine Parts
              </span>{' '}
              in Pakistan
            </h1>

            {/* Subtitle & Value Proposition */}
            <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              Pakistan&apos;s reliable source for OEM Laptop Batteries, High-Speed NVMe SSDs, Desktop &amp; Laptop RAM, External Hard Disks, and Gaming Peripherals. Every part is tested before packing.
            </p>

            {/* Bullet Points */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-xl mx-auto lg:mx-0 text-left pt-1">
              <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span><strong>Karachi:</strong> Same / Next Day Express Dispatch</span>
              </div>
              <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span><strong>Nationwide:</strong> 2-3 Days via TCS & Leopards</span>
              </div>
              <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span><strong>Pay On Delivery:</strong> Zero advance required</span>
              </div>
              <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span><strong>Direct Support:</strong> WhatsApp pre-order advice</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5">
              <button
                id="hero-cta-shop-btn"
                onClick={onExploreClick}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-sm tracking-wide shadow-lg shadow-cyan-500/30 hover:shadow-cyan-400/40 hover:scale-[1.02] active:scale-95 transition-all"
              >
                <span>Shop Modern SSDs & RAM</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </button>

              <a
                id="hero-whatsapp-order-btn"
                href={`https://wa.me/${STORE_PHONE_RAW}?text=${encodeURIComponent('Salam HM Computer! I need advice for upgrading my PC / Laptop hardware.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 hover:border-emerald-500/50 text-emerald-400 hover:text-emerald-300 font-semibold text-sm transition-all shadow-md hover:scale-[1.02]"
              >
                <MessageCircle className="w-4 h-4 fill-emerald-400/20" />
                <span>Order on WhatsApp</span>
              </a>
            </div>

            {/* Quick Metrics Bar */}
            <div className="pt-4 grid grid-cols-3 gap-3 border-t border-slate-800/80 max-w-xl mx-auto lg:mx-0">
              <div className="text-center lg:text-left">
                <div className="font-extrabold text-xl sm:text-2xl text-cyan-400 font-mono">15,000+</div>
                <div className="text-[11px] text-slate-400">Parts Delivered in PK</div>
              </div>
              <div className="text-center lg:text-left border-x border-slate-800 px-2">
                <div className="font-extrabold text-xl sm:text-2xl text-amber-400 font-mono">100%</div>
                <div className="text-[11px] text-slate-400">Testing Guarantee</div>
              </div>
              <div className="text-center lg:text-left">
                <div className="font-extrabold text-xl sm:text-2xl text-emerald-400 font-mono">COD</div>
                <div className="text-[11px] text-slate-400">All Major Cities</div>
              </div>
            </div>
          </div>

          {/* Right Hero Visual Card */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-2xl bg-gradient-to-b from-slate-800/80 to-slate-900/90 border border-slate-700/80 p-5 sm:p-6 shadow-2xl shadow-cyan-950/40 backdrop-blur-sm">
              
              {/* Floating Top Badge */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-700/60 mb-5">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                  <span className="text-xs font-semibold text-emerald-400 tracking-wide uppercase">
                    Online Store • Dispatching from Karachi
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 font-mono">Fast Nationwide COD</span>
              </div>

              {/* 3 Hot Upgrade Highlights */}
              <div className="space-y-3.5">
                {/* Upgrade 1: SSD */}
                <div
                  onClick={() => onSelectCategory('storage')}
                  className="cursor-pointer group flex items-center gap-3.5 p-3 rounded-xl bg-slate-950/60 hover:bg-slate-800/80 border border-slate-800 hover:border-cyan-500/40 transition-all"
                >
                  <div className="w-12 h-12 rounded-lg bg-cyan-950/80 border border-cyan-500/30 overflow-hidden shrink-0 group-hover:scale-105 transition-transform">
                    <OptimizedImage
                      src="/images/products/nvme_ssd_m2_1789368450585.webp?auto=format&fit=crop&w=500&q=75"
                      alt="NVMe M.2 SSD"
                      width={48}
                      height={48}
                      loading="lazy"
                      decoding="async"
                      containerClassName="w-full h-full"
                      className="w-full h-full object-cover"
                      spinnerSize="sm"
                      fallbackIcon={<HardDrive className="w-5 h-5 text-cyan-400" />}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors">
                        NVMe M.2 High-Speed SSDs
                      </span>
                      <span className="text-xs font-bold text-amber-400 font-mono">From Rs. 4,800</span>
                    </div>
                    <p className="text-[11px] text-slate-400 truncate">
                      Kingston & Samsung Gen4 • Up to 7000MB/s
                    </p>
                  </div>
                </div>

                {/* Upgrade 2: Laptop Battery */}
                <div
                  onClick={() => onSelectCategory('batteries')}
                  className="cursor-pointer group flex items-center gap-3.5 p-3 rounded-xl bg-slate-950/60 hover:bg-slate-800/80 border border-slate-800 hover:border-emerald-500/40 transition-all"
                >
                  <div className="w-12 h-12 rounded-lg bg-emerald-950/80 border border-emerald-500/30 overflow-hidden shrink-0 group-hover:scale-105 transition-transform">
                    <OptimizedImage
                      src="/images/products/laptop_battery_pack_1789368435066.webp?auto=format&fit=crop&w=500&q=75"
                      alt="OEM Laptop Batteries"
                      width={48}
                      height={48}
                      loading="lazy"
                      decoding="async"
                      containerClassName="w-full h-full"
                      className="w-full h-full object-cover"
                      spinnerSize="sm"
                      fallbackIcon={<BatteryCharging className="w-5 h-5 text-emerald-400" />}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white group-hover:text-emerald-300 transition-colors">
                        OEM Laptop Batteries
                      </span>
                      <span className="text-xs font-bold text-amber-400 font-mono">From Rs. 4,950</span>
                    </div>
                    <p className="text-[11px] text-slate-400 truncate">
                      Dell, HP, Lenovo • 4-Cell Grade A Cells
                    </p>
                  </div>
                </div>

                {/* Upgrade 3: RAM */}
                <div
                  onClick={() => onSelectCategory('ram')}
                  className="cursor-pointer group flex items-center gap-3.5 p-3 rounded-xl bg-slate-950/60 hover:bg-slate-800/80 border border-slate-800 hover:border-cyan-500/40 transition-all"
                >
                  <div className="w-12 h-12 rounded-lg bg-blue-950/80 border border-blue-500/30 overflow-hidden shrink-0 group-hover:scale-105 transition-transform">
                    <OptimizedImage
                      src="/images/products/sk_hynix_sodimm_ram_1789368801424.webp?auto=format&fit=crop&w=500&q=75"
                      alt="DDR4 & DDR5 RAM Modules"
                      width={48}
                      height={48}
                      loading="lazy"
                      decoding="async"
                      containerClassName="w-full h-full"
                      className="w-full h-full object-cover"
                      spinnerSize="sm"
                      fallbackIcon={<Cpu className="w-5 h-5 text-blue-400" />}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white group-hover:text-blue-300 transition-colors">
                        DDR4 & DDR5 RAM Modules
                      </span>
                      <span className="text-xs font-bold text-amber-400 font-mono">From Rs. 3,800</span>
                    </div>
                    <p className="text-[11px] text-slate-400 truncate">
                      3200MHz Desktop & Laptop SODIMM Memory
                    </p>
                  </div>
                </div>
              </div>

              {/* Bottom Assurance Note */}
              <div className="mt-4 pt-3.5 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                <span className="flex items-center gap-1.5 text-cyan-300 font-medium">
                  <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                  Online Store | Dispatching from Karachi, Pakistan
                </span>
                <span className="font-medium text-emerald-400">Fast Nationwide COD</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
});

export default HeroSection;
