import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, List, Map as MapIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CraftImage } from '../components/CraftImage';
import { LocationPicker } from '../components/LocationPicker.jsx';
import { useAppContext } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { getPartnerShops } from '../services/marketplaceService.js';
import { calculateHaversineKm, formatDistanceKm } from '../utils/distance.js';

declare global {
  interface Window {
    L?: {
      map: (el: HTMLElement, opts?: Record<string, unknown>) => {
        setView: (coords: [number, number], zoom: number) => void;
        fitBounds: (bounds: unknown, opts?: Record<string, unknown>) => void;
        fitWorld: () => void;
        remove: () => void;
      };
      tileLayer: (url: string, opts?: Record<string, unknown>) => {
        addTo: (map: unknown) => void;
      };
      marker: (coords: [number, number], opts?: Record<string, unknown>) => {
        addTo: (map: unknown) => {
          bindPopup: (html: string) => void;
        };
      };
      circle: (
        coords: [number, number],
        opts?: Record<string, unknown>
      ) => {
        addTo: (map: unknown) => {
          getBounds: () => unknown;
        };
      };
      circleMarker: (
        coords: [number, number],
        opts?: Record<string, unknown>
      ) => {
        addTo: (map: unknown) => {
          bindPopup: (html: string) => void;
        };
      };
    };
  }
}

/**
 * Artisans directory featuring List and Interactive Map view toggle.
 * Uses Leaflet + OpenStreetMap tiles when window.L is available, with an
 * interactive SVG India geo-plot fallback if Leaflet CDN is unavailable.
 */
export function ArtisansPage() {
  useDocumentTitle('Artisans Directory & India Craft Map', 'Explore verified master artisans and partner workshops across India.');

  const { state, showToast } = useAppContext();
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [selectedCraft, setSelectedCraft] = useState<string>('All');
  const [mapUnavailableNote, setMapUnavailableNote] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement>(null);

  const approvedArtisans = useMemo(
    () =>
      state.artisans.filter(
        (a) =>
          a.approvalStatus === 'approved' &&
          (selectedCraft === 'All' || a.craftFamily === selectedCraft)
      ),
    [state.artisans, selectedCraft]
  );

  const partnerShops = useMemo(() => {
    const allShops = getPartnerShops();
    if (selectedCraft === 'All') return allShops;
    return allShops.filter((s) => s.craftsSold.includes(selectedCraft));
  }, [selectedCraft]);

  // Initialize Leaflet map when switched to Map view; fall back to List view if Leaflet fails
  useEffect(() => {
    if (viewMode !== 'map') {
      return;
    }

    let mapInstance: { remove: () => void } | null = null;
    let pollTimer: number | null = null;
    let cancelled = false;

    const escapeHtml = (value: string) =>
      value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    const switchToListFallback = () => {
      if (cancelled) return;
      setMapUnavailableNote(true);
      setViewMode('list');
      showToast({
        title: 'Map unavailable — showing list view',
        description: 'OpenStreetMap tiles could not load right now.',
        variant: 'warning',
      });
    };

    const initMap = () => {
      if (cancelled || !window.L || !mapContainerRef.current) return false;
      try {
        const hasUserLoc =
          state.userLocation.lat !== null && state.userLocation.lng !== null;

        const map = window.L.map(mapContainerRef.current, {});
        if (hasUserLoc) {
          map.setView([state.userLocation.lat!, state.userLocation.lng!], 6);
        } else if (approvedArtisans.length > 0) {
          map.fitBounds(
            approvedArtisans.map((a) => [a.latitude, a.longitude]),
            { padding: [24, 24] }
          );
        } else {
          map.fitWorld();
        }
        window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap contributors',
        }).addTo(map);

        // User location blue dot
        if (hasUserLoc && window.L.circleMarker) {
          const userDot = window.L.circleMarker(
            [state.userLocation.lat!, state.userLocation.lng!],
            {
              radius: 8,
              color: '#1D4ED8',
              fillColor: '#3B82F6',
              fillOpacity: 0.95,
              weight: 2.5,
            }
          ).addTo(map);
          userDot.bindPopup(
            `<div style="font-family:sans-serif;">
              <strong>Your Location</strong><br/>
              <span>${escapeHtml(
                state.userLocation.source === 'manual'
                  ? `Approximate: ${state.userLocation.city}`
                  : state.userLocation.locality
                    ? `${state.userLocation.locality}, ${state.userLocation.city}`
                    : state.userLocation.city || 'Detected Position'
              )}</span>
            </div>`
          );
        }

        // Artisan studio pins
        approvedArtisans.forEach((artisan) => {
          const marker = window.L!.marker([artisan.latitude, artisan.longitude]).addTo(map);
          marker.bindPopup(
            `<div style="font-family:sans-serif;min-width:160px;">
              <strong>${escapeHtml(artisan.name)}</strong> (Artisan Studio)<br/>
              <span>${escapeHtml(artisan.craftFamily)} · ${escapeHtml(artisan.city)}</span><br/>
              <span style="color:#6A8259;font-size:12px;">${escapeHtml(artisan.partnerShopName)}</span>
            </div>`
          );
        });

        // Partner craft shop pins
        partnerShops.forEach((shop) => {
          const marker = window.L!.marker([shop.latitude, shop.longitude]).addTo(map);
          marker.bindPopup(
            `<div style="font-family:sans-serif;min-width:170px;">
              <strong>${escapeHtml(shop.name)}</strong> (Partner Shop)<br/>
              <span>${escapeHtml(shop.craftsSold.join(', '))}</span><br/>
              <span style="color:#C2643F;font-size:12px;">${escapeHtml(shop.city)} · ${escapeHtml(shop.openingHours)}</span>
            </div>`
          );
        });

        mapInstance = map;
        setMapUnavailableNote(false);
        return true;
      } catch {
        switchToListFallback();
        return true;
      }
    };

    if (!initMap()) {
      let attempts = 0;
      pollTimer = window.setInterval(() => {
        attempts += 1;
        if (initMap() || attempts >= 15) {
          if (pollTimer !== null) window.clearInterval(pollTimer);
          if (!window.L && !cancelled) {
            switchToListFallback();
          }
        }
      }, 150);
    }

    return () => {
      cancelled = true;
      if (pollTimer !== null) window.clearInterval(pollTimer);
      mapInstance?.remove();
    };
  }, [viewMode, approvedArtisans, partnerShops, state.userLocation.lat, state.userLocation.lng, state.userLocation.city, showToast]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#3B2A20]/10 dark:border-[#F6EFE3]/10">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold">
            Artisans &amp; Craft Studios
          </h1>
          <p className="text-sm text-[#3B2A20]/75 dark:text-[#F3EAE0]/75 mt-1">
            {approvedArtisans.length} verified workshops across Jaipur, Varanasi, Bengaluru, Kolkata, Chennai, Mumbai, Delhi, Hyderabad, Bidar &amp; Bhuj
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <LocationPicker compact />
          <div className="inline-flex rounded-lg p-1 bg-[#EFE6D7] dark:bg-[#241C17] border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold ${
                viewMode === 'list'
                  ? 'bg-[#FBF7F0] dark:bg-[#1A1411] shadow-xs'
                  : 'text-[#3B2A20]/70 dark:text-[#F3EAE0]/70'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              List View
            </button>
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold ${
                viewMode === 'map'
                  ? 'bg-[#FBF7F0] dark:bg-[#1A1411] shadow-xs'
                  : 'text-[#3B2A20]/70 dark:text-[#F3EAE0]/70'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              Map View
            </button>
          </div>
        </div>
      </div>

      {/* Craft Family Filter */}
      <div className="mt-5 flex flex-wrap gap-2">
        {['All', 'Pottery', 'Weaving', 'Wood Carving', 'Jewelry', 'Embroidery', 'Metalwork', 'Paintings', 'Bidriware'].map(
          (craft) => (
            <button
              key={craft}
              type="button"
              onClick={() => setSelectedCraft(craft)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold craft-transition ${
                selectedCraft === craft
                  ? 'bg-[#C2643F] text-[#FBF7F0]'
                  : 'bg-[#FBF7F0] dark:bg-[#241C17] border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10'
              }`}
            >
              {craft}
            </button>
          )
        )}
      </div>

      {mapUnavailableNote && viewMode === 'list' && (
        <div className="mt-4 rounded-xl border border-[#C9A227]/40 bg-[#FBF7F0] dark:bg-[#241C17] px-4 py-3 text-xs text-[#3B2A20]/85 dark:text-[#F3EAE0]/85">
          Interactive map tiles are currently unavailable, so we are showing the Studio &amp; Partner Shop list view instead.
        </div>
      )}

      {viewMode === 'list' ? (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {approvedArtisans.map((artisan) => {
            const distance =
              state.userLocation.lat !== null && state.userLocation.lng !== null
                ? calculateHaversineKm(
                    state.userLocation.lat,
                    state.userLocation.lng,
                    artisan.latitude,
                    artisan.longitude
                  )
                : null;

            return (
              <article
                key={artisan.id}
                className="rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] overflow-hidden flex flex-col"
              >
                <div className="h-36 overflow-hidden relative">
                  <CraftImage
                    src={artisan.coverPhoto}
                    alt={`${artisan.name}'s craft showcase`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center gap-3 -mt-10 mb-3">
                    <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-[#FBF7F0] dark:border-[#241C17] shrink-0 bg-[#EFE6D7]">
                      <CraftImage
                        src={artisan.photo}
                        alt={artisan.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="pt-6 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h2 className="font-serif text-lg font-bold truncate">
                          {artisan.name}
                        </h2>
                        {artisan.verified && (
                          <CheckCircle2
                            className="w-4 h-4 text-[#6A8259] shrink-0"
                            aria-label="Verified"
                          />
                        )}
                      </div>
                      <p className="text-xs text-[#C2643F] font-medium">
                        {artisan.craftFamily} · {artisan.city}, {artisan.state}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-[#3B2A20]/80 dark:text-[#F3EAE0]/80 leading-relaxed line-clamp-3">
                    {artisan.story}
                  </p>

                  <div className="mt-auto pt-4 flex items-center justify-between text-xs text-[#3B2A20]/70 dark:text-[#F3EAE0]/70">
                    <span>
                      {artisan.yearsOfExperience} yrs ·{' '}
                      {distance !== null ? formatDistanceKm(distance) : artisan.partnerShopName}
                    </span>
                    <Link
                      to={`/artisan/${artisan.id}`}
                      className="font-semibold text-[#C2643F] hover:underline whitespace-nowrap"
                    >
                      Visit Studio →
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8">
            <div
              ref={mapContainerRef}
              className="w-full h-[500px] rounded-2xl border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 overflow-hidden z-10"
            />
          </div>

          <aside className="lg:col-span-4 rounded-2xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-5 space-y-4 max-h-[500px] overflow-y-auto">
            <div>
              <h2 className="font-serif text-lg font-bold">
                Map Pins ({approvedArtisans.length} Studios · {partnerShops.length} Shops)
              </h2>
              {(state.userLocation.city || state.userLocation.lat !== null) && (
                <p className="text-xs text-[#2563EB] dark:text-[#60A5FA] mt-0.5 font-medium">
                  Blue dot:{' '}
                  {state.userLocation.source === 'manual'
                    ? `Approximate: ${state.userLocation.city}`
                    : state.userLocation.locality
                      ? `${state.userLocation.locality}, ${state.userLocation.city}`
                      : state.userLocation.city || 'Your location'}
                </p>
              )}
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#3B2A20]/60 dark:text-[#F3EAE0]/60 mb-1">
                Partner Craft Shops
              </p>
              <ul className="divide-y divide-[#3B2A20]/8 dark:divide-[#F6EFE3]/10 text-xs">
                {partnerShops.map((shop) => (
                  <li key={shop.id} className="py-2 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold">{shop.name}</p>
                      <p className="text-[#3B2A20]/65 dark:text-[#F3EAE0]/65">
                        {shop.city} · {shop.craftsSold.join(', ')}
                      </p>
                    </div>
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${shop.latitude},${shop.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#6A8259] dark:text-[#9CB08B] font-semibold shrink-0 hover:underline"
                    >
                      Directions
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#3B2A20]/60 dark:text-[#F3EAE0]/60 mb-1">
                Artisan Studios
              </p>
              <ul className="divide-y divide-[#3B2A20]/8 dark:divide-[#F6EFE3]/10 text-xs">
                {approvedArtisans.map((a) => (
                  <li key={a.id} className="py-2 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold">{a.name}</p>
                      <p className="text-[#3B2A20]/65 dark:text-[#F3EAE0]/65">
                        {a.partnerShopName} · {a.city}
                      </p>
                    </div>
                    <Link
                      to={`/artisan/${a.id}`}
                      className="text-[#C2643F] font-semibold shrink-0 hover:underline"
                    >
                      Profile
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
