import { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

/**
 * Validated Contact page for collectors, interior studios, and prospective artisans.
 */
export function ContactPage() {
  useDocumentTitle('Contact Kaladarshan', 'Reach our collector care and artisan onboarding guild.');

  const { showToast } = useAppContext();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Collector Order Support');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (name.trim().length < 2) errs.name = 'Enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      errs.email = 'Enter a valid email address.';
    if (message.trim().length < 10)
      errs.message = 'Please share a brief message (min 10 characters).';

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setErrors({});
    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
    showToast({
      title: 'Message received',
      description: 'Our guild care team will reply within 1 business day.',
      variant: 'success',
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="font-serif text-3xl sm:text-4xl font-bold mb-2">Contact Us</h1>
      <p className="text-sm text-[#3B2A20]/75 dark:text-[#F3EAE0]/75 mb-8">
        Questions about craft care, hospitality commissions, or artisan guild onboarding
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-7 rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-6 space-y-4 text-sm"
        >
          {submitted && (
            <div className="p-3.5 rounded-lg bg-[#8A9A7B]/15 text-[#6A8259] dark:text-[#9CB08B] flex items-center gap-2 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              Thank you — your note has been logged with our guild desk.
            </div>
          )}

          <div>
            <label htmlFor="contact-name" className="block text-xs font-semibold mb-1">
              Your Name *
            </label>
            <input
              id="contact-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
            />
            {errors.name && <p className="text-xs text-[#C2643F] mt-1">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="contact-email" className="block text-xs font-semibold mb-1">
              Email Address *
            </label>
            <input
              id="contact-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
            />
            {errors.email && <p className="text-xs text-[#C2643F] mt-1">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="contact-topic" className="block text-xs font-semibold mb-1">
              Topic
            </label>
            <select
              id="contact-topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
            >
              <option>Collector Order Support</option>
              <option>Artisan Guild Onboarding</option>
              <option>Architecture &amp; Bulk Commissions</option>
              <option>Press &amp; Craft Research</option>
            </select>
          </div>

          <div>
            <label htmlFor="contact-msg" className="block text-xs font-semibold mb-1">
              Message *
            </label>
            <textarea
              id="contact-msg"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
            />
            {errors.message && <p className="text-xs text-[#C2643F] mt-1">{errors.message}</p>}
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-lg font-semibold bg-[#C2643F] text-[#FBF7F0] hover:bg-[#AA5332]"
          >
            Send Message
          </button>
        </form>

        <aside className="lg:col-span-5 rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-6 space-y-4 text-sm">
          <h2 className="font-serif text-xl font-bold">Guild Office</h2>
          <p className="flex items-start gap-2.5 text-xs leading-relaxed">
            <MapPin className="w-4 h-4 text-[#C2643F] shrink-0 mt-0.5" />
            <span>
              Kaladarshan Guild House, 14 Lavelle Road, Shanthala Nagar, Bengaluru 560001, Karnataka
            </span>
          </p>
          <p className="flex items-center gap-2.5 text-xs">
            <Mail className="w-4 h-4 text-[#C2643F] shrink-0" />
            <span>care@kaladarshan.in</span>
          </p>
          <p className="flex items-center gap-2.5 text-xs">
            <Phone className="w-4 h-4 text-[#C2643F] shrink-0" />
            <span>+91 80 4123 7890 (Mon–Sat, 10 AM – 6 PM IST)</span>
          </p>
        </aside>
      </div>
    </div>
  );
}
