import { useEffect, useMemo, useState } from 'react';
import { Filter, Search, SlidersHorizontal, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { LocationPicker } from '../components/LocationPicker.jsx';
import { ProductCard } from '../components/ProductCard';
import { SkeletonGrid } from '../components/SkeletonCard';
import { useAppContext } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useSimulatedLoad } from '../hooks/useSimulatedLoad';
import { CraftCategory } from '../types';
import { calculateHaversineKm, formatDistanceKm } from '../utils/distance.js';
import { formatINR } from '../utils/formatters';

const ALL_CATEGORIES: CraftCategory[] = [
  'Pottery',
  'Weaving',
  'Wood Carving',
  'Jewelry',
  'Embroidery',
  'Metalwork',
  'Paintings',
  'Bidriware',
];

const RADIUS_STOPS = [5, 10, 25, 50, 100];

/**
 * Full marketplace catalog with multi-facet filtering, Near Me radius slider,
 * live search suggestions, 6 sort orders, and Load More pagination.
 */
export function ShopPage() {
  useDocumentTitle(
    'Shop Handmade Indian Crafts',
    'Filter 60+ authentic Indian handicrafts by craft family, region, material, rating, and distance from your location.'
  );

  const { state } = useAppContext();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState<string>(
    searchParams.get('category') || 'All'
  );
  const [selectedState, setSelectedState] = useState<string>('All');
  const [selectedMaterial, setSelectedMaterial] = useState<string>('All');
  const [maxPrice, setMaxPrice] = useState<number>(12000);
  const [minRating, setMinRating] = useState<number>(0);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [flashOnly, setFlashOnly] = useState<boolean>(
    searchParams.get('flash') === '1'
  );
  const [nearMeEnabled, setNearMeEnabled] = useState<boolean>(false);
  const [radiusIndex, setRadiusIndex] = useState<number>(3); // default 50 km
  const [sortBy, setSortBy] = useState<string>(
    searchParams.get('sort') || 'newest'
  );
  const [visibleCount, setVisibleCount] = useState<number>(12);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const loading = useSimulatedLoad(
    `${selectedCategory}-${sortBy}-${selectedState}`,
    160
  );

  // Sync URL query params if user clicked category or sort link from Home
  useEffect(() => {
    const cat = searchParams.get('category');
    const q = searchParams.get('q');
    const flash = searchParams.get('flash');
    const sort = searchParams.get('sort');
    if (cat) setSelectedCategory(cat);
    if (q !== null) setQuery(q);
    if (flash === '1') setFlashOnly(true);
    if (sort) setSortBy(sort);
  }, [searchParams]);

  // Reset pagination to first page (12 items) whenever filters or search change
  useEffect(() => {
    setVisibleCount(12);
  }, [
    query,
    selectedCategory,
    selectedState,
    selectedMaterial,
    maxPrice,
    minRating,
    inStockOnly,
    flashOnly,
    nearMeEnabled,
    radiusIndex,
    sortBy,
  ]);

  const artisanMap = useMemo(
    () => new Map(state.artisans.map((a) => [a.id, a])),
    [state.artisans]
  );

  const availableStates = useMemo(() => {
    const set = new Set<string>();
    state.artisans.forEach((a) => {
      if (a.approvalStatus === 'approved') set.add(a.state);
    });
    return ['All', ...Array.from(set).sort()];
  }, [state.artisans]);

  const availableMaterials = useMemo(() => {
    const common = [
      'All',
      'Silk',
      'Cotton',
      'Clay',
      'Quartz',
      'Rosewood',
      'Teak',
      'Silver',
      'Brass',
      'Paper',
    ];
    return common;
  }, []);

  const radiusKm = RADIUS_STOPS[radiusIndex];

  const liveSuggestions = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (trimmed.length < 2) return [];
    return state.products
      .filter(
        (p) =>
          p.moderationStatus === 'approved' &&
          (p.name.toLowerCase().includes(trimmed) ||
            p.category.toLowerCase().includes(trimmed))
      )
      .slice(0, 5);
  }, [query, state.products]);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const hasLocation =
      state.userLocation.lat !== null && state.userLocation.lng !== null;

    const list = state.products
      .filter((product) => {
        if (product.moderationStatus !== 'approved') return false;
        const artisan = artisanMap.get(product.artisanId);
        if (artisan && artisan.approvalStatus !== 'approved') return false;

        if (selectedCategory !== 'All' && product.category !== selectedCategory) {
          return false;
        }
        if (selectedState !== 'All' && artisan?.state !== selectedState) {
          return false;
        }
        if (
          selectedMaterial !== 'All' &&
          !product.materials.some((m) =>
            m.toLowerCase().includes(selectedMaterial.toLowerCase())
          )
        ) {
          return false;
        }
        if (product.price > maxPrice) return false;
        if (product.rating < minRating) return false;
        if (inStockOnly && product.stock <= 0) return false;
        if (flashOnly && !product.isFlashSale) return false;

        if (q) {
          const matchesQuery =
            product.name.toLowerCase().includes(q) ||
            product.category.toLowerCase().includes(q) ||
            product.materials.some((m) => m.toLowerCase().includes(q)) ||
            (artisan?.name.toLowerCase().includes(q) ?? false) ||
            (artisan?.city.toLowerCase().includes(q) ?? false);
          if (!matchesQuery) return false;
        }

        if (nearMeEnabled && hasLocation && artisan) {
          const dist = calculateHaversineKm(
            state.userLocation.lat!,
            state.userLocation.lng!,
            artisan.latitude,
            artisan.longitude
          );
          if (dist > radiusKm) return false;
        }

        return true;
      })
      .map((product) => {
        const artisan = artisanMap.get(product.artisanId);
        const distanceKm =
          hasLocation && artisan
            ? calculateHaversineKm(
                state.userLocation.lat!,
                state.userLocation.lng!,
                artisan.latitude,
                artisan.longitude
              )
            : Infinity;
        return { product, artisan, distanceKm };
      });

    list.sort((a, b) => {
      switch (sortBy) {
        case 'popular':
          return b.product.salesCount - a.product.salesCount;
        case 'price-asc':
          return a.product.price - b.product.price;
        case 'price-desc':
          return b.product.price - a.product.price;
        case 'rating':
          return b.product.rating - a.product.rating;
        case 'nearest':
          return a.distanceKm - b.distanceKm;
        case 'newest':
        default:
          return (
            new Date(b.product.createdAt).getTime() -
            new Date(a.product.createdAt).getTime()
          );
      }
    });

    return list;
  }, [
    state.products,
    state.userLocation,
    artisanMap,
    selectedCategory,
    selectedState,
    selectedMaterial,
    maxPrice,
    minRating,
    inStockOnly,
    flashOnly,
    query,
    nearMeEnabled,
    radiusKm,
    sortBy,
  ]);

  const resetFilters = () => {
    setQuery('');
    setSelectedCategory('All');
    setSelectedState('All');
    setSelectedMaterial('All');
    setMaxPrice(12000);
    setMinRating(0);
    setInStockOnly(false);
    setFlashOnly(false);
    setNearMeEnabled(false);
    setVisibleCount(12);
    setSearchParams({});
  };

  const visibleSlice = filteredProducts.slice(0, visibleCount);
  const hasLocation =
    state.userLocation.lat !== null && state.userLocation.lng !== null;

  const nearestThreeFallback = useMemo(() => {
    if (!hasLocation || filteredProducts.length > 0) return [];
    const lat = state.userLocation.lat!;
    const lng = state.userLocation.lng!;

    const allWithDistance = state.products
      .filter((product) => {
        if (product.moderationStatus !== 'approved') return false;
        const artisan = artisanMap.get(product.artisanId);
        return !artisan || artisan.approvalStatus === 'approved';
      })
      .map((product) => {
        const artisan = artisanMap.get(product.artisanId);
        const distanceKm = artisan
          ? calculateHaversineKm(lat, lng, artisan.latitude, artisan.longitude)
          : Infinity;
        return { product, artisan, distanceKm };
      })
      .filter((item) => Number.isFinite(item.distanceKm))
      .sort((a, b) => a.distanceKm - b.distanceKm);

    return allWithDistance.slice(0, 3);
  }, [hasLocation, filteredProducts.length, state.products, state.userLocation.lat, state.userLocation.lng, artisanMap]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header & Location Card */}
      <div className="space-y-4 pb-6 border-b border-[#3B2A20]/10 dark:border-[#F6EFE3]/10">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold">
            Handcrafted Marketplace
          </h1>
          <p className="text-sm text-[#3B2A20]/75 dark:text-[#F3EAE0]/75 mt-1 tabular-nums">
            Showing {visibleSlice.length} of {filteredProducts.length} products · Every item includes maker story &amp; Craft Passport
          </p>
        </div>
        <LocationPicker />
      </div>

      {/* Search + Sort Bar */}
      <div className="mt-6 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-xl">
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#3B2A20]/50 dark:text-[#F3EAE0]/50"
            aria-hidden="true"
          />
          <label htmlFor="shop-search-input" className="sr-only">
            Search crafts, artisans, cities, or materials
          </label>
          <input
            id="shop-search-input"
            type="search"
            value={query}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => window.setTimeout(() => setShowSuggestions(false), 180)}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowSuggestions(true);
            }}
            placeholder="Search by craft, artisan name, city, or material…"
            className="w-full pl-10 pr-4 py-2.5 rounded-lg text-sm border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#FBF7F0] dark:bg-[#241C17] focus-visible:outline-2 focus-visible:outline-[#C2643F]"
          />
          {showSuggestions && liveSuggestions.length > 0 && (
            <ul className="absolute left-0 right-0 top-full mt-1 z-20 rounded-xl border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#FBF7F0] dark:bg-[#241C17] shadow-lg divide-y divide-[#3B2A20]/8 dark:divide-[#F6EFE3]/10">
              {liveSuggestions.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onMouseDown={() => {
                      setQuery(s.name);
                      setShowSuggestions(false);
                    }}
                    className="w-full text-left px-4 py-2.5 text-sm hover:bg-[#3B2A20]/5 dark:hover:bg-[#F6EFE3]/5 flex items-center justify-between"
                  >
                    <span className="truncate font-medium">{s.name}</span>
                    <span className="text-xs text-[#C2643F] ml-2 shrink-0">
                      {s.category}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#FBF7F0] dark:bg-[#241C17]"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
          </button>

          <div className="flex items-center gap-2">
            <label htmlFor="shop-sort-select" className="text-xs text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 whitespace-nowrap">
              Sort by
            </label>
            <select
              id="shop-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2.5 rounded-lg text-sm border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#FBF7F0] dark:bg-[#241C17] focus-visible:outline-2 focus-visible:outline-[#C2643F]"
            >
              <option value="newest">Newest Arrivals</option>
              <option value="popular">Popularity</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
              <option value="nearest">Nearest First</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Content Split: Sidebar Filters + Grid */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside
          aria-label="Product filters"
          className={`lg:col-span-3 space-y-6 ${
            mobileFiltersOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-5 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-lg font-semibold flex items-center gap-2">
                <Filter className="w-4 h-4 text-[#C2643F]" aria-hidden="true" />
                Refine Crafts
              </h2>
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs text-[#C2643F] hover:underline font-medium"
              >
                Reset all
              </button>
            </div>

            {/* Category */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 mb-2">
                Category
              </p>
              <div className="flex flex-wrap gap-1.5">
                {['All', ...ALL_CATEGORIES].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat);
                      setVisibleCount(12);
                    }}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium craft-transition ${
                      selectedCategory === cat
                        ? 'bg-[#C2643F] text-[#FBF7F0]'
                        : 'bg-[#F6EFE3] dark:bg-[#1A1411] text-[#3B2A20] dark:text-[#F3EAE0] hover:bg-[#3B2A20]/8'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label htmlFor="price-range-slider" className="font-semibold uppercase tracking-wider text-[#3B2A20]/70 dark:text-[#F3EAE0]/70">
                  Max Price
                </label>
                <span className="font-mono font-medium tabular-nums">
                  {formatINR(maxPrice)}
                </span>
              </div>
              <input
                id="price-range-slider"
                type="range"
                min={1000}
                max={12000}
                step={500}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-[#C2643F]"
              />
            </div>

            {/* Near Me Radius Slider */}
            <div className="pt-3 border-t border-[#3B2A20]/8 dark:border-[#F6EFE3]/10">
              <label className="flex items-center justify-between gap-2 text-xs font-semibold cursor-pointer">
                <span>Near Me Filter ({radiusKm} km)</span>
                <input
                  type="checkbox"
                  checked={nearMeEnabled}
                  onChange={(e) => setNearMeEnabled(e.target.checked)}
                  className="accent-[#8A9A7B] w-4 h-4"
                />
              </label>
              <input
                type="range"
                aria-label="Near Me distance radius in kilometres"
                min={0}
                max={RADIUS_STOPS.length - 1}
                step={1}
                value={radiusIndex}
                onChange={(e) => {
                  setRadiusIndex(Number(e.target.value));
                  setNearMeEnabled(true);
                }}
                className="w-full mt-2 accent-[#8A9A7B]"
              />
              <div className="flex justify-between text-[11px] font-mono text-[#3B2A20]/60 dark:text-[#F3EAE0]/60 mt-1">
                {RADIUS_STOPS.map((km) => (
                  <span key={km}>{km}km</span>
                ))}
              </div>
              {nearMeEnabled && !hasLocation && (
                <p className="text-[11px] text-[#C2643F] mt-1.5">
                  Select a city or click “Use my location” above to filter by distance.
                </p>
              )}
            </div>

            {/* Region / State */}
            <div>
              <label htmlFor="region-filter" className="block text-xs font-semibold uppercase tracking-wider text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 mb-1.5">
                Region / State
              </label>
              <select
                id="region-filter"
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-sm border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
              >
                {availableStates.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            {/* Material */}
            <div>
              <label htmlFor="material-filter" className="block text-xs font-semibold uppercase tracking-wider text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 mb-1.5">
                Primary Material
              </label>
              <select
                id="material-filter"
                value={selectedMaterial}
                onChange={(e) => setSelectedMaterial(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-sm border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
              >
                {availableMaterials.map((mat) => (
                  <option key={mat} value={mat}>
                    {mat}
                  </option>
                ))}
              </select>
            </div>

            {/* Minimum Rating */}
            <div>
              <label htmlFor="rating-filter" className="block text-xs font-semibold uppercase tracking-wider text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 mb-1.5">
                Minimum Rating
              </label>
              <select
                id="rating-filter"
                value={minRating}
                onChange={(e) => setMinRating(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg text-sm border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
              >
                <option value={0}>Any rating</option>
                <option value={4.5}>4.5 stars &amp; above</option>
                <option value={4.8}>4.8 stars &amp; above</option>
              </select>
            </div>

            {/* Toggles */}
            <div className="space-y-2 pt-2 border-t border-[#3B2A20]/8 dark:border-[#F6EFE3]/10 text-xs">
              <label className="flex items-center justify-between cursor-pointer">
                <span>In stock only</span>
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="accent-[#C2643F] w-4 h-4"
                />
              </label>
              <label className="flex items-center justify-between cursor-pointer">
                <span>Showcase savings only</span>
                <input
                  type="checkbox"
                  checked={flashOnly}
                  onChange={(e) => setFlashOnly(e.target.checked)}
                  className="accent-[#C2643F] w-4 h-4"
                />
              </label>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {loading ? (
            <SkeletonGrid count={6} />
          ) : filteredProducts.length === 0 ? (
            <div className="space-y-6">
              <div className="rounded-2xl border border-[#3B2A20]/12 dark:border-[#F6EFE3]/12 bg-[#FBF7F0] dark:bg-[#241C17] p-8 text-center">
                <p className="font-serif text-xl font-semibold">
                  {nearMeEnabled && hasLocation
                    ? `No studios found within ${radiusKm} km of ${
                        state.userLocation.source === 'manual'
                          ? `Approximate: ${state.userLocation.city}`
                          : state.userLocation.locality || state.userLocation.city || 'your location'
                      }`
                    : 'No matching crafts found'}
                </p>
                <p className="text-sm text-[#3B2A20]/75 dark:text-[#F3EAE0]/75 mt-2 max-w-md mx-auto">
                  {nearMeEnabled && hasLocation
                    ? 'Here are the 3 nearest handmade pieces to your location, or expand your radius slider to explore more studios.'
                    : 'Try adjusting your category, price ceiling, or search keywords.'}
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#C2643F] text-[#FBF7F0] hover:bg-[#AA5332]"
                >
                  <X className="w-4 h-4" />
                  Clear all filters
                </button>
              </div>

              {nearMeEnabled && hasLocation && nearestThreeFallback.length > 0 && (
                <div>
                  <h2 className="font-serif text-lg font-bold mb-4">
                    Nearest 3 Craft Pieces (
                    {state.userLocation.source === 'manual'
                      ? `Approximate: ${state.userLocation.city}`
                      : state.userLocation.locality
                        ? `${state.userLocation.locality}, ${state.userLocation.city}`
                        : state.userLocation.city || 'Detected Location'}
                    )
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                    {nearestThreeFallback.map(({ product, artisan, distanceKm }) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        artisan={artisan}
                        explanation={`${formatDistanceKm(distanceKm)} · ${artisan?.city || 'India'}`}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="mb-4 flex items-center justify-between text-xs text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 tabular-nums">
                <span>
                  Showing {visibleSlice.length} of {filteredProducts.length} products
                </span>
                <span>12 per page</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {visibleSlice.map(({ product, artisan }) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    artisan={artisan}
                  />
                ))}
              </div>

              {visibleCount < filteredProducts.length && (
                <div className="mt-10 text-center space-y-2">
                  <p className="text-xs text-[#3B2A20]/65 dark:text-[#F3EAE0]/65 tabular-nums">
                    Showing {visibleSlice.length} of {filteredProducts.length} products
                  </p>
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + 12)}
                    className="px-6 py-3 rounded-lg text-sm font-semibold border border-[#3B2A20]/20 dark:border-[#F6EFE3]/20 bg-[#FBF7F0] dark:bg-[#241C17] hover:border-[#C2643F] hover:text-[#C2643F] craft-transition"
                  >
                    Load more ({filteredProducts.length - visibleCount} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
