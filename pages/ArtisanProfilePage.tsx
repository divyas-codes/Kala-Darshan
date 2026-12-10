import { useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  MessageSquare,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { CraftImage } from '../components/CraftImage';
import { ProductCard } from '../components/ProductCard';
import { useAppContext } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

/**
 * Artisan Profile showcasing studio cover, portrait, verified status, story,
 * work-in-progress gallery, product catalog, Follow toggle, and direct Message dialog.
 */
export function ArtisanProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { state, dispatch, showToast } = useAppContext();

  const artisan = state.artisans.find((a) => a.id === id);
  useDocumentTitle(
    artisan ? `${artisan.name} — ${artisan.craftFamily}` : 'Artisan Studio',
    artisan?.story
  );

  const [msgOpen, setMsgOpen] = useState(false);
  const [msgSubject, setMsgSubject] = useState('');
  const [msgBody, setMsgBody] = useState('');
  const [msgErr, setMsgErr] = useState('');

  if (!artisan) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="font-serif text-3xl font-bold">Artisan studio not found</h1>
        <Link
          to="/artisans"
          className="mt-5 inline-block px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#C2643F] text-[#FBF7F0]"
        >
          View All Artisans
        </Link>
      </div>
    );
  }

  const isFollowing = state.user.followedArtisanIds.includes(artisan.id);
  const artisanProducts = state.products.filter(
    (p) => p.artisanId === artisan.id && p.moderationStatus === 'approved'
  );

  const handleToggleFollow = () => {
    dispatch({ type: 'TOGGLE_FOLLOW_ARTISAN', payload: artisan.id });
    showToast({
      title: isFollowing ? `Unfollowed ${artisan.name}` : `Following ${artisan.name}`,
      description: isFollowing
        ? 'Removed from your followed studios.'
        : 'You will hear when new studio batches launch.',
      variant: 'success',
    });
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (msgSubject.trim().length < 3 || msgBody.trim().length < 8) {
      setMsgErr('Please enter a subject and message for the studio.');
      return;
    }
    setMsgErr('');
    dispatch({
      type: 'SEND_BUYER_MESSAGE',
      payload: {
        id: `msg-${Date.now()}`,
        artisanId: artisan.id,
        buyerName: state.user.name,
        buyerEmail: state.user.email,
        subject: msgSubject.trim(),
        message: msgBody.trim(),
        createdAt: 'Just now',
        read: false,
      },
    });
    setMsgSubject('');
    setMsgBody('');
    setMsgOpen(false);
    showToast({
      title: `Message sent to ${artisan.name}`,
      description: 'Visible in the Artisan Studio inbox.',
      variant: 'success',
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      {/* Cover & Identity Card */}
      <section className="rounded-2xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] overflow-hidden">
        <div className="h-52 sm:h-64 overflow-hidden">
          <CraftImage
            src={artisan.coverPhoto}
            alt={`${artisan.name}'s craft studio`}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="p-6 sm:p-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-end gap-5">
            <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-[#FBF7F0] dark:border-[#241C17] -mt-16 shrink-0 bg-[#EFE6D7] shadow-md">
              <CraftImage
                src={artisan.photo}
                alt={artisan.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-serif text-2xl sm:text-3xl font-bold">
                  {artisan.name}
                </h1>
                {artisan.verified && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#6A8259] dark:text-[#9CB08B]">
                    <CheckCircle2 className="w-4 h-4" />
                    Verified Studio
                  </span>
                )}
              </div>
              <p className="text-sm text-[#C2643F] font-medium mt-0.5">
                {artisan.specialty}
              </p>
              <p className="text-xs text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 mt-1 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {artisan.city}, {artisan.state}
                </span>
                <span>·</span>
                <span>{artisan.yearsOfExperience} years experience</span>
                <span>·</span>
                <span className="tabular-nums">{artisan.followers} followers</span>
                <span>·</span>
                <span>{artisan.partnerShopName}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleToggleFollow}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-semibold craft-transition ${
                isFollowing
                  ? 'bg-[#8A9A7B] text-[#1A1411]'
                  : 'border border-[#3B2A20]/20 dark:border-[#F6EFE3]/20 hover:border-[#C2643F]'
              }`}
            >
              {isFollowing ? <UserCheck className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
              {isFollowing ? 'Following' : 'Follow Studio'}
            </button>
            <button
              type="button"
              onClick={() => setMsgOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-semibold bg-[#C2643F] text-[#FBF7F0] hover:bg-[#AA5332]"
            >
              <MessageSquare className="w-4 h-4" />
              Message Maker
            </button>
          </div>
        </div>
      </section>

      {/* Story & Work-in-Progress Gallery */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-6 space-y-3">
          <h2 className="font-serif text-xl font-bold">Craft Lineage &amp; Story</h2>
          <p className="text-sm leading-relaxed text-[#3B2A20]/85 dark:text-[#F3EAE0]/85">
            {artisan.story}
          </p>
          <p className="text-xs text-[#3B2A20]/65 dark:text-[#F3EAE0]/65 pt-2 border-t border-[#3B2A20]/10 dark:border-[#F6EFE3]/10">
            Partner Pickup Address: {artisan.partnerShopName}, {artisan.city}
          </p>
        </div>

        <div className="lg:col-span-7 space-y-3">
          <h2 className="font-serif text-xl font-bold">Work-in-Progress Gallery</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {artisan.workInProgressImages.map((img, idx) => (
              <div
                key={idx}
                className="aspect-[4/3] rounded-xl overflow-hidden border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10"
              >
                <CraftImage
                  src={img}
                  alt={`${artisan.name} workshop process ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Artisan Products */}
      <section>
        <h2 className="font-serif text-2xl font-bold mb-6">
          Pieces by {artisan.name} ({artisanProducts.length})
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {artisanProducts.map((p) => (
            <ProductCard key={p.id} product={p} artisan={artisan} />
          ))}
        </div>
      </section>

      {/* Message Artisan Modal */}
      {msgOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Message ${artisan.name}`}
          className="fixed inset-0 z-50 bg-[#1A1411]/70 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-[#FBF7F0] dark:bg-[#241C17] border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-bold">
                Message {artisan.name}
              </h2>
              <button
                type="button"
                onClick={() => setMsgOpen(false)}
                aria-label="Close message dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSendMessage} className="space-y-3 text-sm">
              <input
                type="text"
                value={msgSubject}
                onChange={(e) => setMsgSubject(e.target.value)}
                placeholder="Subject (e.g., Custom dimensions inquiry)"
                className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
              />
              <textarea
                rows={4}
                value={msgBody}
                onChange={(e) => setMsgBody(e.target.value)}
                placeholder="Write directly to the studio…"
                className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
              />
              {msgErr && <p className="text-xs text-[#C2643F]">{msgErr}</p>}
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg font-semibold bg-[#C2643F] text-[#FBF7F0]"
              >
                Send Message
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
