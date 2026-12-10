import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Home,
  LocateFixed,
  Map as MapIcon,
  MapPin,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { useUserLocation } from '../hooks/useUserLocation.js';
import { isValidIndianPincode } from '../services/geoService.js';
import { INDIAN_CITY_PRESETS } from '../utils/distance.js';

function getAccuracySourceLabel(accuracy, source) {
  if (source === 'map') return 'Map pin';
  if (source === 'manual') return 'Manual city';
  if (accuracy !== null && accuracy !== undefined) {
    if (accuracy < 100) return 'GPS (accuracy under 100 m)';
    if (accuracy <= 1000) return 'Network or Wi-Fi (100 to 1000 m)';
    return 'IP or coarse (over 1000 m)';
  }
  return 'Device geolocation';
}

/**
 * LocationPicker handles:
 * - Privacy consent card ("Allow" / "Not now") before requesting device location
 * - Best-reading watchPosition (up to 20s, early stop <= 15m) with live progress message
 * - Interactive Leaflet map modal showing accuracy circle (L.circle) & draggable marker
 * - Reverse geocoding (BigDataCloud -> Nominatim) with editable 8-field delivery form
 * - Exact address status badge and debug panel (6-decimal coords, accuracy, source, Copy)
 */
export function LocationPicker({ compact = false }) {
  const { state } = useAppContext();
  const {
    status,
    location,
    address,
    addressDetails,
    addressLoading,
    addressError,
    addressStatusLabel,
    source,
    detecting,
    progress,
    requestLocation,
    cancelDetection,
    setLocationOnMap,
    setManualCity,
    setManualPincode,
    updateAddressDetails,
    saveDeliveryAddress,
    error,
  } = useUserLocation();

  const [consentOpen, setConsentOpen] = useState(false);
  const [manualPickerOpen, setManualPickerOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [citySearch, setCitySearch] = useState('');
  const [pincodeInput, setPincodeInput] = useState('');
  const [pincodeError, setPincodeError] = useState('');
  const [copiedDebug, setCopiedDebug] = useState(false);

  // Editable 8-field delivery address state synced with hook state
  const [houseNumber, setHouseNumber] = useState(addressDetails.houseNumber || '');
  const [buildingName, setBuildingName] = useState(addressDetails.buildingName || '');
  const [road, setRoad] = useState(addressDetails.road || '');
  const [area, setArea] = useState(addressDetails.area || '');
  const [landmark, setLandmark] = useState(addressDetails.landmark || '');
  const [editCity, setEditCity] = useState(addressDetails.city || location.city || '');
  const [editState, setEditState] = useState(addressDetails.state || location.state || '');
  const [editPincode, setEditPincode] = useState(
    addressDetails.pincode || location.postcode || ''
  );
  const [saveFeedback, setSaveFeedback] = useState({ type: '', text: '' });

  // Leaflet readiness + map modal state
  const [leafletReady, setLeafletReady] = useState(
    () => typeof window !== 'undefined' && Boolean(window.L)
  );
  const [mapModalOpen, setMapModalOpen] = useState(false);
  const [pendingPin, setPendingPin] = useState(null);
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);

  useEffect(() => {
    setHouseNumber(addressDetails.houseNumber || '');
    setBuildingName(addressDetails.buildingName || '');
    setRoad(addressDetails.road || '');
    setArea(addressDetails.area || '');
    setLandmark(addressDetails.landmark || '');
    setEditCity(addressDetails.city || location.city || '');
    setEditState(addressDetails.state || location.state || '');
    setEditPincode(addressDetails.pincode || location.postcode || '');
  }, [
    addressDetails.houseNumber,
    addressDetails.buildingName,
    addressDetails.road,
    addressDetails.area,
    addressDetails.landmark,
    addressDetails.city,
    addressDetails.state,
    addressDetails.pincode,
    location.city,
    location.state,
    location.postcode,
  ]);

  // Detect deferred Leaflet script load; if unavailable after load, hide map button
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    if (window.L) {
      setLeafletReady(true);
      return undefined;
    }

    let attempts = 0;
    const interval = window.setInterval(() => {
      attempts += 1;
      if (window.L) {
        setLeafletReady(true);
        window.clearInterval(interval);
      } else if (attempts >= 20) {
        setLeafletReady(false);
        window.clearInterval(interval);
      }
    }, 200);

    return () => window.clearInterval(interval);
  }, []);

  // Initialize interactive Leaflet map modal with accuracy circle (no hard-coded coordinates)
  useEffect(() => {
    if (!mapModalOpen || !leafletReady || !mapContainerRef.current) return undefined;
    const L = window.L;
    if (!L) {
      setLeafletReady(false);
      setMapModalOpen(false);
      setManualPickerOpen(true);
      return undefined;
    }

    const hasDetected = location.lat !== null && location.lng !== null;
    setPendingPin(hasDetected ? { lat: location.lat, lng: location.lng } : null);

    const map = L.map(mapContainerRef.current, {
      zoomControl: true,
      keyboard: true,
      maxZoom: 20,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxNativeZoom: 19,
      maxZoom: 20,
    }).addTo(map);

    if (hasDetected) {
      map.setView([location.lat, location.lng], 16);
      if (location.accuracy !== null && location.accuracy > 0 && L.circle) {
        const circle = L.circle([location.lat, location.lng], {
          radius: location.accuracy,
          color: '#C2643F',
          fillColor: '#C2643F',
          fillOpacity: 0.14,
          weight: 1.5,
        }).addTo(map);
        const bounds =
          typeof L.latLng === 'function'
            ? L.latLng(location.lat, location.lng).toBounds(location.accuracy * 2)
            : circle.getBounds();
        map.fitBounds(bounds, { padding: [24, 24], maxZoom: 18 });
      } else {
        map.setView([location.lat, location.lng], 18);
      }
    } else {
      map.fitWorld();
    }
    mapInstanceRef.current = map;

    let marker = null;
    const syncMarkerAria = (lat, lng) => {
      const el = marker?.getElement?.();
      if (!el) return;
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
      el.setAttribute(
        'aria-label',
        `Selected delivery location pin at ${lat.toFixed(6)}, ${lng.toFixed(6)}. Use arrow keys to move pin, or drag with mouse.`
      );
    };

    const attachMarker = (lat, lng) => {
      if (marker) {
        marker.setLatLng([lat, lng]);
        syncMarkerAria(lat, lng);
      } else {
        marker = L.marker([lat, lng], {
          draggable: true,
          keyboard: true,
          title: 'Selected delivery location pin',
          alt: 'Selected delivery location pin',
        }).addTo(map);
        markerRef.current = marker;
        syncMarkerAria(lat, lng);

        const markerEl = marker.getElement?.();
        if (markerEl) {
          markerEl.addEventListener('keydown', (ev) => {
            const key = ev.key;
            if (
              key !== 'ArrowUp' &&
              key !== 'ArrowDown' &&
              key !== 'ArrowLeft' &&
              key !== 'ArrowRight'
            ) {
              return;
            }
            ev.preventDefault();
            ev.stopPropagation();
            const pos = marker.getLatLng();
            const zoom = typeof map.getZoom === 'function' ? map.getZoom() : 16;
            const step = 0.005 / Math.pow(2, Math.max(0, zoom - 12));
            let nextLat = pos.lat;
            let nextLng = pos.lng;
            if (key === 'ArrowUp') nextLat += step;
            if (key === 'ArrowDown') nextLat -= step;
            if (key === 'ArrowRight') nextLng += step;
            if (key === 'ArrowLeft') nextLng -= step;
            attachMarker(nextLat, nextLng);
            if (typeof map.panTo === 'function') {
              map.panTo([nextLat, nextLng]);
            }
          });
        }

        marker.on('dragend', () => {
          const pos = marker.getLatLng();
          syncMarkerAria(pos.lat, pos.lng);
          setPendingPin({ lat: pos.lat, lng: pos.lng });
        });
      }
      setPendingPin({ lat, lng });
    };

    if (hasDetected) {
      attachMarker(location.lat, location.lng);
    }

    map.on('click', (e) => {
      const { lat, lng } = e.latlng;
      attachMarker(lat, lng);
    });

    const containerEl = mapContainerRef.current;
    const handleMapKeyDown = (ev) => {
      if (ev.target !== containerEl) return;
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        if (typeof map.getCenter === 'function') {
          const center = map.getCenter();
          attachMarker(center.lat, center.lng);
        }
      }
    };
    containerEl.addEventListener('keydown', handleMapKeyDown);

    const resizeTimer = window.setTimeout(() => {
      map.invalidateSize();
    }, 80);

    return () => {
      window.clearTimeout(resizeTimer);
      containerEl.removeEventListener('keydown', handleMapKeyDown);
      map.remove();
      mapInstanceRef.current = null;
      markerRef.current = null;
    };
  }, [mapModalOpen, leafletReady, location.lat, location.lng, location.accuracy]);

  const hasCoords = location.lat !== null && location.lng !== null;
  const isErrorState =
    status === 'denied' || status === 'unavailable' || status === 'timeout';

  const filteredCities = useMemo(() => {
    const q = citySearch.trim().toLowerCase();
    if (!q) return INDIAN_CITY_PRESETS;
    return INDIAN_CITY_PRESETS.filter(
      (c) =>
        c.city.toLowerCase().includes(q) || c.state.toLowerCase().includes(q)
    );
  }, [citySearch]);

  const areaLabel = useMemo(
    () =>
      area ||
      address.neighbourhood ||
      address.locality ||
      road ||
      address.road ||
      '',
    [area, address.neighbourhood, address.locality, road, address.road]
  );

  const locationChipLabel = useMemo(() => {
    if (!hasCoords) return '';
    const displayCity = editCity || address.city || location.city;
    const displayPin = editPincode || address.postcode;
    if (source === 'manual') {
      return `Approximate: ${displayCity}`;
    }
    if (
      areaLabel &&
      displayCity &&
      areaLabel.toLowerCase() !== displayCity.toLowerCase()
    ) {
      return `Near you · ${areaLabel}, ${displayCity}${
        displayPin ? ` ${displayPin}` : ''
      }`;
    }
    if (displayCity) {
      return `Near you · ${displayCity}${displayPin ? ` ${displayPin}` : ''}`;
    }
    return `Near you · ${location.lat.toFixed(6)}, ${location.lng.toFixed(6)}`;
  }, [
    hasCoords,
    source,
    editCity,
    address.city,
    location.city,
    location.lat,
    location.lng,
    areaLabel,
    editPincode,
    address.postcode,
  ]);

  const sourceLabel = useMemo(
    () => getAccuracySourceLabel(location.accuracy, source),
    [location.accuracy, source]
  );

  const accuracyDisplay = useMemo(() => {
    if (location.accuracy !== null && location.accuracy !== undefined) {
      return `${location.accuracy} m`;
    }
    if (source === 'map') return 'Pinned on map';
    if (source === 'manual') return 'Manual city';
    return '0 m';
  }, [location.accuracy, source]);

  const readingsDisplay = useMemo(() => {
    if (source === 'gps') return String(location.readingsCount ?? 1);
    return '0';
  }, [source, location.readingsCount]);

  const timeSinceFirstDisplay = useMemo(() => {
    if (
      source === 'gps' &&
      location.timeSinceFirstMs !== null &&
      location.timeSinceFirstMs !== undefined
    ) {
      return `${(location.timeSinceFirstMs / 1000).toFixed(1)} s`;
    }
    return '0.0 s';
  }, [source, location.timeSinceFirstMs]);

  const formattedTimestamp = useMemo(() => {
    if (!location.timestamp) return '—';
    try {
      return `${new Date(location.timestamp).toLocaleString()} (${new Date(
        location.timestamp
      ).toISOString()})`;
    } catch {
      return String(location.timestamp);
    }
  }, [location.timestamp]);

  const handleCopyDebug = async () => {
    if (!hasCoords) return;
    const lines = [
      `Latitude: ${location.lat.toFixed(6)}`,
      `Longitude: ${location.lng.toFixed(6)}`,
      `Accuracy: ${accuracyDisplay}`,
      `Readings received: ${readingsDisplay}`,
      `Time since first reading: ${timeSinceFirstDisplay}`,
      `Source: ${sourceLabel}`,
      `Status: ${addressStatusLabel || '—'}`,
      `Timestamp: ${formattedTimestamp}`,
    ];
    if (addressError) {
      lines.push(`Lookup error: ${addressError}`);
    }
    const text = lines.join('\n');

    let copied = false;
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch {
        copied = false;
      }
    }
    if (!copied && typeof document !== 'undefined') {
      try {
        const temp = document.createElement('textarea');
        temp.value = text;
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        copied = document.execCommand('copy');
        document.body.removeChild(temp);
      } catch {
        copied = false;
      }
    }
    if (copied) {
      setCopiedDebug(true);
      window.setTimeout(() => setCopiedDebug(false), 2000);
    }
  };

  const handleOpenMap = () => {
    if (!leafletReady) {
      setManualPickerOpen(true);
      return;
    }
    setMapModalOpen(true);
  };

  const handleConfirmMapPin = async () => {
    if (!pendingPin) return;
    setMapModalOpen(false);
    setManualPickerOpen(false);
    await setLocationOnMap(pendingPin.lat, pendingPin.lng);
  };

  const handlePincodeSubmit = (e) => {
    e.preventDefault();
    const clean = pincodeInput.trim();
    if (!isValidIndianPincode(clean)) {
      setPincodeError('Enter a 6-digit PIN code starting with 1 to 9.');
      return;
    }
    const resolved = setManualPincode(clean);
    if (!resolved) {
      setPincodeError(
        'PIN code not in local craft city directory—choose a city below.'
      );
      return;
    }
    setPincodeError('');
    setPincodeInput('');
    setManualPickerOpen(false);
  };

  const handleSaveDetails = (e) => {
    e.preventDefault();
    const cleanHouse = houseNumber.trim();
    if (!cleanHouse) {
      setSaveFeedback({
        type: 'error',
        text: 'Enter your house or flat number for exact delivery.',
      });
      return;
    }
    const cleanPin = editPincode.trim();
    if (!isValidIndianPincode(cleanPin)) {
      setSaveFeedback({
        type: 'error',
        text: 'Enter a valid 6-digit PIN code starting with 1 to 9.',
      });
      return;
    }
    const payload = {
      houseNumber: cleanHouse,
      buildingName: buildingName.trim(),
      road: road.trim(),
      area: area.trim(),
      landmark: landmark.trim(),
      city: editCity.trim(),
      state: editState.trim(),
      pincode: cleanPin,
    };
    updateAddressDetails(payload);
    const res = saveDeliveryAddress(payload);
    if (!res.ok) {
      setSaveFeedback({
        type: 'error',
        text: res.error || 'Unable to save address.',
      });
      return;
    }
    setSaveFeedback({
      type: 'success',
      text: 'Saved to your account addresses for checkout.',
    });
  };

  const renderStatusBadge = () => {
    if (!addressStatusLabel) return null;
    const isExact = source === 'map';
    const badgeStyles = isExact
      ? 'border-[#6A8259]/45 bg-[#6A8259]/12 text-[#475E38] dark:text-[#A9C296]'
      : 'border-amber-600/40 bg-amber-500/10 text-[#7A4B16] dark:text-amber-300';

    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold border ${badgeStyles}`}
      >
        {addressStatusLabel}
      </span>
    );
  };

  const renderDebugPanel = () => {
    if (!hasCoords) return null;
    return (
      <div
        role="region"
        aria-label="Location debug details"
        className="rounded-lg border border-[#3B2A20]/12 dark:border-[#F6EFE3]/12 bg-[#F6EFE3] dark:bg-[#1A1411] p-3 text-xs space-y-2"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#3B2A20]/70 dark:text-[#F3EAE0]/70">
            Location Debug Details
          </span>
          <button
            type="button"
            onClick={handleCopyDebug}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#FBF7F0] dark:bg-[#241C17] hover:border-[#C2643F] craft-transition"
          >
            {copiedDebug ? (
              <>
                <Check className="w-3 h-3 text-[#6A8259]" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2 font-mono text-[11px]">
          <div className="rounded bg-[#FBF7F0] dark:bg-[#241C17] px-2.5 py-1.5 border border-[#3B2A20]/8 dark:border-[#F6EFE3]/8">
            <dt className="text-[#3B2A20]/60 dark:text-[#F3EAE0]/60 font-sans">
              Latitude
            </dt>
            <dd className="font-semibold text-[#3B2A20] dark:text-[#F3EAE0] mt-0.5">
              {location.lat.toFixed(6)}
            </dd>
          </div>
          <div className="rounded bg-[#FBF7F0] dark:bg-[#241C17] px-2.5 py-1.5 border border-[#3B2A20]/8 dark:border-[#F6EFE3]/8">
            <dt className="text-[#3B2A20]/60 dark:text-[#F3EAE0]/60 font-sans">
              Longitude
            </dt>
            <dd className="font-semibold text-[#3B2A20] dark:text-[#F3EAE0] mt-0.5">
              {location.lng.toFixed(6)}
            </dd>
          </div>
          <div className="rounded bg-[#FBF7F0] dark:bg-[#241C17] px-2.5 py-1.5 border border-[#3B2A20]/8 dark:border-[#F6EFE3]/8">
            <dt className="text-[#3B2A20]/60 dark:text-[#F3EAE0]/60 font-sans">
              Accuracy
            </dt>
            <dd className="font-semibold text-[#3B2A20] dark:text-[#F3EAE0] mt-0.5">
              {accuracyDisplay}
            </dd>
          </div>
          <div className="rounded bg-[#FBF7F0] dark:bg-[#241C17] px-2.5 py-1.5 border border-[#3B2A20]/8 dark:border-[#F6EFE3]/8">
            <dt className="text-[#3B2A20]/60 dark:text-[#F3EAE0]/60 font-sans">
              Readings received
            </dt>
            <dd className="font-semibold text-[#3B2A20] dark:text-[#F3EAE0] mt-0.5">
              {readingsDisplay}
            </dd>
          </div>
          <div className="rounded bg-[#FBF7F0] dark:bg-[#241C17] px-2.5 py-1.5 border border-[#3B2A20]/8 dark:border-[#F6EFE3]/8">
            <dt className="text-[#3B2A20]/60 dark:text-[#F3EAE0]/60 font-sans">
              Time since 1st reading
            </dt>
            <dd className="font-semibold text-[#3B2A20] dark:text-[#F3EAE0] mt-0.5">
              {timeSinceFirstDisplay}
            </dd>
          </div>
          <div className="rounded bg-[#FBF7F0] dark:bg-[#241C17] px-2.5 py-1.5 border border-[#3B2A20]/8 dark:border-[#F6EFE3]/8">
            <dt className="text-[#3B2A20]/60 dark:text-[#F3EAE0]/60 font-sans">
              Source
            </dt>
            <dd className="font-semibold font-sans text-[#3B2A20] dark:text-[#F3EAE0] mt-0.5">
              {sourceLabel}
            </dd>
          </div>
        </dl>
        <p className="font-mono text-[10px] text-[#3B2A20]/65 dark:text-[#F3EAE0]/65 break-all">
          Timestamp: {formattedTimestamp}
        </p>

        {addressError && (
          <div className="rounded bg-[#C2643F]/10 border border-[#C2643F]/30 px-2.5 py-1.5 font-mono text-[11px] text-[#C2643F]">
            Address lookup failed for {location.lat.toFixed(6)},{' '}
            {location.lng.toFixed(6)}: {addressError}
          </div>
        )}
      </div>
    );
  };

  const renderAddressCard = () => {
    if (!hasCoords || source === 'manual') return null;

    if (addressLoading) {
      return (
        <div
          className="rounded-lg bg-[#F6EFE3] dark:bg-[#1A1411] border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 p-3 space-y-2 animate-pulse"
          aria-live="polite"
          aria-label="Looking up address"
        >
          <div className="h-3.5 w-60 max-w-full rounded bg-[#3B2A20]/15 dark:bg-[#F6EFE3]/15" />
          <div className="h-3 w-44 max-w-full rounded bg-[#3B2A20]/10 dark:bg-[#F6EFE3]/10" />
        </div>
      );
    }

    if (addressError) {
      return (
        <div className="rounded-lg bg-[#F6EFE3] dark:bg-[#1A1411] border border-[#C2643F]/30 p-3 text-xs space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[#3B2A20] dark:text-[#F3EAE0]">
              {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
            </span>
            <span className="text-[#C2643F] font-medium">
              Address lookup is unavailable right now.
            </span>
          </div>
          <p className="text-[11px] text-[#3B2A20]/70 dark:text-[#F3EAE0]/70">
            You can type your road, area, city, state, and PIN code directly below.
          </p>
        </div>
      );
    }

    const streetLine = [address.house_number, address.road].filter(Boolean).join(' ');
    const areaParts = [
      streetLine,
      address.neighbourhood || address.locality,
      address.city,
      address.state,
      address.postcode,
    ].filter(Boolean);

    return (
      <div className="rounded-lg bg-[#F6EFE3] dark:bg-[#1A1411] border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 p-3 text-xs space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-semibold text-[#3B2A20] dark:text-[#F3EAE0]">
            {areaParts.join(', ') || address.formatted}
          </p>
          {renderStatusBadge()}
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-[11px] text-[#3B2A20]/70 dark:text-[#F3EAE0]/70">
          {(address.neighbourhood || address.locality) && (
            <span>Area: {address.neighbourhood || address.locality}</span>
          )}
          {address.city && <span>City: {address.city}</span>}
          {address.state && <span>State: {address.state}</span>}
          {address.postcode && <span>PIN: {address.postcode}</span>}
        </div>
      </div>
    );
  };

  const renderManualPicker = () => (
    <div className="mt-3 pt-3 border-t border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-[#3B2A20]/80 dark:text-[#F3EAE0]/80">
          Choose a city manually (center coordinates, marked as Area only)
        </p>
        {leafletReady && (
          <button
            type="button"
            onClick={handleOpenMap}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#C2643F]/40 text-[#C2643F] hover:bg-[#C2643F]/10 craft-transition"
          >
            <MapIcon className="w-3.5 h-3.5" aria-hidden="true" />
            Choose on map
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label
            htmlFor={compact ? 'city-search-compact' : 'city-search-input'}
            className="block text-[11px] font-semibold uppercase tracking-wider text-[#3B2A20]/65 dark:text-[#F3EAE0]/65 mb-1"
          >
            Search Indian City
          </label>
          <div className="relative">
            <Search
              className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#3B2A20]/50 dark:text-[#F3EAE0]/50"
              aria-hidden="true"
            />
            <input
              id={compact ? 'city-search-compact' : 'city-search-input'}
              type="search"
              value={citySearch}
              onChange={(e) => setCitySearch(e.target.value)}
              placeholder="Search Jaipur, Varanasi, Kochi, Shillong…"
              className="w-full pl-8 pr-3 py-2 rounded-lg text-xs border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411] text-[#3B2A20] dark:text-[#F3EAE0]"
            />
          </div>
        </div>

        <form onSubmit={handlePincodeSubmit}>
          <label
            htmlFor={compact ? 'pincode-compact' : 'pincode-input'}
            className="block text-[11px] font-semibold uppercase tracking-wider text-[#3B2A20]/65 dark:text-[#F3EAE0]/65 mb-1"
          >
            Or Enter 6-Digit PIN Code
          </label>
          <div className="flex gap-2">
            <input
              id={compact ? 'pincode-compact' : 'pincode-input'}
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={pincodeInput}
              onChange={(e) => {
                setPincodeInput(e.target.value.replace(/\D/g, ''));
                if (pincodeError) setPincodeError('');
              }}
              placeholder="e.g. 302001"
              className="flex-1 min-w-0 px-3 py-2 rounded-lg text-xs font-mono border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411] text-[#3B2A20] dark:text-[#F3EAE0]"
            />
            <button
              type="submit"
              className="px-3 py-2 rounded-lg text-xs font-semibold bg-[#3B2A20] text-[#F6EFE3] dark:bg-[#C2643F] whitespace-nowrap shrink-0"
            >
              Apply PIN
            </button>
          </div>
          {pincodeError && (
            <p className="text-[11px] text-[#C2643F] mt-1">{pincodeError}</p>
          )}
        </form>
      </div>

      <div
        role="listbox"
        aria-label="Indian cities"
        className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1"
      >
        {filteredCities.length === 0 ? (
          <p className="text-xs text-[#3B2A20]/65 dark:text-[#F3EAE0]/65 py-1">
            No matching Indian city found. Try Jaipur, Mumbai, Pune, or Lucknow.
          </p>
        ) : (
          filteredCities.map((preset) => {
            const active =
              location.city.toLowerCase() === preset.city.toLowerCase();
            return (
              <button
                key={preset.city}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  setManualCity(preset.city);
                  setManualPickerOpen(false);
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border craft-transition ${
                  active
                    ? 'border-[#C2643F] bg-[#C2643F] text-[#FBF7F0]'
                    : 'border-[#3B2A20]/12 dark:border-[#F6EFE3]/12 bg-[#F6EFE3] dark:bg-[#1A1411] hover:border-[#C2643F]'
                }`}
              >
                {preset.city}
              </button>
            );
          })
        )}
      </div>
    </div>
  );

  const renderAddressDetailsForm = () => {
    if (!hasCoords) return null;
    const savedCount = state.user.addresses.length;

    return (
      <form
        onSubmit={handleSaveDetails}
        className="mt-3 pt-3 border-t border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 space-y-2.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold flex items-center gap-1.5">
            <Home className="w-3.5 h-3.5 text-[#C2643F]" aria-hidden="true" />
            Delivery Address Details
          </p>
          {savedCount > 0 && (
            <span className="text-[11px] font-medium text-[#6A8259] dark:text-[#9CB08B]">
              {savedCount} saved in account
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
          <div>
            <label
              htmlFor={compact ? 'loc-house-c' : 'loc-house'}
              className="block text-[11px] font-medium text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 mb-1"
            >
              House or flat number *
            </label>
            <input
              id={compact ? 'loc-house-c' : 'loc-house'}
              type="text"
              value={houseNumber}
              onChange={(e) => {
                setHouseNumber(e.target.value);
                updateAddressDetails({ houseNumber: e.target.value });
                if (saveFeedback.text) setSaveFeedback({ type: '', text: '' });
              }}
              placeholder="e.g. Flat 302 / 14B"
              className="w-full px-3 py-1.5 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
            />
          </div>

          <div>
            <label
              htmlFor={compact ? 'loc-building-c' : 'loc-building'}
              className="block text-[11px] font-medium text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 mb-1"
            >
              Building or society name
            </label>
            <input
              id={compact ? 'loc-building-c' : 'loc-building'}
              type="text"
              value={buildingName}
              onChange={(e) => {
                setBuildingName(e.target.value);
                updateAddressDetails({ buildingName: e.target.value });
                if (saveFeedback.text) setSaveFeedback({ type: '', text: '' });
              }}
              placeholder="e.g. Banyan Residency"
              className="w-full px-3 py-1.5 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
            />
          </div>

          <div>
            <label
              htmlFor={compact ? 'loc-road-c' : 'loc-road'}
              className="block text-[11px] font-medium text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 mb-1"
            >
              Road
            </label>
            <input
              id={compact ? 'loc-road-c' : 'loc-road'}
              type="text"
              value={road}
              onChange={(e) => {
                setRoad(e.target.value);
                updateAddressDetails({ road: e.target.value });
                if (saveFeedback.text) setSaveFeedback({ type: '', text: '' });
              }}
              placeholder="e.g. Johari Bazaar Road"
              className="w-full px-3 py-1.5 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
            />
          </div>

          <div>
            <label
              htmlFor={compact ? 'loc-area-c' : 'loc-area'}
              className="block text-[11px] font-medium text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 mb-1"
            >
              Area
            </label>
            <input
              id={compact ? 'loc-area-c' : 'loc-area'}
              type="text"
              value={area}
              onChange={(e) => {
                setArea(e.target.value);
                updateAddressDetails({ area: e.target.value });
                if (saveFeedback.text) setSaveFeedback({ type: '', text: '' });
              }}
              placeholder="e.g. Bapu Nagar"
              className="w-full px-3 py-1.5 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
            />
          </div>

          <div>
            <label
              htmlFor={compact ? 'loc-landmark-c' : 'loc-landmark'}
              className="block text-[11px] font-medium text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 mb-1"
            >
              Landmark
            </label>
            <input
              id={compact ? 'loc-landmark-c' : 'loc-landmark'}
              type="text"
              value={landmark}
              onChange={(e) => {
                setLandmark(e.target.value);
                updateAddressDetails({ landmark: e.target.value });
                if (saveFeedback.text) setSaveFeedback({ type: '', text: '' });
              }}
              placeholder="e.g. Near Craft Museum Gate"
              className="w-full px-3 py-1.5 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
            />
          </div>

          <div>
            <label
              htmlFor={compact ? 'loc-city-c' : 'loc-city'}
              className="block text-[11px] font-medium text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 mb-1"
            >
              City *
            </label>
            <input
              id={compact ? 'loc-city-c' : 'loc-city'}
              type="text"
              value={editCity}
              onChange={(e) => {
                setEditCity(e.target.value);
                updateAddressDetails({ city: e.target.value });
                if (saveFeedback.text) setSaveFeedback({ type: '', text: '' });
              }}
              placeholder="e.g. Jaipur"
              className="w-full px-3 py-1.5 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
            />
          </div>

          <div>
            <label
              htmlFor={compact ? 'loc-state-c' : 'loc-state'}
              className="block text-[11px] font-medium text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 mb-1"
            >
              State
            </label>
            <input
              id={compact ? 'loc-state-c' : 'loc-state'}
              type="text"
              value={editState}
              onChange={(e) => {
                setEditState(e.target.value);
                updateAddressDetails({ state: e.target.value });
                if (saveFeedback.text) setSaveFeedback({ type: '', text: '' });
              }}
              placeholder="e.g. Rajasthan"
              className="w-full px-3 py-1.5 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
            />
          </div>

          <div>
            <label
              htmlFor={compact ? 'loc-pin-c' : 'loc-pin'}
              className="block text-[11px] font-medium text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 mb-1"
            >
              PIN code *
            </label>
            <div className="flex gap-1.5">
              <input
                id={compact ? 'loc-pin-c' : 'loc-pin'}
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={editPincode}
                onChange={(e) => {
                  const clean = e.target.value.replace(/\D/g, '');
                  setEditPincode(clean);
                  updateAddressDetails({ pincode: clean });
                  if (saveFeedback.text) setSaveFeedback({ type: '', text: '' });
                }}
                placeholder="6-digit PIN"
                className="flex-1 min-w-0 px-3 py-1.5 rounded-lg font-mono border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg font-semibold bg-[#C2643F] text-[#FBF7F0] hover:bg-[#AA5332] whitespace-nowrap shrink-0"
              >
                Save
              </button>
            </div>
          </div>
        </div>

        {saveFeedback.text && (
          <p
            className={`text-[11px] font-medium ${
              saveFeedback.type === 'error'
                ? 'text-[#C2643F]'
                : 'text-[#6A8259] dark:text-[#9CB08B]'
            }`}
          >
            {saveFeedback.text}
          </p>
        )}
      </form>
    );
  };

  const renderMapModal = () => {
    if (!mapModalOpen) return null;
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Pin your exact location on map"
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            setMapModalOpen(false);
          }
        }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      >
        <div className="w-full max-w-2xl rounded-2xl border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#FBF7F0] dark:bg-[#241C17] shadow-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 flex items-center justify-between gap-3">
            <div>
              <h3 className="font-serif text-lg font-bold">Pin your exact spot</h3>
              <p
                id="map-keyboard-instructions"
                className="text-xs text-[#3B2A20]/70 dark:text-[#F3EAE0]/70"
              >
                {location.accuracy !== null && location.accuracy > 0
                  ? `Shaded circle shows your ${location.accuracy} m device accuracy. Zoom in, drag or use arrow keys on the pin, or press Enter on the map to place your spot.`
                  : 'Zoom in, tap the map, or use arrow keys on the pin (or Enter on the map) to place your spot, then tap Confirm this spot.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMapModalOpen(false)}
              aria-label="Close map"
              className="p-1.5 rounded-lg hover:bg-[#3B2A20]/10 dark:hover:bg-[#F6EFE3]/10"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div
            ref={mapContainerRef}
            role="application"
            aria-roledescription="interactive map"
            aria-label="Interactive location picker map"
            aria-describedby="map-keyboard-instructions"
            tabIndex={0}
            className="w-full h-80 sm:h-96 bg-[#EFE6D7] dark:bg-[#1A1411] focus-visible:outline-2 focus-visible:outline-[#C2643F]"
          />

          <div className="px-5 py-3.5 border-t border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 flex flex-wrap items-center justify-between gap-3">
            <div
              aria-live="polite"
              className="text-xs font-mono text-[#3B2A20]/80 dark:text-[#F3EAE0]/80"
            >
              {pendingPin
                ? `Selected: ${pendingPin.lat.toFixed(6)}, ${pendingPin.lng.toFixed(6)}`
                : 'Tap map or press Enter on the map to place marker'}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMapModalOpen(false)}
                className="px-4 py-2 rounded-lg text-xs font-semibold border border-[#3B2A20]/20 dark:border-[#F6EFE3]/20"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!pendingPin}
                onClick={handleConfirmMapPin}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#C2643F] text-[#FBF7F0] hover:bg-[#AA5332] disabled:opacity-50"
              >
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                Confirm this spot
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Loading skeleton while geolocation detects device position
  if (detecting) {
    return (
      <>
        <div
          aria-live="polite"
          aria-label="Detecting your location"
          className="rounded-xl border border-[#3B2A20]/12 dark:border-[#F6EFE3]/12 bg-[#FBF7F0] dark:bg-[#241C17] p-4 space-y-2.5 animate-pulse min-w-[260px]"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-[#8A9A7B]/50" />
              <div className="h-3.5 w-48 rounded bg-[#3B2A20]/15 dark:bg-[#F6EFE3]/15" />
            </div>
            <button
              type="button"
              onClick={cancelDetection}
              className="px-3 py-1 rounded-lg text-xs font-semibold border border-[#3B2A20]/20 dark:border-[#F6EFE3]/20"
            >
              Cancel
            </button>
          </div>
          <div className="h-3 w-72 max-w-full rounded bg-[#3B2A20]/10 dark:bg-[#F6EFE3]/10" />
        </div>
        {renderMapModal()}
      </>
    );
  }

  // Compact toolbar mode when location is active and user isn't editing
  if (compact && hasCoords && !manualPickerOpen && !isErrorState && !detailsOpen) {
    return (
      <>
        <div className="space-y-2 w-full">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#8A9A7B]/45 bg-[#FBF7F0] dark:bg-[#241C17]">
              <MapPin className="w-3.5 h-3.5 text-[#6A8259]" aria-hidden="true" />
              <span>{addressLoading ? 'Looking up address…' : locationChipLabel}</span>
            </span>
            {renderStatusBadge()}
            <button
              type="button"
              onClick={() => setManualPickerOpen(true)}
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 hover:border-[#C2643F]"
            >
              Change
            </button>
            <button
              type="button"
              onClick={requestLocation}
              aria-label="Refresh location"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 hover:border-[#C2643F]"
            >
              <RefreshCw className="w-3 h-3" aria-hidden="true" />
              Refresh
            </button>
            {leafletReady && (
              <button
                type="button"
                onClick={handleOpenMap}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 hover:border-[#C2643F]"
              >
                <MapIcon className="w-3 h-3" aria-hidden="true" />
                Choose on map
              </button>
            )}
            <button
              type="button"
              onClick={() => setDetailsOpen(true)}
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#C2643F] hover:underline"
            >
              Edit address
            </button>
          </div>
          {renderDebugPanel()}
          {renderAddressCard()}
          {source === 'gps' && location.accuracy !== null && location.accuracy > 500 && (
            <div className="rounded-lg border border-amber-600/35 bg-amber-500/10 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 text-[#3B2A20] dark:text-[#F3EAE0] font-medium">
                <AlertTriangle
                  className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0"
                  aria-hidden="true"
                />
                Location is approximate. Use the map to pin your exact spot.
              </span>
              {leafletReady && (
                <button
                  type="button"
                  onClick={handleOpenMap}
                  className="text-xs font-semibold text-[#C2643F] hover:underline"
                >
                  Choose on map →
                </button>
              )}
            </div>
          )}
        </div>
        {renderMapModal()}
      </>
    );
  }

  return (
    <>
      <div className="rounded-xl border border-[#3B2A20]/12 dark:border-[#F6EFE3]/12 bg-[#FBF7F0] dark:bg-[#241C17] p-4 w-full space-y-2.5">
        {!hasCoords && !isErrorState ? (
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="font-serif text-base font-bold text-[#3B2A20] dark:text-[#F6EFE3]">
                  Set your location to see shops near you
                </p>
                <p className="text-[11px] text-[#3B2A20]/65 dark:text-[#F3EAE0]/65 mt-0.5">
                  For best results, open the app in its own browser tab (not inside a preview) and turn on precise location on your phone.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setConsentOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#8A9A7B] text-[#1A1411] hover:bg-[#7A8B6B] craft-transition whitespace-nowrap"
                >
                  <LocateFixed className="w-3.5 h-3.5" aria-hidden="true" />
                  Use my location
                </button>
                {leafletReady && (
                  <button
                    type="button"
                    onClick={handleOpenMap}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-[#3B2A20]/20 dark:border-[#F6EFE3]/20 hover:border-[#C2643F] craft-transition whitespace-nowrap"
                  >
                    <MapIcon className="w-3.5 h-3.5" aria-hidden="true" />
                    Choose on map
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setManualPickerOpen((v) => !v)}
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-[#3B2A20]/20 dark:border-[#F6EFE3]/20 hover:border-[#C2643F] craft-transition whitespace-nowrap"
                >
                  Choose city manually
                </button>
              </div>
            </div>

            {consentOpen && (
              <div
                role="region"
                aria-label="Location privacy consent"
                className="rounded-lg border border-[#8A9A7B]/45 bg-[#F6EFE3] dark:bg-[#1A1411] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <p className="text-[#3B2A20] dark:text-[#F3EAE0] font-medium">
                  We use your location to find shops and crafts near you. We do not share it.
                </p>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setConsentOpen(false);
                      requestLocation();
                    }}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#8A9A7B] text-[#1A1411] hover:bg-[#7A8B6B]"
                  >
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    Allow
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConsentOpen(false);
                      setManualPickerOpen(true);
                    }}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-semibold border border-[#3B2A20]/20 dark:border-[#F6EFE3]/20 hover:border-[#C2643F]"
                  >
                    Not now
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-2.5">
            {/* Location Chip + Status + Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                {hasCoords && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border border-[#8A9A7B]/50 bg-[#8A9A7B]/12 text-[#3B2A20] dark:text-[#F3EAE0]">
                    <MapPin className="w-3.5 h-3.5 text-[#6A8259]" aria-hidden="true" />
                    <span>{addressLoading ? 'Resolving area…' : locationChipLabel}</span>
                  </span>
                )}
                {renderStatusBadge()}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {leafletReady && (
                  <button
                    type="button"
                    onClick={handleOpenMap}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 hover:border-[#C2643F] craft-transition"
                  >
                    <MapIcon className="w-3.5 h-3.5" aria-hidden="true" />
                    Choose on map
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setManualPickerOpen((v) => !v)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 hover:border-[#C2643F] craft-transition"
                >
                  {manualPickerOpen ? 'Hide Cities' : 'Change'}
                </button>
                <button
                  type="button"
                  onClick={requestLocation}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#8A9A7B] text-[#1A1411] hover:bg-[#7A8B6B] craft-transition"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  Refresh
                </button>
                {compact && detailsOpen && (
                  <button
                    type="button"
                    onClick={() => setDetailsOpen(false)}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#C2643F] hover:underline"
                  >
                    Done
                  </button>
                )}
              </div>
            </div>

            {/* Debug panel directly below location chip */}
            {renderDebugPanel()}

            {/* Error State Banner (Codes 1, 2, 3) */}
            {isErrorState && error && (
              <div
                role="alert"
                className="rounded-lg border border-[#C2643F]/35 bg-[#C2643F]/8 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs"
              >
                <p className="text-[#3B2A20] dark:text-[#F3EAE0] font-medium">
                  {error}
                </p>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={requestLocation}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#C2643F] text-[#FBF7F0] hover:bg-[#AA5332] whitespace-nowrap"
                  >
                    Try again
                  </button>
                  {leafletReady && (
                    <button
                      type="button"
                      onClick={handleOpenMap}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#3B2A20]/20 dark:border-[#F6EFE3]/20 hover:border-[#C2643F] whitespace-nowrap"
                    >
                      Choose on map
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Low-accuracy prompt (> 500 m) */}
            {source === 'gps' && location.accuracy !== null && location.accuracy > 500 && (
              <div className="rounded-lg border border-amber-600/35 bg-amber-500/10 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 text-[#3B2A20] dark:text-[#F3EAE0] font-medium">
                  <AlertTriangle
                    className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0"
                    aria-hidden="true"
                  />
                  Location is approximate. Use the map to pin your exact spot.
                </span>
                {leafletReady && (
                  <button
                    type="button"
                    onClick={handleOpenMap}
                    className="text-xs font-semibold text-[#C2643F] hover:underline"
                  >
                    Choose on map →
                  </button>
                )}
              </div>
            )}

            {/* Reverse-Geocoded Address Display / Skeleton / Unavailable */}
            {renderAddressCard()}

            <p className="text-[11px] text-[#3B2A20]/65 dark:text-[#F3EAE0]/65">
              For best results, open the app in its own browser tab (not inside a preview) and turn on precise location on your phone.
            </p>
          </div>
        )}

        {renderAddressDetailsForm()}
        {(manualPickerOpen || (!leafletReady && !hasCoords)) && renderManualPicker()}
      </div>
      {renderMapModal()}
    </>
  );
}
