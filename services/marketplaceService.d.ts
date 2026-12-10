import { Artisan, PartnerShop, Product } from '../types';
import { CityPreset } from '../utils/distance';

export interface ShopWithDistance {
  shop: PartnerShop;
  distanceKm: number | null;
  isOpen: boolean;
}

export function getPartnerShops(): PartnerShop[];
export function getNearestPartnerShops(
  lat: number | null,
  lng: number | null,
  limit?: number
): ShopWithDistance[];
export function getInitialProducts(): Product[];
export function getInitialArtisans(): Artisan[];
export function getIndianCities(): CityPreset[];
export function getPincodeTable(): Record<string, string>;
export function lookupCityByPincode(pincode: string): CityPreset | null;
