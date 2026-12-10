import { useMemo, useState } from 'react';
import {
  Banknote,
  CheckCircle2,
  CreditCard,
  Loader2,
  Smartphone,
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { getAddressStatusLabel } from '../hooks/useUserLocation.js';
import { emit } from '../services/realtime.js';
import { Order } from '../types';
import { calculateGst, formatINR } from '../utils/formatters';

interface CheckoutLocationState {
  shippingAddress?: Order['shippingAddress'];
  pickupShopName?: string;
}

/**
 * Checkout flow supporting Card, UPI, and Cash on Delivery with validation,
 * payment processing animation, and order confirmation receipt.
 */
export function CheckoutPage() {
  useDocumentTitle('Checkout', 'Complete your handcrafted order securely.');

  const { state, dispatch, showToast } = useAppContext();
  const routerLoc = useLocation();
  const locState = (routerLoc.state || {}) as CheckoutLocationState;

  const defaultAddr =
    state.user.addresses.find((a) => a.isDefault) || state.user.addresses[0];

  const detectedStreet = [
    state.userAddressDetails.houseNumber,
    state.userAddressDetails.buildingName,
    state.userAddressDetails.road || state.userLocation.road,
    state.userAddressDetails.area ||
      state.userLocation.neighbourhood ||
      state.userLocation.locality,
    state.userAddressDetails.landmark ? `Near ${state.userAddressDetails.landmark}` : '',
  ]
    .filter(Boolean)
    .join(', ');

  const detectedStatus = getAddressStatusLabel(state.userLocation);

  const shippingAddress = locState.shippingAddress || {
    fullName: state.user.isAuthenticated
      ? defaultAddr?.fullName || state.user.name
      : 'Guest Collector',
    phone: state.user.isAuthenticated
      ? defaultAddr?.phone || state.user.phone
      : '+91 98000 00000',
    houseNumber:
      defaultAddr?.houseNumber || state.userAddressDetails.houseNumber || '',
    buildingName:
      defaultAddr?.buildingName || state.userAddressDetails.buildingName || '',
    road:
      defaultAddr?.road ||
      state.userAddressDetails.road ||
      state.userLocation.road ||
      '',
    area:
      defaultAddr?.area ||
      state.userAddressDetails.area ||
      state.userLocation.neighbourhood ||
      state.userLocation.locality ||
      '',
    landmark:
      defaultAddr?.landmark || state.userAddressDetails.landmark || '',
    street:
      defaultAddr?.street ||
      detectedStreet ||
      'Delivery address to be confirmed',
    city:
      defaultAddr?.city ||
      state.userAddressDetails.city ||
      state.userLocation.city ||
      (state.user.isAuthenticated ? state.user.city : '') ||
      '',
    state:
      defaultAddr?.state ||
      state.userAddressDetails.state ||
      state.userLocation.state ||
      '',
    pincode:
      defaultAddr?.pincode ||
      state.userAddressDetails.pincode ||
      state.userLocation.postcode ||
      '',
    lat: defaultAddr?.lat ?? state.userLocation.lat ?? null,
    lng: defaultAddr?.lng ?? state.userLocation.lng ?? null,
    accuracy: defaultAddr?.accuracy ?? state.userLocation.accuracy ?? null,
    addressStatus:
      defaultAddr?.addressStatus || detectedStatus || undefined,
  };

  const formattedAddressParts = [
    shippingAddress.houseNumber,
    shippingAddress.buildingName,
    shippingAddress.road,
    shippingAddress.area,
    shippingAddress.landmark ? `Near ${shippingAddress.landmark}` : '',
  ].filter(Boolean);
  const fullStreetDisplay =
    formattedAddressParts.length > 0
      ? formattedAddressParts.join(', ')
      : shippingAddress.street;

  const [paymentMethod, setPaymentMethod] = useState<'Card' | 'UPI' | 'Cash on Delivery'>('UPI');
  const [upiId, setUpiId] = useState(
    state.user.isAuthenticated ? 'aditi.rao@okicici' : ''
  );
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const cartLines = useMemo(() => {
    return state.cart
      .map((item) => {
        const product = state.products.find((p) => p.id === item.productId);
        return product ? { item, product } : null;
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [state.cart, state.products]);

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
  const shipping = subtotal === 0 || allPickup || subtotal >= 2500 ? 0 : 150;
  const taxable = Math.max(0, subtotal - discount);
  const gst = calculateGst(taxable, 5);
  const total = taxable + gst + shipping;

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    if (cartLines.length === 0) return;

    if (paymentMethod === 'UPI' && !/^[\w.-]+@[\w.-]+$/.test(upiId.trim())) {
      setError('Enter a valid UPI ID (for example, name@okicici).');
      return;
    }
    if (paymentMethod === 'Card') {
      const clean = cardNumber.replace(/\s+/g, '');
      if (!/^\d{12,19}$/.test(clean)) {
        setError('Enter a valid 16-digit card number.');
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry.trim())) {
        setError('Enter expiry in MM/YY format.');
        return;
      }
      if (!/^\d{3,4}$/.test(cardCvv.trim())) {
        setError('Enter a 3 or 4 digit CVV.');
        return;
      }
    }

    setError('');
    setProcessing(true);

    window.setTimeout(() => {
      const orderNum = `AC-2026-${Math.floor(5000 + Math.random() * 4999)}`;
      const deliveryDate = new Date();
      deliveryDate.setDate(deliveryDate.getDate() + 6);
      const expectedDelivery = deliveryDate.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });

      const newOrder: Order = {
        id: orderNum,
        createdAt: new Date().toISOString(),
        expectedDelivery,
        items: cartLines.map(({ item, product }) => ({
          productId: product.id,
          productName: product.name,
          productImage: product.image || product.images[0],
          artisanId: product.artisanId,
          price: product.price,
          quantity: item.quantity,
        })),
        subtotal,
        shipping,
        gst,
        discount,
        total,
        couponCode: activeCoupon?.code,
        paymentMethod,
        shippingAddress,
        pickupShopName: locState.pickupShopName,
        status: 'Placed',
        trackingNumber: `IND-AC-${Math.floor(100000 + Math.random() * 899999)}`,
      };

      dispatch({ type: 'PLACE_ORDER', payload: newOrder });
      setProcessing(false);
      setConfirmedOrder(newOrder);
      emit({
        type: 'order_placed',
        title: `Order ${orderNum} placed`,
        message: `${newOrder.items.length} ${newOrder.items.length === 1 ? 'piece' : 'pieces'} ordered · Expected delivery ${expectedDelivery}.`,
        link: '/orders',
        orderId: orderNum,
      });
    }, 1300);
  };

  if (confirmedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="rounded-2xl border border-[#8A9A7B]/40 bg-[#FBF7F0] dark:bg-[#241C17] p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[#8A9A7B]/20 text-[#6A8259] dark:text-[#9CB08B] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div>
              <p className="text-xs font-mono text-[#6A8259] dark:text-[#9CB08B] uppercase">
                Kaladarshan Order Confirmed
              </p>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold">
                Thank you, {confirmedOrder.shippingAddress.fullName}
              </h1>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-[#F6EFE3] dark:bg-[#1A1411] text-sm">
            <div>
              <p className="text-xs text-[#3B2A20]/65 dark:text-[#F3EAE0]/65">Order Number</p>
              <p className="font-mono font-semibold mt-0.5">{confirmedOrder.id}</p>
            </div>
            <div>
              <p className="text-xs text-[#3B2A20]/65 dark:text-[#F3EAE0]/65">Expected Delivery</p>
              <p className="font-semibold mt-0.5">{confirmedOrder.expectedDelivery}</p>
            </div>
            <div>
              <p className="text-xs text-[#3B2A20]/65 dark:text-[#F3EAE0]/65">Payment</p>
              <p className="font-semibold mt-0.5">
                {confirmedOrder.paymentMethod} · {formatINR(confirmedOrder.total)}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#F6EFE3] dark:bg-[#1A1411] text-xs space-y-1">
            <p className="font-semibold text-[#3B2A20] dark:text-[#F3EAE0]">
              Delivery Address · {confirmedOrder.shippingAddress.fullName} ({confirmedOrder.shippingAddress.phone})
            </p>
            <p className="text-[#3B2A20]/80 dark:text-[#F3EAE0]/80">
              {confirmedOrder.pickupShopName
                ? `Local Studio Pickup: ${confirmedOrder.pickupShopName}`
                : [
                    fullStreetDisplay,
                    confirmedOrder.shippingAddress.city,
                    confirmedOrder.shippingAddress.state,
                    confirmedOrder.shippingAddress.pincode,
                  ]
                    .filter(Boolean)
                    .join(', ')}
            </p>
            {(confirmedOrder.shippingAddress.addressStatus ||
              (confirmedOrder.shippingAddress.lat != null &&
                confirmedOrder.shippingAddress.lng != null)) && (
              <p className="font-mono text-[11px] text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 pt-0.5">
                {confirmedOrder.shippingAddress.addressStatus
                  ? `${confirmedOrder.shippingAddress.addressStatus}`
                  : ''}
                {confirmedOrder.shippingAddress.lat != null &&
                confirmedOrder.shippingAddress.lng != null
                  ? `${confirmedOrder.shippingAddress.addressStatus ? ' · ' : ''}${confirmedOrder.shippingAddress.lat.toFixed(6)}, ${confirmedOrder.shippingAddress.lng.toFixed(6)}${
                      confirmedOrder.shippingAddress.accuracy != null
                        ? ` (±${confirmedOrder.shippingAddress.accuracy} m)`
                        : ''
                    }`
                  : ''}
              </p>
            )}
          </div>

          <div className="space-y-2 text-sm">
            <h2 className="font-serif text-lg font-semibold">Craft Pieces Ordered</h2>
            {confirmedOrder.items.map((item) => (
              <div key={item.productId} className="flex justify-between py-1.5 border-b border-[#3B2A20]/8 dark:border-[#F6EFE3]/10">
                <span>
                  {item.productName} × {item.quantity}
                </span>
                <span className="font-medium tabular-nums">
                  {formatINR(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/orders"
              className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#C2643F] text-[#FBF7F0] hover:bg-[#AA5332]"
            >
              Track Package &amp; Invoice
            </Link>
            <Link
              to="/shop"
              className="px-5 py-2.5 rounded-lg text-sm font-semibold border border-[#3B2A20]/20 dark:border-[#F6EFE3]/20"
            >
              Continue Exploring
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cartLines.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <h1 className="font-serif text-3xl font-bold">No items to check out</h1>
        <Link
          to="/shop"
          className="mt-5 inline-block px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#C2643F] text-[#FBF7F0]"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="font-serif text-3xl font-bold mb-1">Complete Your Order</h1>
      <p className="text-sm text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 mb-6">
        Kaladarshan Protected Checkout · Direct artisan studio payout
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handlePay}
          className="lg:col-span-7 rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-6 space-y-6"
        >
          <div>
            <h2 className="font-serif text-xl font-bold mb-3">Select Payment Method</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { id: 'UPI' as const, label: 'UPI / QR', icon: Smartphone },
                { id: 'Card' as const, label: 'Credit / Debit Card', icon: CreditCard },
                { id: 'Cash on Delivery' as const, label: 'Cash on Delivery', icon: Banknote },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = paymentMethod === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setPaymentMethod(opt.id);
                      setError('');
                    }}
                    className={`p-3.5 rounded-xl border text-left craft-transition ${
                      active
                        ? 'border-[#C2643F] bg-[#C2643F]/8 text-[#C2643F]'
                        : 'border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 hover:border-[#C2643F]/50'
                    }`}
                  >
                    <Icon className="w-5 h-5 mb-1.5" aria-hidden="true" />
                    <p className="text-sm font-semibold">{opt.label}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {paymentMethod === 'UPI' && (
            <div>
              <label htmlFor="upi-id-input" className="block text-xs font-semibold mb-1.5">
                Enter UPI ID
              </label>
              <input
                id="upi-id-input"
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="yourname@okhdfcbank"
                className="w-full px-3.5 py-2.5 rounded-lg text-sm border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
              />
            </div>
          )}

          {paymentMethod === 'Card' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="sm:col-span-2">
                <label htmlFor="card-num" className="block text-xs font-semibold mb-1">
                  Card Number
                </label>
                <input
                  id="card-num"
                  type="text"
                  maxLength={19}
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  placeholder="4532 8910 2234 5678"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411] font-mono"
                />
              </div>
              <div>
                <label htmlFor="card-exp" className="block text-xs font-semibold mb-1">
                  Expiry (MM/YY)
                </label>
                <input
                  id="card-exp"
                  type="text"
                  maxLength={5}
                  value={cardExpiry}
                  onChange={(e) => setCardExpiry(e.target.value)}
                  placeholder="09/29"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411] font-mono"
                />
              </div>
              <div>
                <label htmlFor="card-cvv" className="block text-xs font-semibold mb-1">
                  CVV
                </label>
                <input
                  id="card-cvv"
                  type="password"
                  maxLength={4}
                  value={cardCvv}
                  onChange={(e) => setCardCvv(e.target.value)}
                  placeholder="•••"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411] font-mono"
                />
              </div>
            </div>
          )}

          {paymentMethod === 'Cash on Delivery' && (
            <div className="p-4 rounded-xl bg-[#F6EFE3] dark:bg-[#1A1411] text-sm space-y-1">
              <p className="font-semibold">Cash or UPI at Doorstep</p>
              <p className="text-xs text-[#3B2A20]/75 dark:text-[#F3EAE0]/75">
                Delivering to {shippingAddress.fullName} ({shippingAddress.phone}) at{' '}
                {shippingAddress.street}, {shippingAddress.city} — {shippingAddress.pincode}. Total payable: {formatINR(total)}.
              </p>
            </div>
          )}

          {error && <p className="text-xs text-[#C2643F] font-medium">{error}</p>}

          <button
            type="submit"
            disabled={processing}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg text-sm font-semibold bg-[#C2643F] text-[#FBF7F0] hover:bg-[#AA5332] disabled:opacity-70"
          >
            {processing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Verifying Craft Batch &amp; Processing…</span>
              </>
            ) : (
              <span>Pay &amp; Place Order · {formatINR(total)}</span>
            )}
          </button>
        </form>

        {/* Order Review */}
        <aside className="lg:col-span-5 rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-6 space-y-4">
          <h2 className="font-serif text-lg font-bold">Delivery &amp; Summary</h2>
          <div className="text-xs text-[#3B2A20]/75 dark:text-[#F3EAE0]/75 p-3 rounded-lg bg-[#F6EFE3] dark:bg-[#1A1411] space-y-1.5">
            <p className="font-semibold text-[#3B2A20] dark:text-[#F3EAE0]">
              {shippingAddress.fullName} · {shippingAddress.phone}
            </p>
            <p>
              {locState.pickupShopName
                ? `Local Studio Pickup: ${locState.pickupShopName}`
                : [
                    fullStreetDisplay,
                    shippingAddress.city,
                    shippingAddress.state,
                    shippingAddress.pincode,
                  ]
                    .filter(Boolean)
                    .join(', ')}
            </p>
            {!locState.pickupShopName && shippingAddress.addressStatus && (
              <p className="font-semibold text-[#3B2A20] dark:text-[#F3EAE0]">
                {shippingAddress.addressStatus}
              </p>
            )}
            {!locState.pickupShopName &&
              shippingAddress.lat != null &&
              shippingAddress.lng != null && (
                <p className="font-mono text-[11px] text-[#3B2A20]/70 dark:text-[#F3EAE0]/70">
                  Coords: {shippingAddress.lat.toFixed(6)}, {shippingAddress.lng.toFixed(6)}
                  {shippingAddress.accuracy != null
                    ? ` · Accuracy: ${shippingAddress.accuracy} m`
                    : ''}
                </p>
              )}
          </div>

          <ul className="space-y-2 text-sm">
            {cartLines.map(({ item, product }) => (
              <li key={product.id} className="flex justify-between gap-2">
                <span className="truncate">
                  {product.name} × {item.quantity}
                </span>
                <span className="font-medium tabular-nums shrink-0">
                  {formatINR(product.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <dl className="space-y-1.5 pt-3 border-t border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 text-sm tabular-nums">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd>{formatINR(subtotal)}</dd>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-[#6A8259]">
                <dt>Discount</dt>
                <dd>−{formatINR(discount)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt>Shipping</dt>
              <dd>{shipping === 0 ? 'Complimentary' : formatINR(shipping)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>GST (5%)</dt>
              <dd>{formatINR(gst)}</dd>
            </div>
            <div className="flex justify-between font-bold text-base pt-2 border-t border-[#3B2A20]/10 dark:border-[#F6EFE3]/10">
              <dt>Total</dt>
              <dd>{formatINR(total)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
