import { Link } from 'react-router-dom';

/**
 * Shared responsive split layout for authentication pages.
 * Left/Top shows Kaladarshan brand storytelling; Right holds the active form.
 */
export function AuthSplitLayout({ children }) {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 lg:py-12">
      {/* Mobile Brand Banner */}
      <div className="lg:hidden mb-6 rounded-xl border border-[#3B2A20]/12 dark:border-[#F6EFE3]/12 bg-[#FBF7F0] dark:bg-[#241C17] px-5 py-4 flex items-center justify-between gap-3">
        <div>
          <Link
            to="/"
            className="font-serif text-xl font-bold text-[#3B2A20] dark:text-[#F6EFE3]"
          >
            Kaladarshan
          </Link>
          <p className="text-xs text-[#C2643F] font-semibold mt-0.5">
            Every piece has a maker
          </p>
        </div>
        <span className="text-xs text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 text-right">
          Handcrafted Provenance
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Desktop Editorial Brand Panel */}
        <aside className="hidden lg:flex lg:col-span-5 relative rounded-2xl overflow-hidden border border-[#3B2A20]/12 dark:border-[#F6EFE3]/12 min-h-[540px]">
          <img
            src="/src/assets/images/hero_indian_artisan_1795454461087.jpg"
            alt="Indian master artisan shaping clay inside a sunlit workshop"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#1A1411]/95 via-[#1A1411]/55 to-[#1A1411]/35"
          />
          <div className="relative z-10 p-8 flex flex-col justify-between text-[#FBF7F0]">
            <div>
              <Link
                to="/"
                className="font-serif text-2xl font-bold tracking-tight text-[#FBF7F0] focus-visible:outline-2 focus-visible:outline-[#C9A227]"
              >
                Kaladarshan
              </Link>
              <p className="mt-2 font-serif text-3xl font-bold leading-snug text-balance">
                Every piece has a maker
              </p>
            </div>

            <div className="space-y-4 text-sm text-[#F3EAE0]/90">
              <p className="leading-relaxed">
                Connect directly with verified Indian craft studios across pottery, handloom weaving, wood carving, and heritage metalwork.
              </p>
              <div className="pt-4 border-t border-[#F6EFE3]/20 grid grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="font-semibold text-[#E5C258]">Direct Maker Payouts</p>
                  <p className="text-[#F3EAE0]/75 mt-0.5">Up to 90% directly to studios</p>
                </div>
                <div>
                  <p className="font-semibold text-[#9CB08B]">Verified Provenance</p>
                  <p className="text-[#F3EAE0]/75 mt-0.5">Documented studio origin</p>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Form Container */}
        <section className="lg:col-span-7 rounded-2xl border border-[#3B2A20]/12 dark:border-[#F6EFE3]/12 bg-[#FBF7F0] dark:bg-[#241C17] p-6 sm:p-8 flex flex-col justify-center">
          {children}
        </section>
      </div>
    </div>
  );
}
