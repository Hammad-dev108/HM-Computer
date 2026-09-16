import React, { memo } from 'react';
import {
  Cpu,
  Phone,
  Mail,
  MapPin,
  Clock,
  ShieldCheck,
  Truck,
  MessageCircle
} from 'lucide-react';
import { POPULAR_CITIES } from '../data/products';
import { CategoryId } from '../types';
import { Lock } from 'lucide-react';
import {
  STORE_EMAIL,
  STORE_LOCATION,
  STORE_PHONE_DISPLAY,
  STORE_PHONE_RAW
} from '../utils/formatters';

interface FooterProps {
  onSelectCategory: (cat: CategoryId) => void;
  onOpenAdmin?: () => void;
}

const Footer = memo(function Footer({ onSelectCategory, onOpenAdmin }: FooterProps) {
  return (
    <footer className="bg-slate-950 border-t border-slate-800 text-slate-400 text-xs">
      {/* Top Banner Feature Bar */}
      <div className="border-b border-slate-800/80 py-8 bg-slate-900/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-950 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white text-xs">Cash on Delivery (COD)</div>
              <div className="text-[11px] text-slate-400">All major cities across Pakistan</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-950 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white text-xs">7-Day Checking Warranty</div>
              <div className="text-[11px] text-slate-400">Easy testing &amp; replacement policy</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-950 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white text-xs">Dispatching from Karachi</div>
              <div className="text-[11px] text-slate-400">Fast Nationwide Cash on Delivery</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-950 border border-purple-500/30 flex items-center justify-center text-purple-400 shrink-0">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white text-xs">Direct WhatsApp Help</div>
              <div className="text-[11px] text-slate-400">Fast quotes &amp; compatibility check</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          
          {/* Col 1 & 2: Brand Story */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-600 to-sky-400 flex items-center justify-center shadow-lg shadow-cyan-500/20">
                <Cpu className="w-5 h-5 text-slate-950" />
              </div>
              <span className="font-extrabold text-xl tracking-tight text-white">
                HM <span className="text-cyan-400">COMPUTER</span>
              </span>
            </div>

            <p className="text-slate-400 text-xs leading-relaxed max-w-sm">
              HM Computer is Pakistan&apos;s trusted online computer and laptop hardware store. We operate exclusively as an online store, dispatching directly from Karachi with fast, reliable Cash on Delivery (COD) to all 150+ cities across Pakistan.
            </p>

            <div className="pt-2 space-y-2 text-xs">
              <div className="flex items-start gap-2 text-slate-200 font-medium">
                <MapPin className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>{STORE_LOCATION}</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-400 text-[11px] font-medium pl-6">
                <Truck className="w-3.5 h-3.5 shrink-0" />
                <span>Fast Nationwide COD (TCS, Leopards, Trax)</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <Phone className="w-4 h-4 text-cyan-400 shrink-0" />
                <a href={`tel:${STORE_PHONE_DISPLAY}`} className="hover:text-white font-mono">
                  {STORE_PHONE_DISPLAY}
                </a>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <Mail className="w-4 h-4 text-cyan-400 shrink-0" />
                <a href={`mailto:${STORE_EMAIL}`} className="hover:text-white">
                  {STORE_EMAIL}
                </a>
              </div>
            </div>
          </div>

          {/* Col 3: Hardware Categories */}
          <div>
            <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-3">
              Hardware Categories
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={() => onSelectCategory('batteries')}
                  className="hover:text-cyan-400 transition-colors"
                >
                  Laptop OEM Batteries
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCategory('storage')}
                  className="hover:text-cyan-400 transition-colors"
                >
                  NVMe M.2 &amp; SATA SSDs
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCategory('portable')}
                  className="hover:text-cyan-400 transition-colors"
                >
                  External Portable Drives
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCategory('ram')}
                  className="hover:text-cyan-400 transition-colors"
                >
                  DDR4 &amp; DDR5 RAM
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCategory('peripherals')}
                  className="hover:text-cyan-400 transition-colors"
                >
                  Mice &amp; Mechanical Keyboards
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCategory('headphones')}
                  className="hover:text-cyan-400 transition-colors"
                >
                  7.1 Gaming Headphones
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Popular Delivery Cities */}
          <div>
            <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-3">
              Popular COD Cities
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {POPULAR_CITIES.map((city) => (
                <span
                  key={city}
                  className="px-2 py-1 bg-slate-900 border border-slate-800 rounded-md text-[11px] text-slate-300"
                >
                  {city}
                </span>
              ))}
            </div>
            <p className="text-[11px] text-slate-500 mt-2">
              + 150 more cities, tehsils and towns via TCS &amp; Leopards Express
            </p>
          </div>

          {/* Col 5: Support & Timings */}
          <div>
            <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-3">
              Support &amp; Hours
            </h4>
            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                <div className="font-semibold text-white mb-1">Customer Support Hours</div>
                <div className="text-slate-400 text-[11px]">
                  Monday - Saturday: 10:30 AM - 9:30 PM PKT
                </div>
                <div className="text-slate-400 text-[11px]">
                  Sunday: Closed (WhatsApp queries answered next morning)
                </div>
              </div>

              <a
                href={`https://wa.me/${STORE_PHONE_RAW}?text=${encodeURIComponent('Salam HM Computer! I need customer support.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-xl bg-emerald-950 border border-emerald-500/40 text-emerald-400 font-semibold text-xs hover:bg-emerald-900 transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp Live Chat</span>
              </a>
            </div>
          </div>

        </div>

        {/* Bottom Copyright Strip */}
        <div className="mt-12 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <div className="flex items-center gap-3">
            <span>© {new Date().getFullYear()} HM Computer (Private) Limited. All rights reserved. Prices in PKR.</span>
            {onOpenAdmin && (
              <button
                id="footer-admin-portal-link"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1 text-slate-400 hover:text-cyan-400 transition-colors underline-offset-4 hover:underline cursor-pointer"
                title="Store Staff &amp; Administrator Login"
              >
                <Lock className="w-3 h-3 text-cyan-500" />
                <span>Admin Portal</span>
              </button>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-3 gap-y-1">
            <span className="text-cyan-400 font-medium">Online Store | Dispatching from Karachi, Pakistan</span>
            <span>•</span>
            <span className="text-emerald-400 font-medium">Fast Nationwide Cash on Delivery</span>
            <span>•</span>
            <span>100% Genuine Parts Guarantee</span>
          </div>
        </div>
      </div>
    </footer>
  );
});

export default Footer;
