import { useState } from 'react';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Artisan, Product } from '../types';
import { formatINR } from '../utils/formatters';
import { calculateHaversineKm, formatDistanceKm } from '../utils/haversine';
import { CraftImage } from './CraftImage';

interface ProductCardProps {
  product: Product;
  artisan?: Artisan;
  explanation?: string;
}

/**
 * Editorial product card with 4:3 image lead, unboxed metadata separators,
 * Haversine distance readout (when location is set), and cart/wishlist actions.
 */
export function ProductCard({ product, artisan, explanation }: ProductCardProps) {
  const { state, dispatch, showToast } = useAppContext();
  const isWishlisted = state.wishlist.includes(product.id);

  const distanceKm =
    state.userLocation.lat !== null &&
    state.userLocation.lng !== null &&
    artisan
      ? calculateHaversineKm(
          state.userLocation.lat,
          state.userLocation.lng,
          artisan.latitude,
          artisan.longitude
        )
      : null;

  const handleAddToCart = () => {
    if (product.stock <= 0) {
      showToast({
        title: 'Out of stock',
        description: `${product.name} is currently resting between studio batches.`,
        variant: 'warning',
      });
      return;
    }
    dispatch({ type: 'ADD_TO_CART', payload: { productId: product.id, quantity: 1 } });
    showToast({
      title: 'Added to bag',
      description: `${product.name} · ${formatINR(product.price)}`,
      variant: 'success',
    });
  };

  const handleToggleWishlist = () => {
    dispatch({ type: 'TOGGLE_WISHLIST', payload: product.id });
    showToast({
      title: isWishlisted ? 'Removed from wishlist' : 'Saved to wishlist',
      description: product.name,
    });
  };

  const [tilt, setTilt] = useState<{ rx: number; ry: number } | null>(null);

  return (
    <article className="group flex flex-col rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/12 bg-[#FBF7F0] dark:bg-[#241C17] overflow-hidden craft-transition hover:-translate-y-0.5 hover:shadow-md">
      <div
        className="relative aspect-[4/3] overflow-hidden bg-[#EFE6D7] dark:bg-[#1E1713]"
        style={{ perspective: '700px' }}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          setTilt({ rx: Number((-ny * 8).toFixed(2)), ry: Number((nx * 10).toFixed(2)) });
        }}
        onMouseLeave={() => setTilt(null)}
      >
        <Link
          to={`/product/${product.id}`}
          className="block w-full h-full focus-visible:outline-2 focus-visible:outline-[#C2643F]"
        >
          <div
            className="w-full h-full transition-transform duration-300 ease-out"
            style={{
              transform: tilt
                ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(1.04)`
                : 'rotateX(0deg) rotateY(0deg) scale(1)',
            }}
          >
            <CraftImage
              src={product.image || product.images[0]}
              alt={product.imageAlt || `${product.name} from ${artisan?.city || 'India'}`}
              category={product.category}
              fallbackTitle={product.category}
              className="w-full h-full object-cover"
            />
          </div>
        </Link>
        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={isWishlisted}
          className="absolute top-2.5 right-2.5 w-9 h-9 rounded-full flex items-center justify-center bg-[#FBF7F0]/90 dark:bg-[#1A1411]/85 text-[#3B2A20] dark:text-[#F3EAE0] border border-[#3B2A20]/10 dark:border-[#F6EFE3]/15 hover:text-[#C2643F] craft-transition focus-visible:outline-2 focus-visible:outline-[#C2643F]"
        >
          <Heart
            className={`w-4 h-4 ${isWishlisted ? 'fill-[#C2643F] text-[#C2643F]' : ''}`}
            aria-hidden="true"
          />
        </button>
      </div>

      <div className="flex flex-col flex-1 p-4">
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#3B2A20]/65 dark:text-[#F3EAE0]/70">
          <span>{product.category}</span>
          {artisan && (
            <>
              <span aria-hidden="true">·</span>
              <span>{artisan.city}</span>
            </>
          )}
          <span aria-hidden="true">·</span>
          <span>Eco {product.ecoScore}</span>
          {distanceKm !== null && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#6A8259] dark:text-[#9CB08B] font-medium">
                {formatDistanceKm(distanceKm)}
              </span>
            </>
          )}
        </div>

        <h3 className="mt-1.5 font-serif text-base font-semibold leading-snug text-[#3B2A20] dark:text-[#F3EAE0] line-clamp-2">
          <Link
            to={`/product/${product.id}`}
            className="hover:text-[#C2643F] craft-transition focus-visible:outline-2 focus-visible:outline-[#C2643F]"
          >
            {product.name}
          </Link>
        </h3>

        {artisan && (
          <p className="mt-1 text-xs text-[#3B2A20]/75 dark:text-[#F3EAE0]/75">
            By{' '}
            <Link
              to={`/artisan/${artisan.id}`}
              className="underline decoration-[#3B2A20]/25 hover:decoration-[#C2643F] hover:text-[#C2643F]"
            >
              {artisan.name}
            </Link>
          </p>
        )}

        {explanation && (
          <p className="mt-1.5 text-xs italic text-[#6A8259] dark:text-[#A3B693] line-clamp-2">
            {explanation}
          </p>
        )}

        <div className="mt-auto pt-3 flex items-center justify-between gap-2 border-t border-[#3B2A20]/8 dark:border-[#F6EFE3]/10">
          <div>
            <div className="flex items-baseline gap-2 tabular-nums">
              <span className="text-base font-semibold text-[#3B2A20] dark:text-[#F3EAE0]">
                {formatINR(product.price)}
              </span>
              {product.originalPrice > product.price && (
                <span className="text-xs line-through text-[#3B2A20]/45 dark:text-[#F3EAE0]/45">
                  {formatINR(product.originalPrice)}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1 text-xs text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 mt-0.5 tabular-nums">
              <Star className="w-3.5 h-3.5 fill-[#C9A227] text-[#C9A227]" aria-hidden="true" />
              <span>{product.rating.toFixed(1)}</span>
              <span>({product.reviewCount})</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={product.stock <= 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-[#C2643F] text-[#FBF7F0] hover:bg-[#AA5332] disabled:opacity-45 craft-transition whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2643F]"
          >
            <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{product.stock > 0 ? 'Add to Bag' : 'Sold Out'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
