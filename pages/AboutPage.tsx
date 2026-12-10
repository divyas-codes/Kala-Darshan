import { ArrowRight, Award, HeartHandshake, Leaf } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CraftImage } from '../components/CraftImage';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

/**
 * About Kaladarshan page detailing fair-trade maker splits, provenance verification, and ecological craft standards.
 */
export function AboutPage() {
  useDocumentTitle('About Our Mission', 'Learn how Kaladarshan connects collectors directly with verified Indian artisans.');

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 space-y-4">
          <p className="text-xs uppercase tracking-wider text-[#C2643F] font-semibold">
            Our Craft Manifesto
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold leading-tight">
            Putting the Maker’s Name Back on Every Indian Craft
          </h1>
          <p className="text-base text-[#3B2A20]/80 dark:text-[#F3EAE0]/80 leading-relaxed">
            For decades, export middlemen erased the names of rural potters, pit-loom weavers, and bronze casters. Kaladarshan reverses that model: every listing publishes studio hours, natural material sourcing, and an immutable Craft Passport.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#C2643F] text-[#FBF7F0]"
            >
              Explore the Collection
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/artisans"
              className="px-5 py-2.5 rounded-lg text-sm font-semibold border border-[#3B2A20]/20 dark:border-[#F6EFE3]/20"
            >
              Meet Our Studios
            </Link>
          </div>
        </div>
        <div className="lg:col-span-6 aspect-[16/10] rounded-2xl overflow-hidden border border-[#3B2A20]/10">
          <CraftImage
            src="/src/assets/images/hero_indian_artisan_1795454461087.jpg"
            alt="Master Indian potter and weaver working in sunlit courtyard"
          />
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            icon: HeartHandshake,
            title: '85–90% Direct Maker Share',
            body: 'We cap platform commission at 10% by default, ensuring craft families earn fair living wages per studio hour.',
          },
          {
            icon: Award,
            title: 'Craft Passport Provenance',
            body: 'Every piece documents its maker, current custodian, firing/loom date, and 4-step ownership history.',
          },
          {
            icon: Leaf,
            title: 'Eco Footprint Grading (A–E)',
            body: 'Transparent environmental scoring rewards natural indigo, plant tannins, salvaged rosewood, and lead-free glazes.',
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-6 space-y-2"
            >
              <Icon className="w-6 h-6 text-[#C2643F]" aria-hidden="true" />
              <h2 className="font-serif text-xl font-bold">{item.title}</h2>
              <p className="text-sm text-[#3B2A20]/80 dark:text-[#F3EAE0]/80 leading-relaxed">
                {item.body}
              </p>
            </div>
          );
        })}
      </section>
    </div>
  );
}
