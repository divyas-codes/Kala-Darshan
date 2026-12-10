import {
  LocationStatus,
  ReverseGeocodedAddress,
  UserAddressDetails,
  UserLocation,
} from '../types';
import { CityPreset } from '../utils/distance';

export interface SaveAddressResult {
  ok: boolean;
  error?: string;
}

export interface UseUserLocationResult {
  status: LocationStatus;
  location: UserLocation;
  address: ReverseGeocodedAddress;
  addressDetails: UserAddressDetails;
  addressLoading: boolean;
  addressError: string | null;
  addressStatusLabel: string | null;
  source: 'gps' | 'map' | 'manual' | null;
  detecting: boolean;
  progress: string | null;
  requestLocation: () => void;
  cancelDetection: () => void;
  setLocationOnMap: (lat: number, lng: number) => Promise<ReverseGeocodedAddress | null>;
  setManualCity: (
    cityInput: string | CityPreset,
    options?: { silent?: boolean }
  ) => boolean;
  setManualPincode: (pincode: string) => CityPreset | null;
  updateAddressDetails: (partial: Partial<UserAddressDetails>) => void;
  saveDeliveryAddress: (
    details?: Partial<UserAddressDetails> & { label?: string }
  ) => SaveAddressResult;
  error: string | null;
}

export function getAddressStatusLabel(location: UserLocation): string | null;
export function useUserLocation(): UseUserLocationResult;
