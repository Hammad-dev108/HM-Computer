import { useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { STORE_PHONE_RAW } from '../utils/formatters';

export default function FloatingWhatsApp() {
  const [showTooltip, setShowTooltip] = useState(true);

  return (
    <div id="floating-whatsapp" className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2 pointer-events-auto print:hidden max-w-[calc(100vw-2.5rem)]">
      {/* Mini Help Bubble */}
      {showTooltip && (
        <div className="relative bg-slate-900 border border-slate-700 text-white text-xs px-3.5 py-2 rounded-xl shadow-xl max-w-[260px] sm:max-w-xs flex items-center gap-2 animate-bounce duration-1000">
          <div className="flex-1">
            <span className="font-bold text-emerald-400 block text-[11px]">Need Advice or COD Help?</span>
            <span className="text-[11px] text-slate-300">Message HM Computer on WhatsApp</span>
          </div>
          <button
            onClick={() => setShowTooltip(false)}
            className="text-slate-400 hover:text-white p-0.5"
            aria-label="Dismiss message"
          >
            <X className="w-3.5 h-3.5" />
          </button>
          {/* Arrow */}
          <div className="absolute -bottom-1.5 right-6 w-3 h-3 bg-slate-900 border-b border-r border-slate-700 transform rotate-45" />
        </div>
      )}

      {/* Floating Action Button */}
      <a
        id="floating-whatsapp-btn"
        href={`https://wa.me/${STORE_PHONE_RAW}?text=${encodeURIComponent('Salam HM Computer! I am looking for computer hardware parts in Pakistan.')}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with HM Computer on WhatsApp"
        className="group relative flex items-center justify-center w-14 h-14 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-2xl shadow-emerald-500/40 hover:scale-110 active:scale-95 transition-all"
      >
        <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-30 pointer-events-none" />
        <MessageCircle className="w-7 h-7 fill-slate-950 text-slate-950 group-hover:rotate-12 transition-transform" />
      </a>
    </div>
  );
}
