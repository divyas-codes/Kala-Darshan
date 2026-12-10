import { useState } from 'react';
import { Calendar, MapPin, MessageCircle, Users, X } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { CraftEvent } from '../types';
import { formatINR } from '../utils/formatters';

/**
 * Events & Community Hub featuring fairs/workshops calendar,
 * interactive workshop booking form, and discussion board with live comments.
 */
export function EventsPage() {
  useDocumentTitle('Events, Workshops & Community', 'Book hands-on Indian craft workshops and join collector discussions.');

  const { state, dispatch, showToast } = useAppContext();
  const [eventTypeFilter, setEventTypeFilter] = useState<string>('All');
  const [bookingEvent, setBookingEvent] = useState<CraftEvent | null>(null);
  const [attendeeName, setAttendeeName] = useState(state.user.name);
  const [attendeeEmail, setAttendeeEmail] = useState(state.user.email);
  const [seats, setSeats] = useState(1);

  // Discussion form
  const [postTitle, setPostTitle] = useState('');
  const [postTopic, setPostTopic] = useState('Craft Care');
  const [postBody, setPostBody] = useState('');
  const [postErr, setPostErr] = useState('');
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});

  const filteredEvents =
    eventTypeFilter === 'All'
      ? state.events
      : state.events.filter((e) => e.type === eventTypeFilter);

  const handleBookWorkshop = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingEvent || !attendeeName.trim() || !attendeeEmail.includes('@')) return;
    dispatch({
      type: 'BOOK_EVENT',
      payload: {
        id: `BKG-${Date.now()}`,
        eventId: bookingEvent.id,
        eventTitle: bookingEvent.title,
        attendeeName: attendeeName.trim(),
        attendeeEmail: attendeeEmail.trim(),
        seats,
        bookedAt: 'Today',
      },
    });
    showToast({
      title: `Reserved ${seats} seat${seats > 1 ? 's' : ''} for ${bookingEvent.title}`,
      description: `${bookingEvent.date} · ${bookingEvent.city}`,
      variant: 'success',
    });
    setBookingEvent(null);
    setSeats(1);
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (postTitle.trim().length < 5 || postBody.trim().length < 10) {
      setPostErr('Enter a descriptive title and discussion post.');
      return;
    }
    setPostErr('');
    dispatch({
      type: 'ADD_DISCUSSION_POST',
      payload: {
        id: `disc-${Date.now()}`,
        title: postTitle.trim(),
        author: state.user.name || 'Collector',
        city: state.user.city || 'India',
        topic: postTopic,
        date: 'Just now',
        body: postBody.trim(),
        comments: [],
      },
    });
    setPostTitle('');
    setPostBody('');
    showToast({ title: 'Discussion topic posted', variant: 'success' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-12">
      {/* Events & Workshops */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#3B2A20]/10 dark:border-[#F6EFE3]/10">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold">
              Craft Fairs, Workshops &amp; Community
            </h1>
            <p className="text-sm text-[#3B2A20]/75 dark:text-[#F3EAE0]/75 mt-1">
              Reserve studio workshops with master makers or connect with fellow collectors
            </p>
          </div>
          <div className="flex gap-2">
            {['All', 'Workshop', 'Craft Fair', 'Exhibition'].map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setEventTypeFilter(type)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  eventTypeFilter === type
                    ? 'bg-[#C2643F] text-[#FBF7F0]'
                    : 'bg-[#FBF7F0] dark:bg-[#241C17] border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredEvents.map((evt) => (
            <article
              key={evt.id}
              className="rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-6 flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-[#C2643F] font-semibold">
                  <span>{evt.type} · {evt.city}</span>
                  <span className="font-mono">{evt.seatsLeft} seats left</span>
                </div>
                <h2 className="font-serif text-xl font-bold mt-1">{evt.title}</h2>
                <p className="text-xs text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 mt-1 flex flex-wrap gap-3">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {evt.date} · {evt.time}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {evt.venue}
                  </span>
                </p>
                <p className="mt-3 text-sm text-[#3B2A20]/80 dark:text-[#F3EAE0]/80">
                  {evt.description}
                </p>
              </div>

              <div className="pt-4 border-t border-[#3B2A20]/8 dark:border-[#F6EFE3]/10 flex items-center justify-between">
                <span className="font-semibold text-sm tabular-nums">
                  {evt.fee === 0 ? 'Free Entry' : `${formatINR(evt.fee)} / seat`}
                </span>
                <button
                  type="button"
                  disabled={evt.seatsLeft <= 0}
                  onClick={() => setBookingEvent(evt)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#C2643F] text-[#FBF7F0] hover:bg-[#AA5332] disabled:opacity-50"
                >
                  {evt.seatsLeft > 0 ? 'Book Seat' : 'Sold Out'}
                </button>
              </div>
            </article>
          ))}
        </div>

        {state.eventBookings.length > 0 && (
          <div className="mt-6 rounded-xl border border-[#8A9A7B]/40 bg-[#8A9A7B]/10 p-4 text-xs space-y-1">
            <p className="font-semibold">Your Reserved Workshops:</p>
            {state.eventBookings.map((b) => (
              <p key={b.id}>
                {b.eventTitle} — {b.seats} seat(s) for {b.attendeeName}
              </p>
            ))}
          </div>
        )}
      </section>

      {/* Discussion Board */}
      <section className="pt-8 border-t border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-5">
          <h2 className="font-serif text-2xl font-bold flex items-center gap-2">
            <Users className="w-5 h-5 text-[#C2643F]" />
            Collector &amp; Artisan Discussion Board
          </h2>

          {state.discussions.map((post) => (
            <article
              key={post.id}
              className="rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-5 space-y-3"
            >
              <p className="text-xs text-[#C2643F] font-semibold">
                {post.topic} · {post.author} ({post.city}) · {post.date}
              </p>
              <h3 className="font-serif text-lg font-bold">{post.title}</h3>
              <p className="text-sm text-[#3B2A20]/85 dark:text-[#F3EAE0]/85">
                {post.body}
              </p>

              <div className="pt-3 border-t border-[#3B2A20]/8 dark:border-[#F6EFE3]/10 space-y-2">
                {post.comments.map((c) => (
                  <div key={c.id} className="text-xs p-2.5 rounded-lg bg-[#F6EFE3] dark:bg-[#1A1411]">
                    <span className="font-semibold">{c.author}</span> ·{' '}
                    <span className="text-[#3B2A20]/60 dark:text-[#F3EAE0]/60">{c.date}</span>
                    <p className="mt-1">{c.text}</p>
                  </div>
                ))}

                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={commentDrafts[post.id] || ''}
                    onChange={(e) =>
                      setCommentDrafts((prev) => ({
                        ...prev,
                        [post.id]: e.target.value,
                      }))
                    }
                    placeholder="Add a helpful comment…"
                    className="flex-1 px-3 py-1.5 rounded-lg text-xs border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const txt = commentDrafts[post.id]?.trim();
                      if (!txt) return;
                      dispatch({
                        type: 'ADD_DISCUSSION_COMMENT',
                        payload: {
                          postId: post.id,
                          comment: {
                            id: `c-${Date.now()}`,
                            author: state.user.name || 'Collector',
                            date: 'Just now',
                            text: txt,
                          },
                        },
                      });
                      setCommentDrafts((prev) => ({ ...prev, [post.id]: '' }));
                    }}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#3B2A20] text-[#F6EFE3] dark:bg-[#C2643F]"
                  >
                    Comment
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        <form
          onSubmit={handleCreatePost}
          className="lg:col-span-5 rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-6 space-y-3 text-sm"
        >
          <h3 className="font-serif text-lg font-bold flex items-center gap-2">
            <MessageCircle className="w-4 h-4 text-[#C2643F]" />
            Start a Conversation
          </h3>
          <input
            type="text"
            value={postTitle}
            onChange={(e) => setPostTitle(e.target.value)}
            placeholder="Discussion title"
            className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
          />
          <select
            value={postTopic}
            onChange={(e) => setPostTopic(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
          >
            <option value="Craft Care">Craft Care</option>
            <option value="Studio Visits">Studio Visits</option>
            <option value="Material Provenance">Material Provenance</option>
          </select>
          <textarea
            rows={4}
            value={postBody}
            onChange={(e) => setPostBody(e.target.value)}
            placeholder="Share a studio visit or ask fellow collectors…"
            className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
          />
          {postErr && <p className="text-xs text-[#C2643F]">{postErr}</p>}
          <button
            type="submit"
            className="w-full py-2.5 rounded-lg font-semibold bg-[#C2643F] text-[#FBF7F0]"
          >
            Post to Board
          </button>
        </form>
      </section>

      {/* Workshop Booking Modal */}
      {bookingEvent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Book ${bookingEvent.title}`}
          className="fixed inset-0 z-50 bg-[#1A1411]/70 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-[#FBF7F0] dark:bg-[#241C17] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-bold">Reserve Workshop Seat</h2>
              <button
                type="button"
                onClick={() => setBookingEvent(null)}
                aria-label="Close booking dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-[#C2643F] font-semibold">
              {bookingEvent.title} · {bookingEvent.date}
            </p>
            <form onSubmit={handleBookWorkshop} className="space-y-3 text-sm">
              <input
                type="text"
                required
                value={attendeeName}
                onChange={(e) => setAttendeeName(e.target.value)}
                placeholder="Your full name"
                className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
              />
              <input
                type="email"
                required
                value={attendeeEmail}
                onChange={(e) => setAttendeeEmail(e.target.value)}
                placeholder="Email address"
                className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
              />
              <div>
                <label htmlFor="booking-seats" className="block text-xs font-semibold mb-1">
                  Seats (Max {bookingEvent.seatsLeft})
                </label>
                <input
                  id="booking-seats"
                  type="number"
                  min={1}
                  max={bookingEvent.seatsLeft}
                  value={seats}
                  onChange={(e) => setSeats(Math.max(1, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg font-semibold bg-[#C2643F] text-[#FBF7F0]"
              >
                Confirm Booking ({bookingEvent.fee === 0 ? 'Free' : formatINR(bookingEvent.fee * seats)})
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
