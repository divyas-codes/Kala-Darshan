/**
 * Data access facade for Kaladarshan marketplace entities.
 * Currently backed by mock JavaScript modules and React state; can later be
 * swapped to fetch() calls against a Java Spring Boot REST backend without
 * modifying page components.
 */

import { INITIAL_ARTISANS } from '../data/artisans';
import { INITIAL_PRODUCTS } from '../data/products';
import { PARTNER_SHOPS, isShopOpenNow } from '../data/shops.js';
import {
  INDIAN_CITY_PRESETS,
  PINCODE_TO_CITY,
  calculateHaversineKm,
  resolveCityByPincode,
} from '../utils/distance.js';

export function getPartnerShops() {
  return PARTNER_SHOPS;
}

export function getNearestPartnerShops(lat, lng, limit = 4) {
  if (lat === null || lat === undefined || lng === null || lng === undefined) {
    return [];
  }

  return PARTNER_SHOPS.map((shop) => ({
    shop,
    distanceKm: calculateHaversineKm(lat, lng, shop.latitude, shop.longitude),
    isOpen: isShopOpenNow(shop),
  }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, limit);
}

export function getInitialProducts() {
  return INITIAL_PRODUCTS;
}

export function getInitialArtisans() {
  return INITIAL_ARTISANS;
}

export function getIndianCities() {
  return INDIAN_CITY_PRESETS;
}

export function getPincodeTable() {
  return PINCODE_TO_CITY;
}

export function lookupCityByPincode(pincode) {
  return resolveCityByPincode(pincode);
}
