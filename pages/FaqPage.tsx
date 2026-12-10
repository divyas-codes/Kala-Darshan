import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const FAQS = [
  {
    q: 'What is the Craft Passport and Owner History timeline?',
    a: 'Every piece on Kaladarshan ships with a Craft Passport documenting the original maker, current custodian (whether the artisan directly or a cooperative), studio hours invested, and four dated provenance milestones.',
  },
  {
    q: 'How is the Hours-to-Value breakdown calculated?',
    a: 'Studios record the actual hand-work hours for each batch. We publish both the total hours and the exact Rupee share paid directly to the artisan after our transparent platform commission.',
  },
  {
    q: 'How does Local Studio Pickup ("Pick up here") work?',
    a: 'When you enable location or select an Indian city, Cart highlights partner workshops within your region. Selecting studio pickup waives shipping fees and lets you meet the maker in person.',
  },
  {
    q: 'Are GST invoices provided for every order?',
    a: 'Yes. Every order in your Orders history includes a printable GST Tax Invoice displaying taxable value and the 5% handicraft GST split (2.5% CGST + 2.5% SGST).',
  },
  {
    q: 'What if a fragile pottery or painting piece arrives damaged?',
    a: 'All shipments are insured and packed plastic-free in double-walled honeycomb and rice-husk cushioning. If damage occurs, submit a Return request with a photo within 14 days for priority replacement or full refund.',
  },
];

/**
 * Accessible FAQ accordion page.
 */
export function FaqPage() {
  useDocumentTitle('Frequently Asked Questions', 'Answers on Craft Passports, GST invoices, shipping, and studio pickup.');

  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold">
          Frequently Asked Questions
        </h1>
        <p className="text-sm text-[#3B2A20]/75 dark:text-[#F3EAE0]/75 mt-1">
          Everything you need to know about provenance, care, shipping, and commissions
        </p>
      </div>

      <div className="divide-y divide-[#3B2A20]/10 dark:divide-[#F6EFE3]/10 rounded-2xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17]">
        {FAQS.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div key={idx} className="p-5">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                className="w-full flex items-center justify-between gap-4 text-left font-serif text-lg font-semibold focus-visible:outline-2 focus-visible:outline-[#C2643F]"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={`w-5 h-5 shrink-0 craft-transition ${
                    isOpen ? 'rotate-180 text-[#C2643F]' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <p className="mt-3 text-sm leading-relaxed text-[#3B2A20]/80 dark:text-[#F3EAE0]/80">
                  {item.a}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <p className="text-sm text-[#3B2A20]/75 dark:text-[#F3EAE0]/75">
        Still have a question?{' '}
        <Link to="/contact" className="text-[#C2643F] font-semibold underline">
          Write to our Guild Care team
        </Link>
        .
      </p>
    </div>
  );
}
