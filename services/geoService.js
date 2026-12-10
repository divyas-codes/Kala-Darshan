/**
 * Reverse-geocoding service backed solely by OpenStreetMap Nominatim.
 * All reverse-geocoding network requests live in this file.
 */

export function isValidIndianPincode(pincode) {
  return /^[1-9]\d{5}$/.test(String(pincode || '').trim());
}

function normalizePostcode(raw) {
  return String(raw || '').replace(/\s+/g, '').trim();
}

function buildFormattedAddress(parts) {
  return parts.filter(Boolean).join(', ');
}

let lastRequestTime = 0;

/**
 * Calls OpenStreetMap Nominatim reverse geocoding API at most once per user action
 * (and respects Nominatim's ~1 request/second rate limit).
 */
export async function reverseGeocode(lat, lng) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    throw new Error('Invalid coordinates');
  }

  const now = Date.now();
  const elapsed = now - lastRequestTime;
  if (elapsed < 1000) {
    await new Promise((resolve) => setTimeout(resolve, 1000 - elapsed));
  }
  lastRequestTime = Date.now();

  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
    lat
  )}&lon=${encodeURIComponent(lng)}&addressdetails=1`;

  let response;
  try {
    response = await fetch(url, {
      headers: {
        'User-Agent': 'KaladarshanCraftMarketplace/1.0',
      },
    });
  } catch (err) {
    throw new Error(
      err?.message ? `Network error (${err.message})` : 'Address lookup failed'
    );
  }

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const data = await response.json();
  const addr = data?.address || {};

  const house_number = String(addr.house_number || '').trim();
  const road = String(
    addr.road ||
      addr.pedestrian ||
      addr.footway ||
      addr.residential ||
      addr.path ||
      ''
  ).trim();
  const neighbourhood = String(
    addr.neighbourhood || addr.suburb || addr.quarter || ''
  ).trim();
  const locality = String(
    addr.suburb ||
      addr.neighbourhood ||
      addr.quarter ||
      addr.city_district ||
      addr.hamlet ||
      ''
  ).trim();
  const city = String(
    addr.city ||
      addr.town ||
      addr.village ||
      addr.municipality ||
      addr.state_district ||
      addr.county ||
      ''
  ).trim();
  const state = String(addr.state || '').trim();
  const postcode = normalizePostcode(addr.postcode);

  const areaLine = [house_number, road, neighbourhood || locality].filter(Boolean);
  const formatted =
    buildFormattedAddress([...areaLine, city, state, postcode]) ||
    String(data?.display_name || '').trim();

  if (!formatted && !city && !locality && !neighbourhood && !road) {
    throw new Error('No address returned');
  }

  return {
    house_number,
    road,
    neighbourhood,
    locality,
    city,
    state,
    postcode,
    formatted,
    provider: 'nominatim',
  };
}
