import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Box,
  CheckCircle2,
  Clock,
  Heart,
  Image as ImageIcon,
  Languages,
  Leaf,
  Maximize2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Star,
  ZoomIn,
  X,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CraftImage } from '../components/CraftImage';
import { CraftPassportModal } from '../components/CraftPassportModal';
import { ModelViewer3D } from '../components/ModelViewer3D';
import { ProductCard } from '../components/ProductCard';
import { useAppContext } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { ECO_SCORE_DETAILS, formatINR } from '../utils/formatters';
import {
  getCoPurchasedProducts,
  getPersonalizedRecommendations,
} from '../utils/recommendations';

/**
 * Product Detail Page featuring zoomable gallery, Interactive 3D Multi-Angle Image Views,
 * EN/HI description toggle, Craft Passport provenance & Hours-to-Value breakdown,
 * reviews with photo support, Q&A, co-purchase & personalized recommendations,
 * and recently viewed crafts.
 */
export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { state, dispatch, showToast } = useAppContext();

  const product = state.products.find((p) => p.id === id);
  const artisan = product
    ? state.artisans.find((a) => a.id === product.artisanId)
    : undefined;

  useDocumentTitle(
    product ? product.name : 'Craft Not Found',
    product?.description
  );

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [viewMode, setViewMode] = useState<'gallery' | '3d' | 'zoom'>('gallery');
  const [zoomScale, setZoomScale] = useState<number>(2);
  const [zoomOrigin, setZoomOrigin] = useState<{ x: number; y: number }>({
    x: 50,
    y: 50,
  });
  const [zoomOpen, setZoomOpen] = useState(false);
  const [passportOpen, setPassportOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);

  // Review form state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [reviewPhoto, setReviewPhoto] = useState('');
  const [reviewErr, setReviewErr] = useState('');

  // Q&A form state
  const [questionText, setQuestionText] = useState('');
  const [questionErr, setQuestionErr] = useState('');

  useEffect(() => {
    if (product) {
      dispatch({ type: 'RECORD_RECENTLY_VIEWED', payload: product.id });
      setSelectedImageIdx(0);
      setViewMode('gallery');
      setZoomScale(2);
      setZoomOrigin({ x: 50, y: 50 });
      setZoomOpen(false);
      setQuantity(1);
    }
  }, [product?.id, dispatch]);

  useEffect(() => {
    if (!zoomOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomOpen]);

  const artisanMap = useMemo(
    () => new Map(state.artisans.map((a) => [a.id, a])),
    [state.artisans]
  );

  const productReviews = useMemo(
    () => state.reviews.filter((r) => r.productId === id),
    [state.reviews, id]
  );

  const productQuestions = useMemo(
    () => state.questions.filter((q) => q.productId === id),
    [state.questions, id]
  );

  const coPurchased = useMemo(
    () =>
      product
        ? getCoPurchasedProducts(
            product.id,
            state.products,
            state.orders,
            state.artisans,
            6
          )
        : [],
    [product, state.products, state.orders, state.artisans]
  );

  const mayAlsoLike = useMemo(
    () =>
      product
        ? getPersonalizedRecommendations({
            products: state.products,
            artisans: state.artisans,
            orders: state.orders,
            cart: state.cart,
            wishlist: state.wishlist,
            recentlyViewed: state.recentlyViewed,
            userLocation: state.userLocation,
            excludeProductId: product.id,
            limit: 4,
          })
        : [],
    [
      product,
      state.products,
      state.artisans,
      state.orders,
      state.cart,
      state.wishlist,
      state.recentlyViewed,
      state.userLocation,
    ]
  );

  const recentlyViewedProducts = useMemo(
    () =>
      state.recentlyViewed
        .filter((pid) => pid !== id)
        .map((pid) => state.products.find((p) => p.id === pid))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .slice(0, 4),
    [state.recentlyViewed, state.products, id]
  );

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="font-serif text-3xl font-bold">Piece not found</h1>
        <p className="text-sm text-[#3B2A20]/75 dark:text-[#F3EAE0]/75 mt-2">
          This craft may have been retired from the catalog.
        </p>
        <Link
          to="/shop"
          className="mt-6 inline-block px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#C2643F] text-[#FBF7F0]"
        >
          Browse Marketplace
        </Link>
      </div>
    );
  }

  const isWishlisted = state.wishlist.includes(product.id);
  const artisanShareAmount = Math.round(
    (product.price * product.artisanSharePercent) / 100
  );
  const platformShareAmount = product.price - artisanShareAmount;
  const ecoInfo = ECO_SCORE_DETAILS[product.ecoScore];

  const handleAddToCart = (buyNow = false) => {
    if (product.stock <= 0) return;
    dispatch({
      type: 'ADD_TO_CART',
      payload: { productId: product.id, quantity },
    });
    showToast({
      title: 'Added to bag',
      description: `${quantity} × ${product.name}`,
      variant: 'success',
    });
    if (buyNow) navigate('/cart');
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (reviewText.trim().length < 8) {
      setReviewErr('Please share at least a short sentence about the craft.');
      return;
    }
    setReviewErr('');
    dispatch({
      type: 'ADD_REVIEW',
      payload: {
        id: `rev-${Date.now()}`,
        productId: product.id,
        authorName: state.user.name || 'Collector',
        rating: reviewRating,
        date: 'Just now',
        text: reviewText.trim(),
        photo: reviewPhoto || undefined,
        verifiedPurchase: state.orders.some((o) =>
          o.items.some((i) => i.productId === product.id)
        ),
      },
    });
    setReviewText('');
    setReviewPhoto('');
    showToast({ title: 'Review published', variant: 'success' });
  };

  const handleQuestionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (questionText.trim().length < 6) {
      setQuestionErr('Please enter a specific question for the maker.');
      return;
    }
    setQuestionErr('');
    dispatch({
      type: 'ADD_QUESTION',
      payload: {
        id: `qa-${Date.now()}`,
        productId: product.id,
        question: questionText.trim(),
        askedBy: state.user.name || 'Guest Collector',
        date: 'Just now',
      },
    });
    setQuestionText('');
    showToast({
      title: 'Question sent to studio',
      description: `${artisan?.name || 'The artisan'} has been notified.`,
      variant: 'success',
    });
  };

  const handleReviewPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setReviewPhoto(reader.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-[#3B2A20]/65 dark:text-[#F3EAE0]/65 mb-6 flex items-center gap-2">
        <Link to="/" className="hover:text-[#C2643F]">Home</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/shop?category=${encodeURIComponent(product.category)}`} className="hover:text-[#C2643F]">
          {product.category}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-[#3B2A20] dark:text-[#F3EAE0] truncate">{product.name}</span>
      </nav>

      {/* Main Split: Sticky Media Left + Contiguous Purchase Module Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Photo Gallery / 360° View / Zoom */}
        <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              role="tablist"
              aria-label="Product media views"
              className="inline-flex rounded-lg p-1 bg-[#EFE6D7] dark:bg-[#241C17] border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'gallery'}
                onClick={() => setViewMode('gallery')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold craft-transition ${
                  viewMode === 'gallery'
                    ? 'bg-[#FBF7F0] dark:bg-[#1A1411] text-[#3B2A20] dark:text-[#F3EAE0] shadow-xs'
                    : 'text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 hover:text-[#3B2A20] dark:hover:text-[#F3EAE0]'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5 text-[#C2643F]" aria-hidden="true" />
                Photo Gallery
              </button>
              {product.model3d && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === '3d'}
                  onClick={() => setViewMode('3d')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold craft-transition ${
                    viewMode === '3d'
                      ? 'bg-[#FBF7F0] dark:bg-[#1A1411] text-[#3B2A20] dark:text-[#F3EAE0] shadow-xs'
                      : 'text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 hover:text-[#3B2A20] dark:hover:text-[#F3EAE0]'
                  }`}
                >
                  <Box className="w-3.5 h-3.5 text-[#C2643F]" aria-hidden="true" />
                  3D View
                </button>
              )}
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'zoom'}
                onClick={() => setViewMode('zoom')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold craft-transition ${
                  viewMode === 'zoom'
                    ? 'bg-[#FBF7F0] dark:bg-[#1A1411] text-[#3B2A20] dark:text-[#F3EAE0] shadow-xs'
                    : 'text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 hover:text-[#3B2A20] dark:hover:text-[#F3EAE0]'
                }`}
              >
                <ZoomIn className="w-3.5 h-3.5 text-[#C2643F]" aria-hidden="true" />
                Zoom
              </button>
            </div>

            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#FBF7F0] dark:bg-[#241C17] text-[#3B2A20] dark:text-[#F3EAE0] hover:border-[#C2643F] hover:text-[#C2643F] craft-transition"
            >
              <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
              Full Screen
            </button>
          </div>

          {viewMode === '3d' && product.model3d ? (
            <ModelViewer3D
              model3d={product.model3d}
              poster={product.images[selectedImageIdx] || product.image || product.images[0]}
              alt={product.imageAlt || `${product.name} from ${artisan?.city || 'India'}`}
            />
          ) : viewMode === 'zoom' ? (
            <div className="space-y-3">
              <div
                onPointerMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
                  const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
                  setZoomOrigin({ x, y });
                }}
                className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden border border-[#3B2A20]/12 dark:border-[#F6EFE3]/12 bg-[#EFE6D7] dark:bg-[#241C17] cursor-crosshair"
              >
                <div
                  className="w-full h-full transition-transform duration-150 ease-out"
                  style={{
                    transform: `scale(${zoomScale})`,
                    transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                  }}
                >
                  <CraftImage
                    src={product.images[selectedImageIdx] || product.image || product.images[0]}
                    alt={`${product.imageAlt || product.name} magnified craft texture`}
                    category={product.category}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="absolute top-3 left-3 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#FBF7F0]/90 dark:bg-[#1A1411]/90 text-xs font-semibold text-[#3B2A20] dark:text-[#F3EAE0] border border-[#3B2A20]/10 dark:border-[#F6EFE3]/15">
                  <ZoomIn className="w-3.5 h-3.5 text-[#C2643F]" aria-hidden="true" />
                  <span>{zoomScale.toFixed(1)}× Macro Loupe</span>
                </div>
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
                  <p className="text-[11px] font-medium text-[#3B2A20]/85 dark:text-[#F3EAE0]/85 bg-[#FBF7F0]/90 dark:bg-[#1A1411]/90 px-3 py-1 rounded-md border border-[#3B2A20]/10 dark:border-[#F6EFE3]/15 whitespace-nowrap">
                    Move cursor or touch to inspect craft grain
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] px-3.5 py-2.5">
                <span className="text-xs font-semibold text-[#3B2A20]/75 dark:text-[#F3EAE0]/75">
                  Magnification
                </span>
                <div className="flex items-center gap-1.5">
                  {[1.5, 2, 3].map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setZoomScale(level)}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold craft-transition ${
                        zoomScale === level
                          ? 'bg-[#C2643F] text-[#FBF7F0]'
                          : 'bg-[#F6EFE3] dark:bg-[#1A1411] text-[#3B2A20] dark:text-[#F3EAE0] hover:border-[#C2643F]'
                      }`}
                    >
                      {level}×
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setZoomOpen(true)}
                    className="ml-2 px-3 py-1 rounded-md text-xs font-semibold border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 hover:border-[#C2643F]"
                  >
                    Lightbox
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="relative group">
                <button
                  type="button"
                  onClick={() => setZoomOpen(true)}
                  aria-label="Open full-screen photo lightbox"
                  className="w-full aspect-[4/3] rounded-2xl overflow-hidden border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#EFE6D7] dark:bg-[#241C17] block cursor-zoom-in"
                >
                  <CraftImage
                    src={product.images[selectedImageIdx] || product.image || product.images[0]}
                    alt={product.imageAlt || `${product.name} from ${artisan?.city || 'India'}`}
                    category={product.category}
                    className="w-full h-full object-cover"
                  />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('zoom')}
                  aria-label="Inspect fine texture in zoom tab"
                  className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#FBF7F0]/90 dark:bg-[#1A1411]/90 text-[#3B2A20] dark:text-[#F3EAE0] border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 shadow-sm hover:text-[#C2643F] craft-transition"
                >
                  <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                  Inspect Zoom
                </button>
              </div>

              {/* Multi-photo thumbnails when product has multiple studio photos */}
              {product.images.length > 1 && (
                <div className="flex flex-wrap gap-2.5">
                  {product.images.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedImageIdx(idx)}
                      className={`w-20 aspect-[4/3] rounded-lg overflow-hidden border-2 craft-transition ${
                        selectedImageIdx === idx
                          ? 'border-[#C2643F]'
                          : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                    >
                      <CraftImage
                        src={img}
                        alt={`${product.name} photo ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}

              {product.model3d ? (
                <div className="flex items-center justify-between rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] px-3.5 py-2.5 text-xs">
                  <span className="text-[#3B2A20]/75 dark:text-[#F3EAE0]/75">
                    Interactive 3D craft model ready to inspect
                  </span>
                  <button
                    type="button"
                    onClick={() => setViewMode('3d')}
                    className="font-semibold text-[#C2643F] hover:underline"
                  >
                    Open 3D View →
                  </button>
                </div>
              ) : (
                <p className="text-xs text-[#3B2A20]/65 dark:text-[#F3EAE0]/65 px-1">
                  3D view coming soon.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Purchase Module + Craft Passport */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#3B2A20]/70 dark:text-[#F3EAE0]/70">
              <span>
                Handmade in {artisan?.city || 'India'} · {product.category}
              </span>
              <span className="flex items-center gap-1 text-[#6A8259] dark:text-[#9CB08B] font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                Verified Handmade
              </span>
            </div>

            <h1 className="mt-2 font-serif text-2xl sm:text-3xl font-bold leading-snug [text-wrap:balance]">
              {product.name}
            </h1>

            <div className="mt-3 flex flex-wrap items-baseline gap-3 tabular-nums">
              <span className="text-2xl font-bold text-[#3B2A20] dark:text-[#F3EAE0]">
                {formatINR(product.price)}
              </span>
              {product.originalPrice > product.price && (
                <span className="text-base line-through text-[#3B2A20]/45 dark:text-[#F3EAE0]/45">
                  {formatINR(product.originalPrice)}
                </span>
              )}
              <span className="text-xs text-[#6A8259] dark:text-[#9CB08B] font-semibold">
                {product.stock > 0
                  ? `${product.stock} pieces ready to dispatch`
                  : 'Currently out of stock'}
              </span>
            </div>

            <div className="mt-2 flex items-center gap-2 text-sm">
              <Star className="w-4 h-4 fill-[#C9A227] text-[#C9A227]" aria-hidden="true" />
              <span className="font-semibold tabular-nums">{product.rating.toFixed(1)}</span>
              <span className="text-[#3B2A20]/65 dark:text-[#F3EAE0]/65">
                ({product.reviewCount} collector reviews)
              </span>
            </div>
          </div>

          {/* Regional Language Toggle (EN / HI) */}
          <div className="rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-4">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#3B2A20]/65 dark:text-[#F3EAE0]/65 flex items-center gap-1.5">
                <Languages className="w-3.5 h-3.5 text-[#C2643F]" aria-hidden="true" />
                Craft Story &amp; Description
              </span>
              <div className="inline-flex rounded-md border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 overflow-hidden text-xs">
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'SET_LANGUAGE', payload: 'en' })}
                  className={`px-2.5 py-1 font-semibold ${
                    state.language === 'en'
                      ? 'bg-[#3B2A20] text-[#F6EFE3] dark:bg-[#C2643F]'
                      : 'text-[#3B2A20]/70 dark:text-[#F3EAE0]/70'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'SET_LANGUAGE', payload: 'hi' })}
                  className={`px-2.5 py-1 font-semibold ${
                    state.language === 'hi'
                      ? 'bg-[#3B2A20] text-[#F6EFE3] dark:bg-[#C2643F]'
                      : 'text-[#3B2A20]/70 dark:text-[#F3EAE0]/70'
                  }`}
                >
                  हिंदी
                </button>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-[#3B2A20]/85 dark:text-[#F3EAE0]/85">
              {state.language === 'hi' ? product.descriptionHi : product.description}
            </p>
          </div>

          {/* Quantity & Action Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-lg border border-[#3B2A20]/20 dark:border-[#F6EFE3]/20 bg-[#FBF7F0] dark:bg-[#241C17]">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-2.5 hover:text-[#C2643F]"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-10 text-center text-sm font-semibold tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))}
                className="p-2.5 hover:text-[#C2643F]"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleAddToCart(false)}
              disabled={product.stock <= 0}
              className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold bg-[#C2643F] text-[#FBF7F0] hover:bg-[#AA5332] disabled:opacity-50 craft-transition"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              Add to Cart
            </button>

            <button
              type="button"
              onClick={() => handleAddToCart(true)}
              disabled={product.stock <= 0}
              className="px-5 py-3 rounded-lg text-sm font-semibold bg-[#3B2A20] text-[#F6EFE3] dark:bg-[#F6EFE3] dark:text-[#1A1411] hover:opacity-90 disabled:opacity-50 craft-transition whitespace-nowrap shrink-0"
            >
              Buy Now
            </button>

            <button
              type="button"
              onClick={() => {
                dispatch({ type: 'TOGGLE_WISHLIST', payload: product.id });
                showToast({
                  title: isWishlisted ? 'Removed from wishlist' : 'Saved to wishlist',
                  description: product.name,
                });
              }}
              aria-label="Toggle wishlist"
              aria-pressed={isWishlisted}
              className="p-3 rounded-lg border border-[#3B2A20]/20 dark:border-[#F6EFE3]/20 hover:border-[#C2643F]"
            >
              <Heart
                className={`w-5 h-5 ${isWishlisted ? 'fill-[#C2643F] text-[#C2643F]' : ''}`}
              />
            </button>
          </div>

          {/* Materials, Dimensions, Care */}
          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 text-xs">
            <div>
              <dt className="font-semibold uppercase tracking-wider text-[#3B2A20]/65 dark:text-[#F3EAE0]/65">
                Materials
              </dt>
              <dd className="mt-1 text-sm text-[#3B2A20] dark:text-[#F3EAE0]">
                {product.materials.join(', ')}
              </dd>
            </div>
            <div>
              <dt className="font-semibold uppercase tracking-wider text-[#3B2A20]/65 dark:text-[#F3EAE0]/65">
                Dimensions
              </dt>
              <dd className="mt-1 text-sm text-[#3B2A20] dark:text-[#F3EAE0]">
                {product.dimensions}
              </dd>
            </div>
            <div>
              <dt className="font-semibold uppercase tracking-wider text-[#3B2A20]/65 dark:text-[#F3EAE0]/65">
                Care
              </dt>
              <dd className="mt-1 text-sm text-[#3B2A20] dark:text-[#F3EAE0]">
                {product.careInstructions}
              </dd>
            </div>
          </dl>

          {/* Artisan Mini-Profile */}
          {artisan && (
            <div className="rounded-xl border border-[#3B2A20]/12 dark:border-[#F6EFE3]/12 bg-[#FBF7F0] dark:bg-[#241C17] p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-12 h-12 rounded-full overflow-hidden shrink-0">
                  <CraftImage
                    src={artisan.photo}
                    alt={artisan.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-[#3B2A20]/65 dark:text-[#F3EAE0]/65">
                    Handcrafted by
                  </p>
                  <p className="font-serif text-base font-semibold truncate">
                    {artisan.name}
                  </p>
                  <p className="text-xs text-[#3B2A20]/70 dark:text-[#F3EAE0]/70">
                    {artisan.city}, {artisan.state} · {artisan.yearsOfExperience} yrs
                  </p>
                </div>
              </div>
              <Link
                to={`/artisan/${artisan.id}`}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-[#C2643F]/40 text-[#C2643F] hover:bg-[#C2643F]/10 whitespace-nowrap shrink-0"
              >
                Maker Profile
              </Link>
            </div>
          )}

          {/* Craft Passport + Hours-to-Value + Owner History Timeline */}
          <div className="rounded-2xl border border-[#C9A227]/45 bg-[#FBF7F0] dark:bg-[#241C17] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-[#C9A227]" aria-hidden="true" />
                <h2 className="font-serif text-lg font-bold">
                  Craft Passport &amp; Ownership History
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPassportOpen(true)}
                className="text-xs font-semibold text-[#C2643F] underline hover:no-underline"
              >
                View Authenticity Certificate
              </button>
            </div>

            {/* Hours-to-Value & Eco Score */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-[#F6EFE3] dark:bg-[#1A1411]">
                <p className="font-semibold flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#C2643F]" aria-hidden="true" />
                  Hours-to-Value Transparency
                </p>
                <p className="mt-1 text-[#3B2A20]/80 dark:text-[#F3EAE0]/80 tabular-nums">
                  <strong>{product.hoursOfWork} studio hours</strong> ·{' '}
                  <strong>{formatINR(artisanShareAmount)} ({product.artisanSharePercent}%)</strong> goes directly to{' '}
                  {product.ownerHistory.maker} ({formatINR(platformShareAmount)} packaging, insurance &amp; guild fee).
                </p>
                <div className="mt-2 h-2 rounded-full bg-[#3B2A20]/10 dark:bg-[#F6EFE3]/10 overflow-hidden">
                  <div
                    className="h-full bg-[#8A9A7B]"
                    style={{ width: `${product.artisanSharePercent}%` }}
                  />
                </div>
              </div>

              <div className="p-3 rounded-lg bg-[#F6EFE3] dark:bg-[#1A1411]">
                <p className="font-semibold flex items-center gap-1.5">
                  <Leaf className="w-3.5 h-3.5 text-[#6A8259]" aria-hidden="true" />
                  {ecoInfo.label}
                </p>
                <p className="mt-1 text-[#3B2A20]/80 dark:text-[#F3EAE0]/80">
                  {ecoInfo.summary}
                </p>
              </div>
            </div>

            {/* Maker & Current Seller */}
            <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs pt-1">
              <span>
                <strong>Maker:</strong> {product.ownerHistory.maker}
              </span>
              <span>
                <strong>Current Seller:</strong> {product.ownerHistory.currentSeller} ({product.ownerHistory.sellerType})
              </span>
            </div>

            {/* Timeline */}
            <ol className="space-y-2.5 border-l border-[#C9A227]/50 ml-2 pl-4 text-xs">
              {product.ownerHistory.timeline.map((evt, idx) => (
                <li key={idx} className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-[#C9A227]"
                  />
                  <div className="flex justify-between gap-2 font-semibold">
                    <span>{evt.title}</span>
                    <span className="font-mono text-[#3B2A20]/65 dark:text-[#F3EAE0]/65 shrink-0">
                      {evt.date}
                    </span>
                  </div>
                  <p className="text-[#3B2A20]/75 dark:text-[#F3EAE0]/75 mt-0.5">
                    {evt.actor} · {evt.location} — {evt.note}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      {/* Reviews & Q&A Split */}
      <section className="mt-14 pt-10 border-t border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Reviews */}
        <div className="lg:col-span-6 space-y-6">
          <h2 className="font-serif text-2xl font-bold">
            Collector Reviews ({productReviews.length})
          </h2>

          {productReviews.length === 0 ? (
            <p className="text-sm text-[#3B2A20]/70 dark:text-[#F3EAE0]/70">
              Be the first collector to review this piece.
            </p>
          ) : (
            <div className="space-y-4">
              {productReviews.map((rev) => (
                <article
                  key={rev.id}
                  className="rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm">{rev.authorName}</span>
                      {rev.verifiedPurchase && (
                        <span className="text-[11px] text-[#6A8259] dark:text-[#9CB08B] font-medium">
                          · Verified Purchase
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-[#3B2A20]/60 dark:text-[#F3EAE0]/60">
                      {rev.date}
                    </span>
                  </div>
                  <div className="flex items-center gap-0.5 mt-1">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="w-3.5 h-3.5 fill-[#C9A227] text-[#C9A227]" />
                    ))}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#3B2A20]/85 dark:text-[#F3EAE0]/85">
                    {rev.text}
                  </p>
                  {rev.photo && (
                    <div className="mt-3 w-28 aspect-[4/3] rounded-lg overflow-hidden border border-[#3B2A20]/10">
                      <CraftImage src={rev.photo} alt={`Customer photo by ${rev.authorName}`} />
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}

          {/* Write a Review */}
          <form
            onSubmit={handleReviewSubmit}
            className="rounded-xl border border-[#3B2A20]/12 dark:border-[#F6EFE3]/12 bg-[#FBF7F0] dark:bg-[#241C17] p-5 space-y-3"
          >
            <h3 className="font-serif text-base font-semibold">Write a Review</h3>
            <div className="flex items-center gap-3 text-sm">
              <label htmlFor="review-rating">Rating:</label>
              <select
                id="review-rating"
                value={reviewRating}
                onChange={(e) => setReviewRating(Number(e.target.value))}
                className="px-2.5 py-1 rounded-md border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>{n} Stars</option>
                ))}
              </select>
            </div>
            <textarea
              rows={3}
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="Share craftsmanship quality, packaging, or patina impressions…"
              className="w-full px-3 py-2 rounded-lg text-sm border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
            />
            <div>
              <label className="text-xs text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 block mb-1">
                Optional photo upload
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleReviewPhotoUpload}
                className="text-xs"
              />
            </div>
            {reviewErr && <p className="text-xs text-[#C2643F]">{reviewErr}</p>}
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#3B2A20] text-[#F6EFE3] dark:bg-[#C2643F]"
            >
              Submit Review
            </button>
          </form>
        </div>

        {/* Q&A */}
        <div className="lg:col-span-6 space-y-6">
          <h2 className="font-serif text-2xl font-bold flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-[#C2643F]" aria-hidden="true" />
            Questions &amp; Maker Answers ({productQuestions.length})
          </h2>

          {productQuestions.length === 0 ? (
            <p className="text-sm text-[#3B2A20]/70 dark:text-[#F3EAE0]/70">
              Ask the studio directly about custom sizing, pigments, or care.
            </p>
          ) : (
            <div className="space-y-4">
              {productQuestions.map((qa) => (
                <div
                  key={qa.id}
                  className="rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-4 space-y-2"
                >
                  <p className="text-sm font-semibold">Q: {qa.question}</p>
                  <p className="text-xs text-[#3B2A20]/60 dark:text-[#F3EAE0]/60">
                    Asked by {qa.askedBy} · {qa.date}
                  </p>
                  {qa.answer ? (
                    <div className="pt-2 border-t border-[#3B2A20]/8 dark:border-[#F6EFE3]/10 text-sm">
                      <span className="font-semibold text-[#6A8259] dark:text-[#9CB08B]">A: </span>
                      {qa.answer}
                      <p className="text-xs text-[#3B2A20]/60 dark:text-[#F3EAE0]/60 mt-1">
                        — {qa.answeredBy}
                      </p>
                    </div>
                  ) : (
                    <p className="text-xs italic text-[#C2643F]">
                      Awaiting studio response…
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          <form
            onSubmit={handleQuestionSubmit}
            className="rounded-xl border border-[#3B2A20]/12 dark:border-[#F6EFE3]/12 bg-[#FBF7F0] dark:bg-[#241C17] p-5 space-y-3"
          >
            <h3 className="font-serif text-base font-semibold">Ask the Maker</h3>
            <input
              type="text"
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder="Ask about dimensions, natural dyes, or dispatch timing…"
              className="w-full px-3 py-2 rounded-lg text-sm border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
            />
            {questionErr && <p className="text-xs text-[#C2643F]">{questionErr}</p>}
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#C2643F] text-[#FBF7F0]"
            >
              Post Question
            </button>
          </form>
        </div>
      </section>

      {/* Customers Who Bought This Also Bought (Top 6 Co-purchase) */}
      <section className="mt-14 pt-10 border-t border-[#3B2A20]/10 dark:border-[#F6EFE3]/10">
        <h2 className="font-serif text-2xl font-bold mb-1">
          Customers Who Bought This Also Bought
        </h2>
        <p className="text-sm text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 mb-6">
          Derived from collector order pairings across our craft guilds
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {coPurchased.map(({ product: p, reason }) => (
            <ProductCard
              key={p.id}
              product={p}
              artisan={artisanMap.get(p.artisanId)}
              explanation={reason}
            />
          ))}
        </div>
      </section>

      {/* You May Also Like (Personalized Engine) */}
      <section className="mt-14 pt-10 border-t border-[#3B2A20]/10 dark:border-[#F6EFE3]/10">
        <h2 className="font-serif text-2xl font-bold mb-1">You May Also Like</h2>
        <p className="text-sm text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 mb-6">
          Tailored to your saved pieces, location, and emerging studio discoveries
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {mayAlsoLike.map(({ product: p, reason }) => (
            <ProductCard
              key={p.id}
              product={p}
              artisan={artisanMap.get(p.artisanId)}
              explanation={reason}
            />
          ))}
        </div>
      </section>

      {/* Recently Viewed */}
      {recentlyViewedProducts.length > 0 && (
        <section className="mt-14 pt-10 border-t border-[#3B2A20]/10 dark:border-[#F6EFE3]/10">
          <h2 className="font-serif text-2xl font-bold mb-6">Recently Viewed</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recentlyViewedProducts.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                artisan={artisanMap.get(p.artisanId)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Full-Screen Photo Lightbox */}
      {zoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Full-screen zoomed product photograph"
          onClick={(e) => {
            if (e.target === e.currentTarget) setZoomOpen(false);
          }}
          className="fixed inset-0 z-50 bg-[#1A1411]/95 flex flex-col items-center justify-center p-4 sm:p-8"
        >
          <div className="w-full max-w-6xl flex items-center justify-between text-[#F6EFE3] mb-3">
            <p className="text-sm font-serif truncate pr-4">
              {product.name} — High-Resolution Detail
            </p>
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              aria-label="Close full-screen lightbox"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FBF7F0] text-[#3B2A20] text-xs font-semibold hover:bg-[#EFE6D7]"
            >
              <X className="w-4 h-4" />
              Close
            </button>
          </div>
          <div className="flex-1 w-full max-w-6xl flex items-center justify-center overflow-hidden rounded-xl">
            <CraftImage
              src={product.images[selectedImageIdx] || product.image || product.images[0]}
              alt={`${product.imageAlt || product.name} full-screen detail`}
              category={product.category}
              className="max-w-full max-h-[82vh] object-contain rounded-xl"
            />
          </div>
          {product.images.length > 1 && (
            <div className="mt-4 flex gap-2.5">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`w-16 aspect-[4/3] rounded-md overflow-hidden border-2 ${
                    selectedImageIdx === idx
                      ? 'border-[#C2643F]'
                      : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <CraftImage
                    src={img}
                    alt={`${product.name} view ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Craft Passport Certificate Modal */}
      <CraftPassportModal
        isOpen={passportOpen}
        onClose={() => setPassportOpen(false)}
        product={product}
        artisan={artisan}
      />
    </div>
  );
}
