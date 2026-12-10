import { useUserLocation } from './useUserLocation.js';

/**
 * Compatibility wrapper around useUserLocation.js.
 */
export function useGeolocation() {
  const loc = useUserLocation();
  return {
    ...loc,
    detectLocation: loc.requestLocation,
    selectCity: (cityName: string) => loc.setManualCity(cityName),
  };
}
