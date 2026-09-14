import React, { memo } from 'react';
import {
  Truck,
  ShieldCheck,
  Zap,
  Headphones,
  CheckCircle2,
  Clock,
  Award,
  PackageCheck
} from 'lucide-react';

const TrustSection = memo(function TrustSection() {
  const trustFeatures = [
    {
      icon: <Truck className="w-7 h-7 text-cyan-400" />,
      title: 'Cash on Delivery Nationwide',
      description:
        'Pay with cash at your doorstep when you inspect your parcel. Available in Karachi, Lahore, Islamabad, Rawalpindi, Faisalabad, Peshawar, Quetta, and all 150+ Pakistani cities.',
      highlight: 'Zero Advance Required for Standard Orders',
    },
    {
      icon: <ShieldCheck className="w-7 h-7 text-emerald-400" />,
      title: '7-Day Checking & Replacement',
      description:
        'Peace of mind with every order. Install your laptop battery, test your NVMe SSD, or benchmark your RAM. If there is any manufacturing defect, we replace it hassle-free.',
      highlight: 'Transparent Local Pakistan Warranty',
    },
    {
      icon: <Zap className="w-7 h-7 text-amber-400" />,
      title: 'Online Store | Dispatching from Karachi',
      description:
        'Orders are packed and dispatched daily directly from Karachi via premier courier partners (TCS, Leopards Express, Trax). Enjoy fast, reliable doorstep delivery with live tracking.',
      highlight: 'Fast Nationwide Cash on Delivery',
    },
    {
      icon: <PackageCheck className="w-7 h-7 text-indigo-400" />,
      title: '100% Pre-Dispatch Quality Check',
      description:
        'All hard disks are scanned with CrystalDiskInfo for 100% Health & 0 Bad Sectors. Laptop batteries are verified on real motherboard test benches for stable DC output.',
      highlight: 'Zero DOA (Dead On Arrival) Guarantee',
    },
  ];

  return (
    <section aria-label="Trust & Guarantees" id="pakistan-trust-section" className="py-14 bg-gradient-to-b from-[#0b1120] to-[#0f172a] border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/70 border border-cyan-500/30 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-3">
            <Award className="w-3.5 h-3.5" />
            <span>Why Buy from HM Computer</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Pakistan&apos;s Trusted Computer Hardware Partner
          </h2>
          <p className="text-sm sm:text-base text-slate-300 mt-2">
            We understand the challenges of buying tech online in Pakistan. That&apos;s why we guarantee 100% genuine components, pre-tested health, and safe Cash on Delivery.
          </p>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {trustFeatures.map((item, index) => (
            <div
              key={index}
              className="relative p-6 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 hover:shadow-xl hover:shadow-cyan-950/20 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center mb-4 shadow-inner">
                  {item.icon}
                </div>
                <h3 className="text-base font-bold text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed mb-4">
                  {item.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-800/80">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-cyan-400">
                  <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  {item.highlight}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Courier & Delivery Banner Strip */}
        <div className="mt-10 rounded-2xl bg-slate-950/80 border border-slate-800 p-4 sm:p-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-center md:text-left">
            <Clock className="w-5 h-5 text-amber-400 shrink-0 hidden sm:block" />
            <div>
              <div className="text-xs sm:text-sm font-bold text-white">
                Orders placed before 4:00 PM PKT are dispatched the same day!
              </div>
              <div className="text-xs text-slate-400">
                Official logistics partners: TCS Express, Leopards Courier, Trax Logistics &amp; PostEx
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
            <span className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700">TCS</span>
            <span className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700">Leopards</span>
            <span className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700">Trax COD</span>
          </div>
        </div>

      </div>
    </section>
  );
});

export default TrustSection;
