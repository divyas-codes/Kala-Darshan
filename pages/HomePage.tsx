import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  MapPin,
  Quote,
  Store,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { CraftImage } from '../components/CraftImage';
import { LocationPicker } from '../components/LocationPicker.jsx';
import { ProductCard } from '../components/ProductCard';
import { SkeletonGrid } from '../components/SkeletonCard';
import { useAppContext } from '../context/AppContext';
import { FEATURED_ARTISAN_OF_THE_WEEK, TESTIMONIALS } from '../data/reviewsAndQA';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useSimulatedLoad } from '../hooks/useSimulatedLoad';
import { getNearestPartnerShops } from '../services/marketplaceService.js';
import { CraftCategory } from '../types';
import { formatDistanceKm } from '../utils/distance.js';
import { getPersonalizedRecommendations } from '../utils/recommendations';

const CATEGORIES: { name: CraftCategory; region: string; image: string }[] = [
  {
    name: 'Pottery',
    region: 'Jaipur & Kutch',
    image: '/src/assets/images/craft_blue_pottery_1795454465743.jpg',
  },
  {
    name: 'Weaving',
    region: 'Varanasi & Bengal',
    image: '/src/assets/images/craft_banarasi_weaving_1795454465523.jpg',
  },
  {
    name: 'Wood Carving',
    region: 'Mysuru & Saharanpur',
    image: '/src/assets/images/craft_wood_carving_1795454465636.jpg',
  },
  {
    name: 'Jewelry',
    region: 'Mumbai & Jaipur',
    image: '/src/assets/images/craft_silver_jewelry_1795454465416.jpg',
  },
  {
    name: 'Embroidery',
    region: 'Birbhum & Bhuj',
    image: '/src/assets/images/craft_kantha_embroidery_1795454465497.jpg',
  },
  {
    name: 'Metalwork',
    region: 'Swamimalai & Bidar',
    image: '/src/assets/images/craft_dhokra_metalwork_1795454465316.jpg',
  },
  {
    name: 'Paintings',
    region: 'Mithila & Nathdwara',
    image: '/src/assets/images/craft_madhubani_painting_1795454465497.jpg',
  },
  {
    name: 'Bidriware',
    region: 'Bidar & Hyderabad',
    image: '/src/assets/images/bidriware_oil_lamp_1795458351965.jpg',
  },
];

/**
 * Marketplace Home landing page featuring hero banner, artisan carousel,
 * category gallery, personalized recommendations, Artisan of the Week,
 * nearby studios locator, flash sale timer, and testimonials.
 */
export function HomePage() {
  useDocumentTitle(
    'Every Piece Has a Maker — Handmade Indian Handicrafts',
    'Discover authentic Indian pottery, handloom weaving, wood carving, jewelry, embroidery, metalwork, and paintings directly from verified master artisans.'
  );

  const { state, dispatch, showToast } = useAppContext();
  const loading = useSimulatedLoad('home', 160);
  const carouselRef = useRef<HTMLDivElement>(null);

  // Flash sale countdown timer (seconds remaining in daily showcase)
  const [secondsLeft, setSecondsLeft] = useState(5 * 3600 + 42 * 60 + 18);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterErr, setNewsletterErr] = useState('');

  useEffect(() => {
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 6 * 3600));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const hours = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const approvedArtisans = useMemo(
    () => state.artisans.filter((a) => a.approvalStatus === 'approved'),
    [state.artisans]
  );

  const approvedProductsCount = useMemo(
    () => state.products.filter((p) => p.moderationStatus === 'approved').length,
    [state.products]
  );

  const artisanMap = useMemo(
    () => new Map(approvedArtisans.map((a) => [a.id, a])),
    [approvedArtisans]
  );

  const trendingProducts = useMemo(
    () =>
      state.products
        .filter((p) => p.moderationStatus === 'approved' && p.isTrending)
        .slice(0, 4),
    [state.products]
  );

  const recommendedForYou = useMemo(
    () =>
      getPersonalizedRecommendations({
        products: state.products,
        artisans: approvedArtisans,
        orders: state.orders,
        cart: state.cart,
        wishlist: state.wishlist,
        recentlyViewed: state.recentlyViewed,
        userLocation: state.userLocation,
        limit: 8,
      }).slice(0, 4),
    [
      state.products,
      approvedArtisans,
      state.orders,
      state.cart,
      state.wishlist,
      state.recentlyViewed,
      state.userLocation,
    ]
  );

  const spotlightArtisan =
    artisanMap.get(FEATURED_ARTISAN_OF_THE_WEEK.artisanId) || approvedArtisans[0];

  const nearbyShops = useMemo(
    () =>
      getNearestPartnerShops(
        state.userLocation.lat,
        state.userLocation.lng,
        4
      ),
    [state.userLocation.lat, state.userLocation.lng]
  );

  const scrollCarousel = (dir: 'left' | 'right') => {
    if (!carouselRef.current) return;
    const offset = dir === 'left' ? -340 : 340;
    carouselRef.current.scrollBy({ left: offset, behavior: 'smooth' });
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newsletterEmail)) {
      setNewsletterErr('Please enter a valid email address.');
      return;
    }
    setNewsletterErr('');
    dispatch({ type: 'ADD_NEWSLETTER_EMAIL', payload: newsletterEmail.trim() });
    setNewsletterEmail('');
    showToast({
      title: 'Welcome to the Collector Journal',
      description: 'You will receive kiln firing updates and craft stories.',
      variant: 'success',
    });
  };

  return (
    <div className="linen-texture">
      {/* Slim Guild Announcement Bar */}
      <div className="bg-[#3B2A20] text-[#F6EFE3] dark:bg-[#241C17] text-xs py-2 px-4 text-center">
        {state.heroBanner.announcementText}
      </div>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-12 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-center">
            <p className="text-xs font-medium tracking-wider uppercase text-[#C2643F]">
              Handcrafted Across India · Direct From Maker
            </p>
            <h1 className="mt-3 font-serif text-4xl sm:text-5xl font-bold leading-[1.12] tracking-tight text-[#3B2A20] dark:text-[#F6EFE3] [text-wrap:balance]">
              {state.heroBanner.headline}
            </h1>
            <p className="mt-4 text-base text-[#3B2A20]/80 dark:text-[#F3EAE0]/80 leading-relaxed max-w-xl">
              {state.heroBanner.subheadline}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold bg-[#C2643F] text-[#FBF7F0] hover:bg-[#AA5332] craft-transition whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2643F]"
              >
                <span>{state.heroBanner.ctaLabel}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/artisans"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold border border-[#3B2A20]/20 dark:border-[#F6EFE3]/20 text-[#3B2A20] dark:text-[#F3EAE0] hover:border-[#C2643F] hover:text-[#C2643F] craft-transition whitespace-nowrap shrink-0"
              >
                Meet the Artisans
              </Link>
            </div>
            <div className="mt-8 pt-6 border-t border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 flex flex-wrap gap-6 text-xs text-[#3B2A20]/75 dark:text-[#F3EAE0]/75">
              <span>{approvedArtisans.length} Verified Studios</span>
              <span aria-hidden="true">·</span>
              <span>Craft Passport Provenance</span>
              <span aria-hidden="true">·</span>
              <span>{100 - state.commissionRate}% Direct Maker Share</span>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative h-full min-h-[280px] sm:min-h-[380px] rounded-2xl overflow-hidden border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 shadow-sm">
              <CraftImage
                src="/src/assets/images/hero_indian_artisan_1795454461087.jpg"
                alt="Master Indian potter shaping clay beside a wooden handloom in a sunlit traditional courtyard studio"
                className="w-full h-full lg:h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#1A1411]/85 via-[#1A1411]/40 to-transparent text-[#F6EFE3]">
                <p className="text-xs text-[#E8D5B7]">
                  Sanganer · Madanpura · Santiniketan · Swamimalai · Bidar
                </p>
                <p className="font-serif text-lg mt-0.5">
                  Explore {approvedProductsCount} heirloom pieces with signed maker histories
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Subtle Flash Sale Banner with Live Countdown */}
      {state.heroBanner.flashSaleActive && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-10">
          <div className="rounded-xl border border-[#C9A227]/40 bg-[#FBF7F0] dark:bg-[#241C17] px-5 py-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3">
              <Clock className="w-5 h-5 text-[#C9A227] shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
              <div>
                <p className="font-serif text-base sm:text-lg font-semibold">
                  {state.heroBanner.flashSaleTitle}
                </p>
                <p className="text-xs text-[#3B2A20]/70 dark:text-[#F3EAE0]/70">
                  Limited studio batch savings · Code CRAFT10 stacks on eligible crafts
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <div
                aria-label="Flash showcase countdown timer"
                className="font-mono text-sm font-semibold tabular-nums px-3 py-1.5 rounded-lg bg-[#EFE6D7] dark:bg-[#1A1411] text-[#3B2A20] dark:text-[#F3EAE0]"
              >
                {hours}h : {mins}m : {secs}s
              </div>
              <Link
                to="/shop?flash=1"
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#3B2A20] text-[#F6EFE3] dark:bg-[#C2643F] hover:opacity-90 whitespace-nowrap shrink-0"
              >
                View Showcase
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* 8 Craft Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold">
              Eight Living Craft Traditions
            </h2>
            <p className="text-sm text-[#3B2A20]/75 dark:text-[#F3EAE0]/75 mt-1">
              Browse by ancestral technique, material lineage, and regional school
            </p>
          </div>
          <Link
            to="/shop"
            className="text-sm font-semibold text-[#C2643F] hover:underline whitespace-nowrap shrink-0"
          >
            All {approvedProductsCount} Pieces →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              to={`/shop?category=${encodeURIComponent(cat.name)}`}
              className="group rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] overflow-hidden craft-transition hover:-translate-y-0.5 hover:border-[#C2643F]/50"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <CraftImage
                  src={cat.image}
                  alt={`${cat.name} handicrafts from ${cat.region}`}
                  category={cat.name}
                  className="w-full h-full object-cover craft-transition group-hover:scale-105"
                />
              </div>
              <div className="p-3">
                <p className="font-serif text-sm font-semibold text-[#3B2A20] dark:text-[#F3EAE0]">
                  {cat.name}
                </p>
                <p className="text-[11px] text-[#3B2A20]/65 dark:text-[#F3EAE0]/65 mt-0.5">
                  {cat.region}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Artisans Carousel */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold">
              Master Makers Across India
            </h2>
            <p className="text-sm text-[#3B2A20]/75 dark:text-[#F3EAE0]/75 mt-1">
              Meet the verified craftspeople behind every piece
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => scrollCarousel('left')}
              aria-label="Scroll artisans left"
              className="w-9 h-9 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 flex items-center justify-center hover:border-[#C2643F]"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel('right')}
              aria-label="Scroll artisans right"
              className="w-9 h-9 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 flex items-center justify-center hover:border-[#C2643F]"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          ref={carouselRef}
          className="flex gap-5 overflow-x-auto pb-2 snap-x snap-mandatory scroll-smooth"
        >
          {approvedArtisans.map((artisan) => (
            <Link
              key={artisan.id}
              to={`/artisan/${artisan.id}`}
              className="snap-start shrink-0 w-72 rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-4 craft-transition hover:-translate-y-0.5 hover:border-[#C2643F]/40"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-16 h-16 rounded-full overflow-hidden shrink-0 border border-[#C9A227]/40">
                  <CraftImage
                    src={artisan.photo}
                    alt={`${artisan.name}, ${artisan.craftFamily} artisan from ${artisan.city}`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-serif text-base font-semibold truncate">
                      {artisan.name}
                    </h3>
                    {artisan.verified && (
                      <CheckCircle2
                        className="w-4 h-4 text-[#6A8259] dark:text-[#9CB08B] shrink-0"
                        aria-label="Verified Artisan"
                      />
                    )}
                  </div>
                  <p className="text-xs text-[#C2643F] font-medium">
                    {artisan.craftFamily} · {artisan.city}
                  </p>
                  <p className="text-xs text-[#3B2A20]/65 dark:text-[#F3EAE0]/65 mt-0.5 tabular-nums">
                    {artisan.yearsOfExperience} yrs experience
                  </p>
                </div>
              </div>
              <p className="mt-3 text-xs text-[#3B2A20]/80 dark:text-[#F3EAE0]/80 line-clamp-2 leading-relaxed">
                {artisan.story}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Trending Crafts */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold">
              Trending Studio Releases
            </h2>
            <p className="text-sm text-[#3B2A20]/75 dark:text-[#F3EAE0]/75 mt-1">
              Most collected pieces from this week’s kiln and loom batches
            </p>
          </div>
          <Link
            to="/shop?sort=popular"
            className="text-sm font-semibold text-[#C2643F] hover:underline whitespace-nowrap shrink-0"
          >
            Explore Popular →
          </Link>
        </div>

        {loading ? (
          <SkeletonGrid count={4} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {trendingProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                artisan={artisanMap.get(product.artisanId)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Artisan of the Week Spotlight */}
      {spotlightArtisan && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <div className="rounded-2xl border border-[#3B2A20]/12 dark:border-[#F6EFE3]/12 bg-[#EFE6D7] dark:bg-[#241C17] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-5 min-h-[260px]">
              <CraftImage
                src={spotlightArtisan.photo}
                alt={`Artisan of the Week: ${spotlightArtisan.name}`}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
              <p className="text-xs font-medium uppercase tracking-wider text-[#9B7A14] dark:text-[#E1BC43]">
                Artisan of the Week · {spotlightArtisan.city}, {spotlightArtisan.state}
              </p>
              <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-bold [text-wrap:balance]">
                {FEATURED_ARTISAN_OF_THE_WEEK.headline}
              </h2>
              <p className="mt-2 text-xs font-mono text-[#3B2A20]/70 dark:text-[#F3EAE0]/70">
                {FEATURED_ARTISAN_OF_THE_WEEK.highlightStat}
              </p>
              <blockquote className="mt-4 text-base italic text-[#3B2A20]/85 dark:text-[#F3EAE0]/85 leading-relaxed">
                {FEATURED_ARTISAN_OF_THE_WEEK.quote}
              </blockquote>
              <p className="mt-3 text-sm font-semibold">
                — {spotlightArtisan.name}, {spotlightArtisan.yearsOfExperience} Years on the Pit Loom
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to={`/artisan/${spotlightArtisan.id}`}
                  className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#C2643F] text-[#FBF7F0] hover:bg-[#AA5332] craft-transition"
                >
                  Visit {spotlightArtisan.name.split(' ')[0]}’s Studio
                </Link>
                <Link
                  to="/stories"
                  className="px-5 py-2.5 rounded-lg text-sm font-semibold border border-[#3B2A20]/20 dark:border-[#F6EFE3]/20 hover:border-[#C2643F]"
                >
                  Read Craft Journal
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Recommended For You (Engine from /utils/recommendations.ts) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold">
              Curated For Your Collection
            </h2>
            <p className="text-sm text-[#3B2A20]/75 dark:text-[#F3EAE0]/75 mt-1">
              Balanced across established ateliers and emerging studios near you
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {recommendedForYou.map(({ product, reason }) => (
            <ProductCard
              key={product.id}
              product={product}
              artisan={artisanMap.get(product.artisanId)}
              explanation={reason}
            />
          ))}
        </div>
      </section>

      {/* Shops Near You */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="mb-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold">
                Shops near you
              </h2>
              <p className="text-sm text-[#3B2A20]/75 dark:text-[#F3EAE0]/75 mt-1">
                {state.userLocation.lat !== null && state.userLocation.lng !== null
                  ? state.userLocation.source === 'manual'
                    ? `Showing the 4 closest partner craft shops to Approximate: ${state.userLocation.city}`
                    : `Showing the 4 closest partner craft shops to ${
                        state.userLocation.locality
                          ? `${state.userLocation.locality}, `
                          : ''
                      }${state.userLocation.city || 'your location'}`
                  : 'Set your location to see shops near you'}
              </p>
            </div>
            <Link
              to="/artisans"
              className="text-sm font-semibold text-[#C2643F] hover:underline whitespace-nowrap shrink-0"
            >
              View Craft Map →
            </Link>
          </div>
          <LocationPicker />
        </div>

        {state.userLocation.lat !== null && state.userLocation.lng !== null ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {nearbyShops.map(({ shop, distanceKm, isOpen }) => {
            const isSelectedPickup = state.selectedPickupShopId === shop.id;
            return (
              <article
                key={shop.id}
                className={`rounded-xl border bg-[#FBF7F0] dark:bg-[#241C17] p-4 flex flex-col justify-between craft-transition ${
                  isSelectedPickup
                    ? 'border-[#8A9A7B] ring-1 ring-[#8A9A7B]/40'
                    : 'border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 hover:border-[#8A9A7B]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <span
                        aria-hidden="true"
                        className={`w-2 h-2 rounded-full ${
                          isOpen ? 'bg-[#6A8259]' : 'bg-[#C2643F]'
                        }`}
                      />
                      <span className={isOpen ? 'text-[#6A8259] dark:text-[#9CB08B]' : 'text-[#C2643F]'}>
                        {isOpen ? 'Open now' : 'Closed'}
                      </span>
                    </span>
                    <span className="flex items-center gap-1 text-[#6A8259] dark:text-[#9CB08B] font-medium tabular-nums">
                      <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                      {distanceKm !== null ? formatDistanceKm(distanceKm) : shop.city}
                    </span>
                  </div>

                  <h3 className="mt-2 font-serif text-base font-semibold leading-snug">
                    {shop.name}
                  </h3>
                  <p className="text-xs text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 mt-1 line-clamp-2">
                    {shop.address}
                  </p>
                  <p className="text-xs font-medium text-[#C2643F] mt-2">
                    {shop.craftsSold.join(' · ')}
                  </p>
                  <p className="text-[11px] text-[#3B2A20]/60 dark:text-[#F3EAE0]/60 mt-1">
                    Hours: {shop.openingHours}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#3B2A20]/8 dark:border-[#F6EFE3]/10 flex items-center justify-between gap-2">
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${shop.latitude},${shop.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#3B2A20]/80 dark:text-[#F3EAE0]/80 hover:text-[#C2643F] underline"
                  >
                    <span>Get Directions</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      dispatch({ type: 'SET_SELECTED_PICKUP_SHOP', payload: shop.id });
                      if (shop.artisanId) {
                        state.cart.forEach((item) => {
                          dispatch({
                            type: 'SET_CART_PICKUP',
                            payload: {
                              productId: item.productId,
                              pickupShopArtisanId: shop.artisanId!,
                            },
                          });
                        });
                      }
                      showToast({
                        title: `Pickup selected: ${shop.name}`,
                        description: `${shop.city} · ${shop.openingHours}`,
                        variant: 'success',
                      });
                    }}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold craft-transition ${
                      isSelectedPickup
                        ? 'bg-[#6A8259] text-[#FBF7F0]'
                        : 'bg-[#3B2A20] text-[#F6EFE3] dark:bg-[#C2643F] hover:opacity-90'
                    }`}
                  >
                    <Store className="w-3.5 h-3.5" aria-hidden="true" />
                    {isSelectedPickup ? 'Pickup Selected' : 'Pick up here'}
                  </button>
                </div>
              </article>
            );
          })}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-[#3B2A20]/20 dark:border-[#F6EFE3]/20 bg-[#FBF7F0]/60 dark:bg-[#241C17]/60 p-6 text-center text-sm text-[#3B2A20]/75 dark:text-[#F3EAE0]/75">
            Partner craft shops with real-time Haversine distances will appear here once you allow location, pin a spot on the map, or pick a city.
          </div>
        )}
      </section>

      {/* Testimonials & Newsletter */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <h2 className="font-serif text-2xl sm:text-3xl font-bold mb-6">
          Words From Collectors &amp; Architects
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <figure
              key={t.id}
              className="rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-6 flex flex-col justify-between"
            >
              <div>
                <Quote className="w-5 h-5 text-[#C2643F]/70 mb-3" aria-hidden="true" />
                <blockquote className="text-sm leading-relaxed text-[#3B2A20]/85 dark:text-[#F3EAE0]/85">
                  “{t.quote}”
                </blockquote>
              </div>
              <figcaption className="mt-5 pt-4 border-t border-[#3B2A20]/8 dark:border-[#F6EFE3]/10">
                <p className="text-sm font-semibold">{t.name}</p>
                <p className="text-xs text-[#3B2A20]/65 dark:text-[#F3EAE0]/65">
                  {t.role} · {t.city}
                </p>
                <p className="text-xs text-[#6A8259] dark:text-[#9CB08B] mt-1">
                  Collected: {t.craftPurchased}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>

        {/* Dedicated Newsletter Strip */}
        <div className="mt-10 rounded-2xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-lg">
            <h3 className="font-serif text-xl sm:text-2xl font-bold">
              Notes From the Kiln &amp; Loom
            </h3>
            <p className="text-sm text-[#3B2A20]/75 dark:text-[#F3EAE0]/75 mt-1">
              Receive seasonal craft editions, natural dye essays, and studio workshop invitations—once a month.
            </p>
          </div>
          <form onSubmit={handleNewsletterSubmit} className="w-full md:w-auto flex flex-col sm:flex-row gap-2.5" noValidate>
            <div>
              <label htmlFor="home-newsletter" className="sr-only">
                Email for Kaladarshan newsletter
              </label>
              <input
                id="home-newsletter"
                type="email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                className="w-full sm:w-72 px-4 py-2.5 rounded-lg text-sm border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411] focus-visible:outline-2 focus-visible:outline-[#C2643F]"
              />
              {newsletterErr && (
                <p className="text-xs text-[#C2643F] mt-1">{newsletterErr}</p>
              )}
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#C2643F] text-[#FBF7F0] hover:bg-[#AA5332] whitespace-nowrap shrink-0 self-start"
            >
              Join Dispatch
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
