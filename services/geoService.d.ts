import { ReverseGeocodedAddress } from '../types';

export function isValidIndianPincode(pincode: string): boolean;

export function reverseGeocode(
  lat: number,
  lng: number
): Promise<ReverseGeocodedAddress>;
