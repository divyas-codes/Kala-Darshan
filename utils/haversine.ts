/**
 * Re-export Haversine distance utilities, Indian city presets, and PIN code lookup
 * from the JavaScript service-compatible /utils/distance.js module.
 */
export {
  INDIAN_CITY_PRESETS,
  PINCODE_TO_CITY,
  calculateHaversineKm,
  formatDistanceKm,
  resolveCityByPincode,
  findNearestPresetCity,
} from './distance.js';
export type { CityPreset } from './distance.js';
