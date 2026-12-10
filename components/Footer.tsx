import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Globe, Instagram, Mail } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { useRole } from '../hooks/useRole.js';
import { formatINR } from '../utils/formatters';
import { HandloomDivider } from './HandloomDivider';

/**
 * Marketplace footer featuring handloom divider, dynamic social impact counter,
 * validated newsletter signup, legal links, and creator/admin portal links.
 */
export function Footer() {
  const { state, dispatch, showToast } = useAppContext();
  const { isAuthenticated, isApprovedArtisan, isPendingArtisan, isAdmin } = useRole();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const approvedArtisansCount = state.artisans.filter(
    (a) => a.approvalStatus === 'approved'
  ).length;

  const historicalIncome = state.orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + Math.round(o.subtotal * 0.86), 0);
  // Base verified community ledger + live orders placed in session
  const totalIncomeGenerated = 1845000 + historicalIncome;

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    dispatch({ type: 'ADD_NEWSLETTER_EMAIL', payload: email.trim() });
    setEmail('');
    showToast({
      title: 'Subscribed to Artisan Dispatch',
      description: 'Monthly studio journals and workshop dates will arrive in your inbox.',
      variant: 'success',
    });
  };

  return (
    <footer className="mt-16 bg-[#EFE6D7] dark:bg-[#140F0D] text-[#3B2A20] dark:text-[#F3EAE0] no-print">
      <HandloomDivider />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        {/* Impact Counter Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-10 border-b border-[#3B2A20]/12 dark:border-[#F6EFE3]/12">
          <div>
            <p className="text-xs uppercase tracking-wider text-[#3B2A20]/65 dark:text-[#F3EAE0]/65">
              Verified Craft Studios
            </p>
            <p className="font-serif text-3xl font-bold mt-1 tabular-nums text-[#C2643F]">
              {approvedArtisansCount} Master Artisans
            </p>
            <p className="text-xs text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 mt-1">
              Across 10+ Indian heritage craft clusters
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-[#3B2A20]/65 dark:text-[#F3EAE0]/65">
              Total Income Generated for Makers
            </p>
            <p className="font-serif text-3xl font-bold mt-1 tabular-nums text-[#6A8259] dark:text-[#9CB08B]">
              {formatINR(totalIncomeGenerated)}
            </p>
            <p className="text-xs text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 mt-1">
              {100 - state.commissionRate}% average direct payout after platform fee
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold mb-2">Join the Craft Journal</p>
            <form onSubmit={handleNewsletter} className="flex gap-2" noValidate>
              <label htmlFor="footer-newsletter" className="sr-only">
                Email address for newsletter
              </label>
              <input
                id="footer-newsletter"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.in"
                className="flex-1 min-w-0 px-3 py-2 rounded-lg text-sm border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#FBF7F0] dark:bg-[#241C17] focus-visible:outline-2 focus-visible:outline-[#C2643F]"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#3B2A20] text-[#F6EFE3] dark:bg-[#C2643F] dark:text-[#FBF7F0] hover:opacity-90 whitespace-nowrap shrink-0"
              >
                Subscribe
              </button>
            </form>
            {error && <p className="text-xs text-[#C2643F] mt-1">{error}</p>}
          </div>
        </div>

        {/* Navigation & Links */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 py-10 text-sm">
          <div>
            <p className="font-serif text-lg font-bold mb-3">Kaladarshan</p>
            <p className="text-xs text-[#3B2A20]/75 dark:text-[#F3EAE0]/75 leading-relaxed">
              Every piece has a maker. Connecting thoughtful collectors directly with verified Indian workshops, cooperatives, and living heritage traditions.
            </p>
            <div className="flex items-center gap-3 mt-4 text-[#3B2A20]/75 dark:text-[#F3EAE0]/75">
              <a
                href="#social-instagram"
                onClick={(e) => {
                  e.preventDefault();
                  showToast({ title: 'Follow @kaladarshan.in', description: 'Studio reels & kiln firings shared weekly.' });
                }}
                aria-label="Kaladarshan Instagram"
                className="p-1.5 rounded-md hover:text-[#C2643F]"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <Link to="/contact" aria-label="Email Kaladarshan" className="p-1.5 rounded-md hover:text-[#C2643F]">
                <Mail className="w-4 h-4" />
              </Link>
              <Link to="/artisans" aria-label="Explore India Craft Map" className="p-1.5 rounded-md hover:text-[#C2643F]">
                <Globe className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-3 text-xs uppercase tracking-wider text-[#3B2A20]/70 dark:text-[#F3EAE0]/70">
              Explore
            </h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/shop" className="hover:text-[#C2643F]">All Handicrafts</Link></li>
              <li><Link to="/artisans" className="hover:text-[#C2643F]">Artisans Directory &amp; Map</Link></li>
              <li><Link to="/stories" className="hover:text-[#C2643F]">Craft Stories</Link></li>
              <li><Link to="/events" className="hover:text-[#C2643F]">Fairs &amp; Workshops</Link></li>
              <li><Link to="/custom-order" className="hover:text-[#C2643F]">Commission Custom Work</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-3 text-xs uppercase tracking-wider text-[#3B2A20]/70 dark:text-[#F3EAE0]/70">
              Buyer Care
            </h3>
            <ul className="space-y-2 text-sm">
              {isAuthenticated && (
                <>
                  <li><Link to="/orders" className="hover:text-[#C2643F]">Orders &amp; GST Invoices</Link></li>
                  <li><Link to="/returns" className="hover:text-[#C2643F]">Returns &amp; Exchanges</Link></li>
                </>
              )}
              <li><Link to="/faq" className="hover:text-[#C2643F]">FAQ &amp; Care Guide</Link></li>
              <li><Link to="/about" className="hover:text-[#C2643F]">About Our Mission</Link></li>
              <li><Link to="/contact" className="hover:text-[#C2643F]">Contact Us</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-3 text-xs uppercase tracking-wider text-[#3B2A20]/70 dark:text-[#F3EAE0]/70">
              Guild Portals &amp; Policies
            </h3>
            <ul className="space-y-2 text-sm">
              {isApprovedArtisan && (
                <li>
                  <Link to="/artisan-dashboard" className="hover:text-[#C2643F] font-medium">
                    Artisan Studio Dashboard
                  </Link>
                </li>
              )}
              {isPendingArtisan && (
                <li>
                  <Link to="/artisan-dashboard" className="hover:text-[#C2643F] font-medium">
                    Studio Dashboard (Pending)
                  </Link>
                </li>
              )}
              {isAdmin && (
                <li>
                  <Link to="/admin" className="hover:text-[#C2643F] font-medium">
                    Admin Guild Panel
                  </Link>
                </li>
              )}
              {!isApprovedArtisan && !isPendingArtisan && !isAdmin && (
                <li>
                  <Link
                    to={isAuthenticated ? '/account?tab=seller' : '/signup'}
                    className="hover:text-[#C2643F] font-medium"
                  >
                    Become an Artisan
                  </Link>
                </li>
              )}
              <li><Link to="/privacy" className="hover:text-[#C2643F]">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-[#C2643F]">Terms of Service</Link></li>
              <li><Link to="/return-policy" className="hover:text-[#C2643F]">Return &amp; Refund Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#3B2A20]/70 dark:text-[#F3EAE0]/70">
          <p>© {new Date().getFullYear()} Kaladarshan. All rights reserved.</p>
          <p>Handcrafted provenance · Ethical fair-trade payouts</p>
        </div>
      </div>
    </footer>
  );
}
