import { Artisan, CartItem, Order, Product, UserLocation } from '../types';
import { calculateHaversineKm } from './haversine';

/**
 * Recommendation engine powering "Customers who bought this also bought" (co-purchases)
 * and "Recommended for you" (weighted behavioral + proximity scoring with artisan diversity
 * and cold-start city fallback).
 */

export interface RecommendedItem {
  product: Product;
  reason: string;
  score: number;
}

/**
 * Co-purchase counts from orders for "Customers who bought this also bought" (top 6).
 */
export function getCoPurchasedProducts(
  targetProductId: string,
  products: Product[],
  orders: Order[],
  artisans: Artisan[],
  limit = 6
): RecommendedItem[] {
  const coCounts = new Map<string, number>();

  for (const order of orders) {
    const productIds = order.items.map((item) => item.productId);
    if (!productIds.includes(targetProductId)) continue;
    for (const pid of productIds) {
      if (pid !== targetProductId) {
        coCounts.set(pid, (coCounts.get(pid) || 0) + 1);
      }
    }
  }

  const target = products.find((p) => p.id === targetProductId);
  const approvedProducts = products.filter(
    (p) => p.id !== targetProductId && p.moderationStatus === 'approved'
  );

  // Rank first by co-purchase frequency, then by craft affinity / rating as tiebreaker
  const scored: RecommendedItem[] = approvedProducts.map((product) => {
    const coCount = coCounts.get(product.id) || 0;
    const sameCategory = target && product.category === target.category ? 0.5 : 0;
    const artisan = artisans.find((a) => a.id === product.artisanId);
    const reason =
      coCount > 0
        ? `Paired by ${coCount} ${coCount === 1 ? 'collector' : 'collectors'} who bought ${target?.category.toLowerCase() || 'this craft'}`
        : sameCategory > 0
        ? `Complementary ${product.category.toLowerCase()} piece from ${artisan?.city || 'India'}`
        : `Handcrafted ${product.category.toLowerCase()} curated by collectors of ${target?.category.toLowerCase() || 'regional craft'}`;

    return {
      product,
      reason,
      score: coCount * 10 + sameCategory + product.rating * 0.1,
    };
  });

  return scored.sort((a, b) => b.score - a.score).slice(0, limit);
}

interface RecommendationInput {
  products: Product[];
  artisans: Artisan[];
  orders: Order[];
  cart: CartItem[];
  wishlist: string[];
  recentlyViewed: string[];
  userLocation: UserLocation;
  excludeProductId?: string;
  limit?: number;
}

/**
 * Personalized recommendation engine:
 * - Score = purchases * 5 + cart * 3 + wishlist * 2 + recentlyViewed * 1 + (<=25km ? 2 : 0)
 * - Excludes already owned/purchased items
 * - Diversity rule: at least 2 of every 8 recommendations come from artisans with < 5 sales
 * - Cold start: top-rated items in user's city (or overall top-rated)
 */
export function getPersonalizedRecommendations({
  products,
  artisans,
  orders,
  cart,
  wishlist,
  recentlyViewed,
  userLocation,
  excludeProductId,
  limit = 8,
}: RecommendationInput): RecommendedItem[] {
  const artisanMap = new Map(artisans.map((a) => [a.id, a]));

  const ownedProductIds = new Set<string>();
  const purchasedCategories = new Map<string, number>();
  const purchasedArtisans = new Map<string, number>();

  for (const order of orders) {
    if (order.status === 'Cancelled') continue;
    for (const item of order.items) {
      ownedProductIds.add(item.productId);
      const prod = products.find((p) => p.id === item.productId);
      if (prod) {
        purchasedCategories.set(
          prod.category,
          (purchasedCategories.get(prod.category) || 0) + item.quantity
        );
        purchasedArtisans.set(
          prod.artisanId,
          (purchasedArtisans.get(prod.artisanId) || 0) + item.quantity
        );
      }
    }
  }

  const cartIds = new Set(cart.map((c) => c.productId));
  const wishlistIds = new Set(wishlist);
  const recentIds = new Set(recentlyViewed);

  const hasInteractions =
    ownedProductIds.size > 0 ||
    cartIds.size > 0 ||
    wishlistIds.size > 0 ||
    recentIds.size > 0;

  // Determine preferred categories from cart/wishlist/recent for signal propagation
  const interestCategories = new Set<string>();
  for (const pid of [...cartIds, ...wishlistIds, ...recentIds]) {
    const p = products.find((item) => item.id === pid);
    if (p) interestCategories.add(p.category);
  }

  const candidates = products.filter(
    (p) =>
      p.moderationStatus === 'approved' &&
      p.id !== excludeProductId &&
      !ownedProductIds.has(p.id)
  );

  // Cold-start path for new users with zero signals
  if (!hasInteractions) {
    const coldScored: RecommendedItem[] = candidates.map((product) => {
      const artisan = artisanMap.get(product.artisanId);
      const inUserCity =
        userLocation.city &&
        artisan?.city.toLowerCase() === userLocation.city.toLowerCase();
      const cityBoost = inUserCity ? 10 : 0;
      return {
        product,
        score: cityBoost + product.rating * 2 + product.reviewCount * 0.02,
        reason: inUserCity
          ? `Top-rated craft near ${userLocation.city}`
          : `Highest-rated ${product.category.toLowerCase()} by ${artisan?.name || 'master maker'}`,
      };
    });

    return applyDiversityRule(
      coldScored.sort((a, b) => b.score - a.score),
      artisanMap,
      limit
    );
  }

  // Personalized scoring path
  const scored: RecommendedItem[] = candidates.map((product) => {
    const artisan = artisanMap.get(product.artisanId);
    const purchaseAffinity =
      (purchasedCategories.get(product.category) || 0) * 5 +
      (purchasedArtisans.get(product.artisanId) || 0) * 5;
    const cartSignal = cartIds.has(product.id)
      ? 3
      : interestCategories.has(product.category)
      ? 1.5
      : 0;
    const wishlistSignal = wishlistIds.has(product.id) ? 2 : 0;
    const recentSignal = recentIds.has(product.id) ? 1 : 0;

    let distanceKm: number | null = null;
    if (
      userLocation.lat !== null &&
      userLocation.lng !== null &&
      artisan
    ) {
      distanceKm = calculateHaversineKm(
        userLocation.lat,
        userLocation.lng,
        artisan.latitude,
        artisan.longitude
      );
    }
    const proximityBonus = distanceKm !== null && distanceKm <= 25 ? 2 : 0;

    const totalScore =
      purchaseAffinity +
      cartSignal +
      wishlistSignal +
      recentSignal +
      proximityBonus +
      product.rating * 0.25;

    let reason = `Selected from ${artisan?.city || 'verified'} studio`;
    if (proximityBonus > 0 && distanceKm !== null) {
      reason = `Made ${distanceKm.toFixed(1)} km away by ${artisan?.name}`;
    } else if (wishlistSignal > 0) {
      reason = 'From your saved Wishlist pieces';
    } else if (purchaseAffinity >= 5) {
      reason = `Matches your affinity for ${product.category.toLowerCase()}`;
    } else if (cartSignal > 0) {
      reason = `Pairs naturally with items in your bag`;
    } else if (recentSignal > 0) {
      reason = 'Inspired by pieces you recently explored';
    } else if (artisan && artisan.salesCount < 5) {
      reason = `Emerging studio discovery · ${artisan.city}`;
    }

    return { product, score: totalScore, reason };
  });

  const sorted = scored.sort((a, b) => b.score - a.score);
  return applyDiversityRule(sorted, artisanMap, limit);
}

/**
 * Diversity rule: at least 2 of every 8 recommendations come from artisans with < 5 sales.
 */
function applyDiversityRule(
  sorted: RecommendedItem[],
  artisanMap: Map<string, Artisan>,
  limit: number
): RecommendedItem[] {
  const requiredEmerging = Math.max(2, Math.floor((limit / 8) * 2));
  const emergingPool = sorted.filter((item) => {
    const artisan = artisanMap.get(item.product.artisanId);
    return artisan ? artisan.salesCount < 5 : false;
  });

  const topSlice = sorted.slice(0, limit);
  const existingEmergingCount = topSlice.filter((item) => {
    const artisan = artisanMap.get(item.product.artisanId);
    return artisan ? artisan.salesCount < 5 : false;
  }).length;

  if (existingEmergingCount >= requiredEmerging || emergingPool.length === 0) {
    return topSlice;
  }

  const result = [...topSlice];
  const needed = Math.min(
    requiredEmerging - existingEmergingCount,
    emergingPool.length
  );

  let replaced = 0;
  for (const candidate of emergingPool) {
    if (replaced >= needed) break;
    if (result.some((r) => r.product.id === candidate.product.id)) continue;
    // Replace from the bottom of non-emerging items in result
    for (let i = result.length - 1; i >= 0; i--) {
      const a = artisanMap.get(result[i].product.artisanId);
      if (!a || a.salesCount >= 5) {
        result[i] = {
          ...candidate,
          reason: `${candidate.reason} (Rising studio)`,
        };
        replaced++;
        break;
      }
    }
  }

  return result;
}
