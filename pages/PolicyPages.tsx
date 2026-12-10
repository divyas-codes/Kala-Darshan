import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

/**
 * Privacy Policy, Terms of Service, and Return & Refund Policy pages.
 */

export function PrivacyPage() {
  useDocumentTitle('Privacy Policy', 'How Kaladarshan handles location permissions and collector data.');
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-5 text-sm leading-relaxed">
      <h1 className="font-serif text-3xl font-bold">Privacy Policy</h1>
      <p className="text-xs text-[#3B2A20]/65 dark:text-[#F3EAE0]/65">
        Effective Date: November 2026
      </p>
      <p>
        Kaladarshan collects only the information needed to deliver handmade goods, generate GST tax invoices, and connect you with nearby partner studios when you opt into location detection.
      </p>
      <h2 className="font-serif text-xl font-semibold pt-2">Location &amp; Geolocation Data</h2>
      <p>
        Browser location coordinates requested through “Use my location” are held strictly in active session memory to calculate Haversine distances to Indian workshops and partner pickup shops. You may revoke or use the manual city selector at any time.
      </p>
      <h2 className="font-serif text-xl font-semibold pt-2">Direct Studio Communication</h2>
      <p>
        When you message an artisan or submit a custom commission brief, your name and inquiry are shared solely with that verified studio to fulfill your craft request.
      </p>
    </div>
  );
}

export function TermsPage() {
  useDocumentTitle('Terms of Service', 'Marketplace terms for buyers and verified Indian craft studios.');
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-5 text-sm leading-relaxed">
      <h1 className="font-serif text-3xl font-bold">Terms of Service</h1>
      <p className="text-xs text-[#3B2A20]/65 dark:text-[#F3EAE0]/65">
        Effective Date: November 2026
      </p>
      <h2 className="font-serif text-xl font-semibold pt-2">Handmade Variations</h2>
      <p>
        Because every piece on Kaladarshan is hand-thrown, handloom-woven, hand-carved, or hand-cast without industrial moulds, subtle variations in natural dye hue, wood grain, and dimensions are hallmarks of genuine craft rather than defects.
      </p>
      <h2 className="font-serif text-xl font-semibold pt-2">Pricing, GST &amp; Maker Payouts</h2>
      <p>
        All listed prices are in Indian Rupees (INR). A standard 5% handicraft GST applies at checkout. Verified artisans retain their studio share minus the published marketplace guild fee.
      </p>
    </div>
  );
}

export function ReturnPolicyPage() {
  useDocumentTitle('Return & Refund Policy', '14-day return, exchange, and transit breakage protection.');
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-5 text-sm leading-relaxed">
      <h1 className="font-serif text-3xl font-bold">Return &amp; Refund Policy</h1>
      <p>
        We stand behind every studio batch. Collectors may initiate a return or exchange within 14 days of delivery through the{' '}
        <Link to="/returns" className="text-[#C2643F] font-semibold underline">
          Returns &amp; Exchanges portal
        </Link>
        .
      </p>
      <h2 className="font-serif text-xl font-semibold pt-2">Eligible Conditions</h2>
      <ul className="list-disc pl-5 space-y-1.5">
        <li>Transit breakage or damage documented with an unboxing photo within 48 hours.</li>
        <li>Significant variance in dimension or wrong craft piece dispatched.</li>
        <li>Unused items returned in original rice-husk / corrugated protective packaging.</li>
      </ul>
      <h2 className="font-serif text-xl font-semibold pt-2">Custom Commissions</h2>
      <p>
        Bespoke custom orders made to your exact measurements are eligible for repair or remake if damaged in transit, rather than standard change-of-mind refunds.
      </p>
    </div>
  );
}
