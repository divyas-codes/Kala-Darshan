/**
 * Haversine geodesic distance utilities (in kilometres), 20+ Indian city presets,
 * and a 20+ PIN code lookup table for manual location fallback.
 */

export const INDIAN_CITY_PRESETS = [
  { city: 'Jaipur', state: 'Rajasthan', lat: 26.9124, lng: 75.7873 },
  { city: 'Varanasi', state: 'Uttar Pradesh', lat: 25.3176, lng: 82.9739 },
  { city: 'Bengaluru', state: 'Karnataka', lat: 12.9716, lng: 77.5946 },
  { city: 'Kolkata', state: 'West Bengal', lat: 22.5726, lng: 88.3639 },
  { city: 'Chennai', state: 'Tamil Nadu', lat: 13.0827, lng: 80.2707 },
  { city: 'Mumbai', state: 'Maharashtra', lat: 19.076, lng: 72.8777 },
  { city: 'Delhi', state: 'Delhi NCR', lat: 28.6139, lng: 77.209 },
  { city: 'Hyderabad', state: 'Telangana', lat: 17.385, lng: 78.4867 },
  { city: 'Pune', state: 'Maharashtra', lat: 18.5204, lng: 73.8567 },
  { city: 'Ahmedabad', state: 'Gujarat', lat: 23.0225, lng: 72.5714 },
  { city: 'Lucknow', state: 'Uttar Pradesh', lat: 26.8467, lng: 80.9462 },
  { city: 'Bhubaneswar', state: 'Odisha', lat: 20.2961, lng: 85.8245 },
  { city: 'Kochi', state: 'Kerala', lat: 9.9312, lng: 76.2673 },
  { city: 'Madurai', state: 'Tamil Nadu', lat: 9.9252, lng: 78.1198 },
  { city: 'Udaipur', state: 'Rajasthan', lat: 24.5854, lng: 73.7125 },
  { city: 'Jodhpur', state: 'Rajasthan', lat: 26.2389, lng: 73.0243 },
  { city: 'Surat', state: 'Gujarat', lat: 21.1702, lng: 72.8311 },
  { city: 'Indore', state: 'Madhya Pradesh', lat: 22.7196, lng: 75.8577 },
  { city: 'Guwahati', state: 'Assam', lat: 26.1445, lng: 91.7362 },
  { city: 'Shillong', state: 'Meghalaya', lat: 25.5788, lng: 91.8933 },
  { city: 'Bhuj', state: 'Gujarat', lat: 23.242, lng: 69.6669 },
  { city: 'Bidar', state: 'Karnataka', lat: 17.9104, lng: 77.5199 },
  { city: 'Saharanpur', state: 'Uttar Pradesh', lat: 29.968, lng: 77.5552 },
  { city: 'Santipur', state: 'West Bengal', lat: 23.2528, lng: 88.4362 },
];

/**
 * Mock table of 24 Indian PIN codes mapped to cities for instant offline resolution.
 */
export const PINCODE_TO_CITY = {
  '302001': 'Jaipur',
  '302029': 'Jaipur',
  '221001': 'Varanasi',
  '560001': 'Bengaluru',
  '560038': 'Bengaluru',
  '700001': 'Kolkata',
  '600001': 'Chennai',
  '600004': 'Chennai',
  '400001': 'Mumbai',
  '110001': 'Delhi',
  '110016': 'Delhi',
  '500001': 'Hyderabad',
  '411001': 'Pune',
  '380001': 'Ahmedabad',
  '226001': 'Lucknow',
  '751001': 'Bhubaneswar',
  '682001': 'Kochi',
  '625001': 'Madurai',
  '313001': 'Udaipur',
  '342001': 'Jodhpur',
  '395001': 'Surat',
  '452001': 'Indore',
  '781001': 'Guwahati',
  '793001': 'Shillong',
  '370001': 'Bhuj',
  '585401': 'Bidar',
  '247001': 'Saharanpur',
  '741404': 'Santipur',
};

const PINCODE_PREFIX_TO_CITY = {
  '302': 'Jaipur',
  '221': 'Varanasi',
  '560': 'Bengaluru',
  '700': 'Kolkata',
  '600': 'Chennai',
  '400': 'Mumbai',
  '110': 'Delhi',
  '500': 'Hyderabad',
  '411': 'Pune',
  '380': 'Ahmedabad',
  '226': 'Lucknow',
  '751': 'Bhubaneswar',
  '682': 'Kochi',
  '625': 'Madurai',
  '313': 'Udaipur',
  '342': 'Jodhpur',
  '395': 'Surat',
  '452': 'Indore',
  '781': 'Guwahati',
  '793': 'Shillong',
  '370': 'Bhuj',
  '585': 'Bidar',
  '247': 'Saharanpur',
};

const EARTH_RADIUS_KM = 6371;

function toRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

/**
 * Computes the great-circle distance in kilometres between two lat/lng coordinates.
 */
export function calculateHaversineKm(lat1, lng1, lat2, lng2) {
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

/**
 * Formats a distance in kilometres for UI display (e.g., "3.2 km away").
 */
export function formatDistanceKm(distanceKm) {
  if (!Number.isFinite(distanceKm)) return '';
  if (distanceKm < 1) {
    return `${Math.max(100, Math.round(distanceKm * 1000))} m away`;
  }
  return `${distanceKm.toFixed(1)} km away`;
}

/**
 * Validates that a PIN code is 6 digits and starts with 1-9.
 */
export function isValidPincode(pincode) {
  return /^[1-9]\d{5}$/.test(String(pincode || '').trim());
}

/**
 * Finds the matching city preset from a 6-digit Indian PIN code (first digit 1-9).
 */
export function resolveCityByPincode(pincode) {
  const clean = String(pincode || '').trim();
  if (!isValidPincode(clean)) return null;
  const cityName =
    PINCODE_TO_CITY[clean] ||
    (clean.length >= 3 ? PINCODE_PREFIX_TO_CITY[clean.slice(0, 3)] : undefined);
  if (!cityName) return null;
  return INDIAN_CITY_PRESETS.find((c) => c.city === cityName) || null;
}

/**
 * Finds the nearest Indian city preset to a detected latitude/longitude.
 */
export function findNearestPresetCity(lat, lng) {
  let closest = INDIAN_CITY_PRESETS[0];
  let minDist = Infinity;
  for (const preset of INDIAN_CITY_PRESETS) {
    const d = calculateHaversineKm(lat, lng, preset.lat, preset.lng);
    if (d < minDist) {
      minDist = d;
      closest = preset;
    }
  }
  return closest;
}
