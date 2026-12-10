export interface CityPreset {
  city: string;
  state: string;
  lat: number;
  lng: number;
}

export const INDIAN_CITY_PRESETS: CityPreset[];
export const PINCODE_TO_CITY: Record<string, string>;

export function calculateHaversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number;

export function formatDistanceKm(distanceKm: number): string;
export function isValidPincode(pincode: string): boolean;
export function resolveCityByPincode(pincode: string): CityPreset | null;
export function findNearestPresetCity(lat: number, lng: number): CityPreset;
