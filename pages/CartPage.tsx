import { useMemo, useState } from 'react';
import {
  ArrowRight,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { CraftImage } from '../components/CraftImage';
import { useAppContext } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { getAddressStatusLabel } from '../hooks/useUserLocation.js';
import { getPartnerShops } from '../services/marketplaceService.js';
import { isValidIndianPincode } from '../services/geoService.js';
import { calculateHaversineKm, formatDistanceKm } from '../utils/distance.js';
import { calculateGst, formatINR } from '../utils/formatters';

/**
 * Shopping bag with quantity steppers, item removal, coupon validation (CRAFT10),
 * 5% GST summary, nearby workshop pickup selector, and validated shipping address form.
 */
export function CartPage() {
  useDocumentTitle('Your Shopping Bag', 'Review your handcrafted pieces, apply coupons, choose studio pickup or delivery.');

  const { state, dispatch, showToast } = useAppContext();
  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState(state.appliedCouponCode || '');
  const [couponError, setCouponError] = useState('');

  // Shipping address form state (pre-filled from saved default address or detected location + 8 address fields)
  const defaultAddr =
    state.user.addresses.find((a) => a.isDefault) || state.user.addresses[0];
  const detectedStatus = getAddressStatusLabel(state.userLocation);

  const [fullName, setFullName] = useState(
    state.user.isAuthenticated ? defaultAddr?.fullName || state.user.name : ''
  );
  const [phone, setPhone] = useState(
    state.user.isAuthenticated ? defaultAddr?.phone || state.user.phone : ''
  );
  const [houseNumber, setHouseNumber] = useState(
    defaultAddr?.houseNumber || state.userAddressDetails.houseNumber || ''
  );
  const [buildingName, setBuildingName] = useState(
    defaultAddr?.buildingName || state.userAddressDetails.buildingName || ''
  );
  const [road, setRoad] = useState(
    defaultAddr?.road || state.userAddressDetails.road || state.userLocation.road || ''
  );
  const [area, setArea] = useState(
    defaultAddr?.area ||
      state.userAddressDetails.area ||
      state.userLocation.neighbourhood ||
      state.userLocation.locality ||
      ''
  );
  const [landmark, setLandmark] = useState(
    defaultAddr?.landmark || state.userAddressDetails.landmark || ''
  );
  const [city, setCity] = useState(
    defaultAddr?.city ||
      state.userAddressDetails.city ||
      state.userLocation.city ||
      (state.user.isAuthenticated ? state.user.city : '') ||
      ''
  );
  const [stateName, setStateName] = useState(
    defaultAddr?.state || state.userAddressDetails.state || state.userLocation.state || ''
  );
  const [pincode, setPincode] = useState(
    defaultAddr?.pincode ||
      state.userAddressDetails.pincode ||
      state.userLocation.postcode ||
      ''
  );
  const [selectedLat, setSelectedLat] = useState<number | null>(
    defaultAddr?.lat ?? state.userLocation.lat ?? null
  );
  const [selectedLng, setSelectedLng] = useState<number | null>(
    defaultAddr?.lng ?? state.userLocation.lng ?? null
  );
  const [selectedAccuracy, setSelectedAccuracy] = useState<number | null>(
    defaultAddr?.accuracy ?? state.userLocation.accuracy ?? null
  );
  const [selectedStatus, setSelectedStatus] = useState<string | undefined>(
    defaultAddr?.addressStatus || detectedStatus || undefined
  );
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const cartLines = useMemo(() => {
    return state.cart
      .map((item) => {
        const product = state.products.find((p) => p.id === item.productId);
        if (!product) return null;
        const artisan = state.artisans.find((a) => a.id === product.artisanId);
        return { item, product, artisan };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [state.cart, state.products, state.artisans]);

  const approvedShops = useMemo(() => {
    return state.artisans
      .filter((a) => a.approvalStatus === 'approved')
      .map((a) => {
        const dist =
          state.userLocation.lat !== null && state.userLocation.lng !== null
            ? calculateHaversineKm(
                state.userLocation.lat,
                state.userLocation.lng,
                a.latitude,
                a.longitude
              )
            : null;
        return { artisan: a, dist };
      })
      .sort((x, y) => (x.dist ?? 9999) - (y.dist ?? 9999));
  }, [state.artisans, state.userLocation]);

  const subtotal = cartLines.reduce(
    (sum, line) => sum + line.product.price * line.item.quantity,
    0
  );

  const activeCoupon = state.coupons.find(
    (c) =>
      c.active &&
      state.appliedCouponCode &&
      c.code.toUpperCase() === state.appliedCouponCode.toUpperCase()
  );

  const discount =
    activeCoupon && subtotal >= activeCoupon.minOrder
      ? Math.round((subtotal * activeCoupon.discountPercent) / 100)
      : 0;

  const allPickup =
    cartLines.length > 0 &&
    cartLines.every((l) => Boolean(l.item.pickupShopArtisanId));

  const shipping =
    subtotal === 0 || allPickup || subtotal >= 2500 ? 0 : 150;

  const taxable = Math.max(0, subtotal - discount);
  const gst = calculateGst(taxable, 5);
  const total = taxable + gst + shipping;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      dispatch({ type: 'APPLY_COUPON', payload: null });
      setCouponError('');
      return;
    }
    const found = state.coupons.find(
      (c) => c.active && c.code.toUpperCase() === code
    );
    if (!found) {
      setCouponError('Invalid or expired code. Try CRAFT10.');
      return;
    }
    if (subtotal < found.minOrder) {
      setCouponError(`Minimum order of ${formatINR(found.minOrder)} required for ${found.code}.`);
      return;
    }
    setCouponError('');
    dispatch({ type: 'APPLY_COUPON', payload: found.code });
    showToast({
      title: `Coupon ${found.code} applied`,
      description: `${found.discountPercent}% discount activated.`,
      variant: 'success',
    });
  };

  const handleProceedToCheckout = () => {
    const errors: Record<string, string> = {};
    if (!fullName.trim()) errors.fullName = 'Recipient name is required.';
    if (!/^[+\d\s-]{8,15}$/.test(phone.trim()))
      errors.phone = 'Enter a valid Indian phone number.';
    if (!allPickup) {
      if (!houseNumber.trim())
        errors.houseNumber = 'Enter your house or flat number for exact delivery.';
      if (!city.trim()) errors.city = 'City is required.';
      if (!stateName.trim()) errors.stateName = 'State is required.';
      if (!isValidIndianPincode(pincode))
        errors.pincode = 'Enter a valid 6-digit PIN code starting with 1 to 9.';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      showToast({
        title: 'Please check shipping details',
        description:
          errors.houseNumber || 'Complete the highlighted delivery fields.',
        variant: 'warning',
      });
      return;
    }

    const composedStreet = [
      houseNumber.trim(),
      buildingName.trim(),
      road.trim(),
      area.trim(),
      landmark.trim() ? `Near ${landmark.trim()}` : '',
    ]
      .filter(Boolean)
      .join(', ');

    setFormErrors({});
    navigate('/checkout', {
      state: {
        shippingAddress: {
          fullName: fullName.trim(),
          phone: phone.trim(),
          houseNumber: houseNumber.trim(),
          buildingName: buildingName.trim(),
          road: road.trim(),
          area: area.trim(),
          landmark: landmark.trim(),
          street: composedStreet || 'Studio Local Pickup',
          city: city.trim() || 'Local Studio',
          state: stateName.trim() || 'India',
          pincode: pincode.trim() || '000000',
          lat: selectedLat,
          lng: selectedLng,
          accuracy: selectedAccuracy,
          addressStatus: selectedStatus,
        },
        pickupShopName: allPickup
          ? approvedShops.find(
              (s) => s.artisan.id === cartLines[0]?.item.pickupShopArtisanId
            )?.artisan.partnerShopName
          : undefined,
      },
    });
  };

  const selectedPickupShop = useMemo(
    () =>
      state.selectedPickupShopId
        ? getPartnerShops().find((s) => s.id === state.selectedPickupShopId)
        : undefined,
    [state.selectedPickupShopId]
  );

  if (cartLines.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 mx-auto rounded-full bg-[#EFE6D7] dark:bg-[#241C17] flex items-center justify-center mb-4">
          <ShoppingBag className="w-7 h-7 text-[#C2643F]" aria-hidden="true" />
        </div>
        <h1 className="font-serif text-3xl font-bold">Your craft bag is empty</h1>
        <p className="text-sm text-[#3B2A20]/75 dark:text-[#F3EAE0]/75 mt-2 max-w-md mx-auto">
          Explore handmade pottery, handloom textiles, wood carvings, and jewelry directly from verified Indian studios.
        </p>
        <Link
          to="/shop"
          className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold bg-[#C2643F] text-[#FBF7F0] hover:bg-[#AA5332]"
        >
          Browse Marketplace
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="font-serif text-3xl font-bold mb-6">Your Craft Bag</h1>

      {selectedPickupShop && (
        <div className="mb-6 rounded-xl border border-[#8A9A7B]/45 bg-[#FBF7F0] dark:bg-[#241C17] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#6A8259] shrink-0" aria-hidden="true" />
            <span>
              Preferred pickup shop: <strong>{selectedPickupShop.name}</strong> ({selectedPickupShop.city} · {selectedPickupShop.openingHours})
            </span>
          </div>
          <div className="flex items-center gap-2">
            {!allPickup && selectedPickupShop.artisanId && (
              <button
                type="button"
                onClick={() => {
                  cartLines.forEach(({ item }) => {
                    dispatch({
                      type: 'SET_CART_PICKUP',
                      payload: {
                        productId: item.productId,
                        pickupShopArtisanId: selectedPickupShop.artisanId!,
                      },
                    });
                  });
                }}
                className="font-semibold text-[#6A8259] dark:text-[#9CB08B] hover:underline"
              >
                Apply to all bag items
              </button>
            )}
            <button
              type="button"
              onClick={() => dispatch({ type: 'SET_SELECTED_PICKUP_SHOP', payload: null })}
              className="text-[#3B2A20]/65 dark:text-[#F3EAE0]/65 hover:text-[#C2643F]"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Items + Address */}
        <div className="lg:col-span-8 space-y-6">
          <div className="rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] divide-y divide-[#3B2A20]/10 dark:divide-[#F6EFE3]/10">
            {cartLines.map(({ item, product, artisan }) => (
              <div key={product.id} className="p-4 sm:p-5 flex flex-col sm:flex-row gap-4">
                <Link
                  to={`/product/${product.id}`}
                  className="w-full sm:w-32 aspect-[4/3] rounded-lg overflow-hidden shrink-0 bg-[#EFE6D7]"
                >
                  <CraftImage
                    src={product.image || product.images[0]}
                    alt={product.imageAlt || `${product.name} from ${artisan?.city || 'India'}`}
                    category={product.category}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#3B2A20]/65 dark:text-[#F3EAE0]/65">
                        {product.category} · {artisan?.name} ({artisan?.city})
                      </p>
                      <Link
                        to={`/product/${product.id}`}
                        className="font-serif text-base font-semibold hover:text-[#C2643F]"
                      >
                        {product.name}
                      </Link>
                    </div>
                    <p className="font-semibold tabular-nums shrink-0">
                      {formatINR(product.price * item.quantity)}
                    </p>
                  </div>

                  {/* Pick up here option for nearby shops */}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <div className="inline-flex items-center rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${product.name}`}
                          onClick={() =>
                            dispatch({
                              type: 'UPDATE_CART_QTY',
                              payload: { productId: product.id, quantity: item.quantity - 1 },
                            })
                          }
                          className="p-1.5 hover:text-[#C2643F]"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${product.name}`}
                          onClick={() =>
                            dispatch({
                              type: 'UPDATE_CART_QTY',
                              payload: {
                                productId: product.id,
                                quantity: Math.min(product.stock, item.quantity + 1),
                              },
                            })
                          }
                          className="p-1.5 hover:text-[#C2643F]"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          dispatch({ type: 'REMOVE_FROM_CART', payload: product.id });
                          showToast({ title: 'Removed from bag', description: product.name });
                        }}
                        aria-label={`Remove ${product.name}`}
                        className="inline-flex items-center gap-1 text-xs text-[#C2643F] hover:underline ml-2"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs">
                      <MapPin className="w-3.5 h-3.5 text-[#6A8259]" aria-hidden="true" />
                      <label htmlFor={`pickup-${product.id}`} className="sr-only">
                        Delivery or pickup option
                      </label>
                      <select
                        id={`pickup-${product.id}`}
                        value={item.pickupShopArtisanId || ''}
                        onChange={(e) =>
                          dispatch({
                            type: 'SET_CART_PICKUP',
                            payload: {
                              productId: product.id,
                              pickupShopArtisanId: e.target.value || undefined,
                            },
                          })
                        }
                        className="px-2.5 py-1.5 rounded-md border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411] max-w-[230px]"
                      >
                        <option value="">Ship to my address</option>
                        {approvedShops.slice(0, 5).map(({ artisan: shop, dist }) => (
                          <option key={shop.id} value={shop.id}>
                            Pick up: {shop.partnerShopName}
                            {dist !== null ? ` (${formatDistanceKm(dist)})` : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Shipping Address Form */}
          <section className="rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif text-xl font-bold">
                {allPickup ? 'Studio Pickup Contact' : 'Delivery Address'}
              </h2>
              <div className="flex flex-wrap gap-2">
                {!allPickup && state.userLocation.lat !== null && state.userLocation.lng !== null && (
                  <button
                    type="button"
                    onClick={() => {
                      setHouseNumber(state.userAddressDetails.houseNumber || '');
                      setBuildingName(state.userAddressDetails.buildingName || '');
                      setRoad(state.userAddressDetails.road || state.userLocation.road || '');
                      setArea(
                        state.userAddressDetails.area ||
                          state.userLocation.neighbourhood ||
                          state.userLocation.locality ||
                          ''
                      );
                      setLandmark(state.userAddressDetails.landmark || '');
                      setCity(state.userAddressDetails.city || state.userLocation.city || '');
                      setStateName(state.userAddressDetails.state || state.userLocation.state || '');
                      setPincode(
                        state.userAddressDetails.pincode || state.userLocation.postcode || ''
                      );
                      setSelectedLat(state.userLocation.lat);
                      setSelectedLng(state.userLocation.lng);
                      setSelectedAccuracy(state.userLocation.accuracy);
                      setSelectedStatus(getAddressStatusLabel(state.userLocation) || undefined);
                      setFormErrors({});
                    }}
                    className="px-2.5 py-1 rounded-md text-xs font-medium border border-[#8A9A7B]/45 text-[#475E38] dark:text-[#A9C296] hover:border-[#C2643F]"
                  >
                    Use detected location
                  </button>
                )}
                {state.user.addresses.length > 0 && !allPickup && (
                  <>
                    {state.user.addresses.map((addr) => (
                      <button
                        key={addr.id}
                        type="button"
                        onClick={() => {
                          setFullName(addr.fullName);
                          setPhone(addr.phone);
                          setHouseNumber(addr.houseNumber || addr.street || '');
                          setBuildingName(addr.buildingName || '');
                          setRoad(addr.road || '');
                          setArea(addr.area || '');
                          setLandmark(addr.landmark || '');
                          setCity(addr.city);
                          setStateName(addr.state);
                          setPincode(addr.pincode);
                          setSelectedLat(addr.lat ?? null);
                          setSelectedLng(addr.lng ?? null);
                          setSelectedAccuracy(addr.accuracy ?? null);
                          setSelectedStatus(addr.addressStatus);
                          setFormErrors({});
                        }}
                        className="px-2.5 py-1 rounded-md text-xs border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 hover:border-[#C2643F]"
                      >
                        Use {addr.label} ({addr.city})
                      </button>
                    ))}
                  </>
                )}
              </div>
            </div>

            {!allPickup && (selectedStatus || (selectedLat !== null && selectedLng !== null)) && (
              <div className="rounded-lg border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#F6EFE3] dark:bg-[#1A1411] px-3.5 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2">
                {selectedStatus && (
                  <span className="font-semibold text-[#3B2A20] dark:text-[#F3EAE0]">
                    {selectedStatus}
                  </span>
                )}
                {selectedLat !== null && selectedLng !== null && (
                  <span className="font-mono text-[11px] text-[#3B2A20]/75 dark:text-[#F3EAE0]/75">
                    {selectedLat.toFixed(6)}, {selectedLng.toFixed(6)}
                    {selectedAccuracy !== null && selectedAccuracy !== undefined
                      ? ` · ±${selectedAccuracy} m`
                      : ''}
                  </span>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <label htmlFor="cart-fullname" className="block text-xs font-semibold mb-1">
                  Full Name *
                </label>
                <input
                  id="cart-fullname"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
                />
                {formErrors.fullName && (
                  <p className="text-xs text-[#C2643F] mt-1">{formErrors.fullName}</p>
                )}
              </div>

              <div>
                <label htmlFor="cart-phone" className="block text-xs font-semibold mb-1">
                  Phone Number *
                </label>
                <input
                  id="cart-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
                />
                {formErrors.phone && (
                  <p className="text-xs text-[#C2643F] mt-1">{formErrors.phone}</p>
                )}
              </div>

              {!allPickup && (
                <>
                  <div>
                    <label htmlFor="cart-house" className="block text-xs font-semibold mb-1">
                      House or flat number *
                    </label>
                    <input
                      id="cart-house"
                      type="text"
                      value={houseNumber}
                      onChange={(e) => {
                        setHouseNumber(e.target.value);
                        if (formErrors.houseNumber) {
                          setFormErrors((prev) => ({ ...prev, houseNumber: '' }));
                        }
                      }}
                      placeholder="e.g. Flat 302 / 14B"
                      className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
                    />
                    {formErrors.houseNumber && (
                      <p className="text-xs text-[#C2643F] mt-1">{formErrors.houseNumber}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="cart-building" className="block text-xs font-semibold mb-1">
                      Building or society name
                    </label>
                    <input
                      id="cart-building"
                      type="text"
                      value={buildingName}
                      onChange={(e) => setBuildingName(e.target.value)}
                      placeholder="e.g. Banyan Residency"
                      className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
                    />
                  </div>

                  <div>
                    <label htmlFor="cart-road" className="block text-xs font-semibold mb-1">
                      Road
                    </label>
                    <input
                      id="cart-road"
                      type="text"
                      value={road}
                      onChange={(e) => setRoad(e.target.value)}
                      placeholder="e.g. Johari Bazaar Road"
                      className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
                    />
                  </div>

                  <div>
                    <label htmlFor="cart-area" className="block text-xs font-semibold mb-1">
                      Area
                    </label>
                    <input
                      id="cart-area"
                      type="text"
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      placeholder="e.g. Bapu Nagar"
                      className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
                    />
                  </div>

                  <div>
                    <label htmlFor="cart-landmark" className="block text-xs font-semibold mb-1">
                      Landmark
                    </label>
                    <input
                      id="cart-landmark"
                      type="text"
                      value={landmark}
                      onChange={(e) => setLandmark(e.target.value)}
                      placeholder="e.g. Near Craft Museum Gate"
                      className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
                    />
                  </div>

                  <div>
                    <label htmlFor="cart-city" className="block text-xs font-semibold mb-1">
                      City *
                    </label>
                    <input
                      id="cart-city"
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
                    />
                    {formErrors.city && (
                      <p className="text-xs text-[#C2643F] mt-1">{formErrors.city}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="cart-state" className="block text-xs font-semibold mb-1">
                      State *
                    </label>
                    <input
                      id="cart-state"
                      type="text"
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
                    />
                    {formErrors.stateName && (
                      <p className="text-xs text-[#C2643F] mt-1">{formErrors.stateName}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="cart-pincode" className="block text-xs font-semibold mb-1">
                      6-Digit PIN Code *
                    </label>
                    <input
                      id="cart-pincode"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                      className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411] font-mono"
                    />
                    {formErrors.pincode && (
                      <p className="text-xs text-[#C2643F] mt-1">{formErrors.pincode}</p>
                    )}
                  </div>
                </>
              )}
            </div>
          </section>
        </div>

        {/* Right: Order Summary & Coupon */}
        <aside className="lg:col-span-4 rounded-xl border border-[#3B2A20]/12 dark:border-[#F6EFE3]/12 bg-[#FBF7F0] dark:bg-[#241C17] p-6 space-y-5 lg:sticky lg:top-24">
          <h2 className="font-serif text-xl font-bold">Order Summary</h2>

          {/* Coupon Form */}
          <form onSubmit={handleApplyCoupon} className="space-y-1.5">
            <label htmlFor="coupon-input" className="text-xs font-semibold flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-[#C2643F]" aria-hidden="true" />
              Discount Code (Try CRAFT10)
            </label>
            <div className="flex gap-2">
              <input
                id="coupon-input"
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="CRAFT10"
                className="flex-1 min-w-0 px-3 py-2 rounded-lg text-sm font-mono uppercase border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#3B2A20] text-[#F6EFE3] dark:bg-[#C2643F] whitespace-nowrap shrink-0"
              >
                Apply
              </button>
            </div>
            {couponError && <p className="text-xs text-[#C2643F]">{couponError}</p>}
            {activeCoupon && (
              <p className="text-xs text-[#6A8259] dark:text-[#9CB08B] font-medium">
                {activeCoupon.code} applied ({activeCoupon.discountPercent}% off)
              </p>
            )}
          </form>

          <dl className="space-y-2.5 pt-4 border-t border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 text-sm tabular-nums">
            <div className="flex justify-between">
              <dt className="text-[#3B2A20]/75 dark:text-[#F3EAE0]/75">Subtotal</dt>
              <dd className="font-medium">{formatINR(subtotal)}</dd>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-[#6A8259] dark:text-[#9CB08B]">
                <dt>Discount ({activeCoupon?.code})</dt>
                <dd className="font-medium">−{formatINR(discount)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-[#3B2A20]/75 dark:text-[#F3EAE0]/75">
                {allPickup ? 'Studio Pickup' : 'Insured Shipping'}
              </dt>
              <dd className="font-medium">
                {shipping === 0 ? 'Complimentary' : formatINR(shipping)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#3B2A20]/75 dark:text-[#F3EAE0]/75">GST (5% Handicraft Tax)</dt>
              <dd className="font-medium">{formatINR(gst)}</dd>
            </div>
            <div className="flex justify-between pt-3 border-t border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 text-base font-bold">
              <dt>Total</dt>
              <dd>{formatINR(total)}</dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={handleProceedToCheckout}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold bg-[#C2643F] text-[#FBF7F0] hover:bg-[#AA5332] craft-transition"
          >
            Proceed to Checkout
            <ArrowRight className="w-4 h-4" />
          </button>
          <p className="text-[11px] text-center text-[#3B2A20]/65 dark:text-[#F3EAE0]/65">
            Every Kaladarshan order ships with a signed Craft Passport
          </p>
        </aside>
      </div>
    </div>
  );
}
