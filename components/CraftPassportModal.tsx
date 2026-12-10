import { useEffect, useRef } from 'react';
import { Award, CheckCircle2, Clock, Leaf, Printer, X } from 'lucide-react';
import { Artisan, Product } from '../types';
import { ECO_SCORE_DETAILS, formatINR } from '../utils/formatters';

interface CraftPassportModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
  artisan?: Artisan;
}

/**
 * Authenticity Certificate modal showing Craft Passport provenance,
 * hours of work, eco score, and Hours-to-Value artisan income split.
 */
export function CraftPassportModal({
  isOpen,
  onClose,
  product,
  artisan,
}: CraftPassportModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    closeBtnRef.current?.focus();
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const artisanEarnings = Math.round(
    (product.price * product.artisanSharePercent) / 100
  );
  const hourlyArtisanValue = Math.round(artisanEarnings / Math.max(1, product.hoursOfWork));
  const ecoInfo = ECO_SCORE_DETAILS[product.ecoScore];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="craft-passport-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1A1411]/70 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border-2 border-[#C9A227]/60 bg-[#FBF7F0] dark:bg-[#241C17] text-[#3B2A20] dark:text-[#F3EAE0] p-6 sm:p-8 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#3B2A20]/12 dark:border-[#F6EFE3]/15 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-[#C9A227]/15 text-[#9B7A14] dark:text-[#E1BC43] flex items-center justify-center shrink-0">
              <Award className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-[#9B7A14] dark:text-[#E1BC43]">
                Craft Passport Certificate · #{product.id.toUpperCase()}
              </p>
              <h2 id="craft-passport-title" className="font-serif text-xl sm:text-2xl font-semibold">
                {product.name}
              </h2>
            </div>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close certificate"
            className="p-2 rounded-lg hover:bg-[#3B2A20]/8 dark:hover:bg-[#F6EFE3]/10 focus-visible:outline-2 focus-visible:outline-[#C2643F]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div className="p-3.5 rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/12 bg-[#F6EFE3] dark:bg-[#1A1411]">
            <p className="text-xs text-[#3B2A20]/65 dark:text-[#F3EAE0]/65">Original Maker</p>
            <p className="font-semibold mt-0.5">{product.ownerHistory.maker}</p>
            <p className="text-xs text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 mt-0.5">
              {artisan ? `${artisan.city}, ${artisan.state}` : 'India'}
            </p>
          </div>
          <div className="p-3.5 rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/12 bg-[#F6EFE3] dark:bg-[#1A1411]">
            <p className="text-xs text-[#3B2A20]/65 dark:text-[#F3EAE0]/65 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#C2643F]" aria-hidden="true" />
              Studio Labour Logged
            </p>
            <p className="font-semibold mt-0.5 tabular-nums">{product.hoursOfWork} Hours</p>
            <p className="text-xs text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 mt-0.5 tabular-nums">
              {formatINR(artisanEarnings)} ({product.artisanSharePercent}%) to maker
            </p>
          </div>
          <div className="p-3.5 rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/12 bg-[#F6EFE3] dark:bg-[#1A1411]">
            <p className="text-xs text-[#3B2A20]/65 dark:text-[#F3EAE0]/65 flex items-center gap-1">
              <Leaf className="w-3.5 h-3.5 text-[#6A8259]" aria-hidden="true" />
              Eco Footprint
            </p>
            <p className="font-semibold mt-0.5">{ecoInfo.label}</p>
            <p className="text-xs text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 mt-0.5 tabular-nums">
              ~{formatINR(hourlyArtisanValue)}/hr craft return
            </p>
          </div>
        </div>

        <div className="mt-5">
          <h3 className="font-serif text-base font-semibold mb-3">
            Verified Maker &amp; Ownership Provenance
          </h3>
          <ol className="space-y-3 border-l border-[#C9A227]/50 ml-2 pl-4">
            {product.ownerHistory.timeline.map((evt, idx) => (
              <li key={idx} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#C9A227]"
                />
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-sm font-semibold">{evt.title}</span>
                  <span className="text-xs font-mono text-[#3B2A20]/65 dark:text-[#F3EAE0]/65">
                    {evt.date}
                  </span>
                </div>
                <p className="text-xs text-[#3B2A20]/75 dark:text-[#F3EAE0]/75 mt-0.5">
                  {evt.actor} · {evt.location} — {evt.note}
                </p>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-6 pt-4 border-t border-[#3B2A20]/12 dark:border-[#F6EFE3]/15 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-[#6A8259] dark:text-[#9CB08B] font-medium">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {product.ownerHistory.verifiedProvenance
                ? 'Provenance Verified by Kaladarshan Guild'
                : 'Provenance Verification Pending Review'}
            </span>
          </div>
          <div className="flex items-center gap-2.5 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-[#3B2A20]/20 dark:border-[#F6EFE3]/20 hover:bg-[#3B2A20]/5 dark:hover:bg-[#F6EFE3]/5"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              Print Certificate
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#3B2A20] text-[#F6EFE3] dark:bg-[#F6EFE3] dark:text-[#1A1411]"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
