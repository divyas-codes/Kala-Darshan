import { useState } from 'react';
import { BookOpen, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CraftImage } from '../components/CraftImage';
import { STORIES } from '../data/reviewsAndQA';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Story } from '../types';

/**
 * Editorial Craft Stories journal with category filter and article reader modal.
 */
export function StoriesPage() {
  useDocumentTitle('Craft Stories & Material Journals', 'Read deep-dive stories on Indian blue pottery, pit looms, Kantha embroidery, and Bidriware.');

  const [category, setCategory] = useState<string>('All');
  const [activeStory, setActiveStory] = useState<Story | null>(null);

  const filtered =
    category === 'All'
      ? STORIES
      : STORIES.filter((s) => s.category === category);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="pb-6 border-b border-[#3B2A20]/10 dark:border-[#F6EFE3]/10">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold">
          Craft Stories &amp; Field Journals
        </h1>
        <p className="text-sm text-[#3B2A20]/75 dark:text-[#F3EAE0]/75 mt-1">
          Documenting India’s regional materials, natural dye chemistry, and maker voices
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {['All', 'Materials', 'Heritage', 'Artisan Voices', 'Sustainability'].map(
            (cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold craft-transition ${
                  category === cat
                    ? 'bg-[#C2643F] text-[#FBF7F0]'
                    : 'bg-[#FBF7F0] dark:bg-[#241C17] border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10'
                }`}
              >
                {cat}
              </button>
            )
          )}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
        {filtered.map((story) => (
          <article
            key={story.id}
            className="rounded-2xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] overflow-hidden flex flex-col"
          >
            <div className="aspect-[16/10] overflow-hidden">
              <CraftImage
                src={story.image}
                alt={story.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col">
              <p className="text-xs text-[#3B2A20]/65 dark:text-[#F3EAE0]/65">
                {story.category} · {story.date} · {story.readTime}
              </p>
              <h2 className="mt-2 font-serif text-2xl font-bold leading-snug">
                {story.title}
              </h2>
              <p className="mt-2 text-sm text-[#3B2A20]/80 dark:text-[#F3EAE0]/80 leading-relaxed">
                {story.excerpt}
              </p>
              <div className="mt-auto pt-4 flex items-center justify-between">
                <span className="text-xs font-medium">By {story.author}</span>
                <button
                  type="button"
                  onClick={() => setActiveStory(story)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C2643F] hover:underline"
                >
                  <BookOpen className="w-4 h-4" />
                  Read Article
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {activeStory && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeStory.title}
          className="fixed inset-0 z-50 bg-[#1A1411]/75 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveStory(null);
          }}
        >
          <article className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#FBF7F0] dark:bg-[#241C17] p-6 sm:p-8 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#C2643F] font-semibold">
                  {activeStory.category} · {activeStory.readTime}
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold mt-1">
                  {activeStory.title}
                </h2>
                <p className="text-xs text-[#3B2A20]/65 dark:text-[#F3EAE0]/65 mt-1">
                  By {activeStory.author} · {activeStory.date}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveStory(null)}
                aria-label="Close story"
                className="p-2 rounded-lg hover:bg-[#3B2A20]/8"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-[16/9] rounded-xl overflow-hidden">
              <CraftImage src={activeStory.image} alt={activeStory.title} />
            </div>
            <div className="space-y-4 text-sm sm:text-base leading-relaxed">
              {activeStory.content.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
            <div className="pt-4 border-t border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 flex justify-between items-center">
              <Link
                to={`/artisan/${activeStory.relatedArtisanId}`}
                className="text-sm font-semibold text-[#C2643F] hover:underline"
              >
                Visit Featured Artisan Studio →
              </Link>
              <button
                type="button"
                onClick={() => setActiveStory(null)}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#3B2A20] text-[#F6EFE3] dark:bg-[#C2643F]"
              >
                Close
              </button>
            </div>
          </article>
        </div>
      )}
    </div>
  );
}
