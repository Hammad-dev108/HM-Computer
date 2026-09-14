import React, { memo } from 'react';
import { MessageCircle, Phone, ShieldCheck, Truck } from 'lucide-react';
import { STORE_PHONE_DISPLAY, STORE_PHONE_RAW } from '../utils/formatters';

const AnnouncementBar = memo(function AnnouncementBar() {
  return (
    <aside aria-label="Announcement" id="top-announcement-bar" className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border-b border-cyan-950/60 text-xs py-2 px-4 text-slate-300 relative z-30">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
        {/* Main Ticker Message */}
        <div className="flex items-center gap-2 overflow-x-auto whitespace-nowrap scrollbar-none py-0.5">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-cyan-950/80 border border-cyan-500/30 text-cyan-400 font-medium text-[11px]">
            <Truck className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span>Cash on Delivery Across Pakistan</span>
          </span>
          <span className="text-slate-600 hidden sm:inline">•</span>
          <span className="text-slate-300 font-normal">
            Fast Delivery in Karachi (24-48 hrs) & Express Dispatch Nationwide
          </span>
          <span className="text-slate-600 hidden md:inline">•</span>
          <span className="hidden md:inline-flex items-center gap-1 text-emerald-400">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>7-Day Checking Warranty</span>
          </span>
        </div>

        {/* Contact Links */}
        <div className="flex items-center gap-3 shrink-0 text-slate-300">
          <a
            id="announcement-phone-link"
            href={`tel:${STORE_PHONE_DISPLAY}`}
            className="inline-flex items-center gap-1.5 hover:text-cyan-400 transition-colors"
            title="Call HM Computer Support"
          >
            <Phone className="w-3 h-3 text-cyan-400" />
            <span className="font-mono text-[11px] font-medium tracking-tight">Call: {STORE_PHONE_DISPLAY}</span>
          </a>
          <span className="text-slate-700">|</span>
          <a
            id="announcement-whatsapp-link"
            href={`https://wa.me/${STORE_PHONE_RAW}?text=${encodeURIComponent('Salam HM Computer! I have a question about PC parts.')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-medium transition-colors"
            title="Direct WhatsApp Chat"
          >
            <MessageCircle className="w-3 h-3" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </aside>
  );
});

export default AnnouncementBar;
