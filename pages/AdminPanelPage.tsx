import { useState } from 'react';
import {
  Award,
  Check,
  Percent,
  ShieldCheck,
  Tag,
  X,
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { updateArtisanStatus } from '../services/authService.js';
import { emit } from '../services/realtime.js';
import { NotificationType, OrderStatus, ReturnStatus } from '../types';
import { formatINR } from '../utils/formatters';

const RETURN_STATUSES: ReturnStatus[] = [
  'Requested',
  'Pickup Scheduled',
  'Received',
  'Refunded',
];

const ADMIN_ORDER_STATUSES: OrderStatus[] = [
  'Placed',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

/**
 * Admin Guild Panel: marketplace KPIs, artisan approval queue, product moderation,
 * ownership provenance verification, homepage banner editor, coupon creator,
 * commission rate setting, and return request management.
 */
export function AdminPanelPage() {
  useDocumentTitle('Admin Guild Panel', 'Moderate artisan applications, listings, provenance, banners, coupons, and returns.');

  const { state, dispatch, showToast } = useAppContext();

  // Homepage banner editor local state synced to dispatch
  const [headline, setHeadline] = useState(state.heroBanner.headline);
  const [subheadline, setSubheadline] = useState(state.heroBanner.subheadline);
  const [announcement, setAnnouncement] = useState(state.heroBanner.announcementText);
  const [flashTitle, setFlashTitle] = useState(state.heroBanner.flashSaleTitle);

  // Coupon creation state
  const [newCode, setNewCode] = useState('');
  const [newPercent, setNewPercent] = useState('12');
  const [newMinOrder, setNewMinOrder] = useState('1500');
  const [newDesc, setNewDesc] = useState('');
  const [couponErr, setCouponErr] = useState('');

  const pendingArtisans = state.artisans.filter(
    (a) => a.approvalStatus === 'pending'
  );
  const approvedArtisansCount = state.artisans.filter(
    (a) => a.approvalStatus === 'approved'
  ).length;
  const totalGmv = state.orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((s, o) => s + o.total, 0);

  const handleSaveBanner = (e: React.FormEvent) => {
    e.preventDefault();
    dispatch({
      type: 'UPDATE_HERO_BANNER',
      payload: {
        headline: headline.trim() || state.heroBanner.headline,
        subheadline: subheadline.trim() || state.heroBanner.subheadline,
        announcementText: announcement.trim(),
        flashSaleTitle: flashTitle.trim(),
      },
    });
    showToast({
      title: 'Homepage banner updated',
      description: 'Changes are live on the Home page.',
      variant: 'success',
    });
  };

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newCode.trim().toUpperCase();
    if (!/^[A-Z0-9]{4,12}$/.test(clean)) {
      setCouponErr('Code must be 4–12 uppercase letters/numbers.');
      return;
    }
    if (state.coupons.some((c) => c.code === clean)) {
      setCouponErr('This coupon code already exists.');
      return;
    }
    setCouponErr('');
    dispatch({
      type: 'CREATE_COUPON',
      payload: {
        code: clean,
        discountPercent: Math.min(50, Math.max(5, Number(newPercent) || 10)),
        minOrder: Math.max(0, Number(newMinOrder) || 0),
        description: newDesc.trim() || `${newPercent}% off guild discount.`,
        active: true,
      },
    });
    setNewCode('');
    setNewDesc('');
    showToast({
      title: `Coupon ${clean} created`,
      description: 'Collectors can now apply it in Cart.',
      variant: 'success',
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="pb-6 border-b border-[#3B2A20]/10 dark:border-[#F6EFE3]/10">
        <p className="text-xs uppercase tracking-wider text-[#C2643F] font-semibold">
          Marketplace Governance
        </p>
        <h1 className="font-serif text-3xl font-bold mt-0.5">Admin Guild Console</h1>
      </div>

      {/* Platform Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Order Volume (GMV)', value: formatINR(totalGmv) },
          { label: 'Approved Studios', value: String(approvedArtisansCount) },
          { label: 'Catalog Pieces', value: String(state.products.length) },
          { label: 'Pending Returns', value: String(state.returns.filter((r) => r.status !== 'Refunded').length) },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-5"
          >
            <p className="text-xs text-[#3B2A20]/65 dark:text-[#F3EAE0]/65">{stat.label}</p>
            <p className="font-serif text-2xl font-bold mt-1 tabular-nums">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Artisan Approval Queue + Commission Setting */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-8 rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-6 space-y-4">
          <h2 className="font-serif text-xl font-bold flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#C2643F]" />
            Artisan Approval Queue ({pendingArtisans.length})
          </h2>
          {pendingArtisans.length === 0 ? (
            <p className="text-sm text-[#3B2A20]/70 dark:text-[#F3EAE0]/70">
              All studio applications have been reviewed.
            </p>
          ) : (
            <div className="space-y-3">
              {pendingArtisans.map((artisan) => (
                <div
                  key={artisan.id}
                  className="p-4 rounded-xl bg-[#F6EFE3] dark:bg-[#1A1411] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-semibold text-sm">
                      {artisan.name} · {artisan.craftFamily}
                    </p>
                    <p className="text-xs text-[#3B2A20]/70 dark:text-[#F3EAE0]/70">
                      {artisan.city}, {artisan.state} · {artisan.yearsOfExperience} yrs experience
                    </p>
                    <p className="text-xs mt-1">{artisan.story}</p>
                    {artisan.verificationDocName && (
                      <p className="text-[11px] font-mono text-[#6A8259] dark:text-[#9CB08B] mt-1">
                        Verification doc: {artisan.verificationDocName}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        dispatch({
                          type: 'APPROVE_ARTISAN',
                          payload: { artisanId: artisan.id, status: 'approved' },
                        });
                        updateArtisanStatus(artisan.id, 'approved');
                        showToast({
                          title: `${artisan.name} approved`,
                          description: 'Added to live Artisans directory.',
                          variant: 'success',
                        });
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#8A9A7B] text-[#1A1411]"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        dispatch({
                          type: 'APPROVE_ARTISAN',
                          payload: { artisanId: artisan.id, status: 'rejected' },
                        });
                        updateArtisanStatus(artisan.id, 'rejected');
                        showToast({
                          title: `${artisan.name} declined`,
                          variant: 'warning',
                        });
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#C2643F]/40 text-[#C2643F]"
                    >
                      <X className="w-3.5 h-3.5" />
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Commission Setting */}
        <section className="lg:col-span-4 rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-6 space-y-4">
          <h2 className="font-serif text-xl font-bold flex items-center gap-2">
            <Percent className="w-5 h-5 text-[#C2643F]" />
            Platform Commission
          </h2>
          <p className="text-xs text-[#3B2A20]/75 dark:text-[#F3EAE0]/75">
            Adjust the marketplace fee deducted from artisan payouts (updates Artisan Dashboard &amp; Footer immediately).
          </p>
          <div className="flex items-center justify-between text-sm font-semibold tabular-nums">
            <span>Current Commission Rate</span>
            <span className="text-xl font-serif text-[#C2643F]">{state.commissionRate}%</span>
          </div>
          <input
            type="range"
            aria-label="Platform commission percentage"
            min={5}
            max={20}
            step={1}
            value={state.commissionRate}
            onChange={(e) =>
              dispatch({ type: 'SET_COMMISSION_RATE', payload: Number(e.target.value) })
            }
            className="w-full accent-[#C2643F]"
          />
          <p className="text-xs text-[#6A8259] dark:text-[#9CB08B] font-medium">
            Artisans retain {100 - state.commissionRate}% of every sale.
          </p>
        </section>
      </div>

      {/* Product Moderation & Ownership Verification */}
      <section className="rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-6 space-y-4">
        <h2 className="font-serif text-xl font-bold flex items-center gap-2">
          <Award className="w-5 h-5 text-[#C9A227]" />
          Product Moderation &amp; Ownership Verification Review
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm text-left border-collapse">
            <thead>
              <tr className="border-b border-[#3B2A20]/12 dark:border-[#F6EFE3]/12 text-xs uppercase text-[#3B2A20]/65 dark:text-[#F3EAE0]/65">
                <th className="py-2 pr-3">Product</th>
                <th className="py-2 px-3">Maker &amp; Seller</th>
                <th className="py-2 px-3">Provenance</th>
                <th className="py-2 pl-3 text-right">Moderation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#3B2A20]/8 dark:divide-[#F6EFE3]/10">
              {state.products.slice(0, 10).map((prod) => (
                <tr key={prod.id}>
                  <td className="py-2.5 pr-3 font-medium">{prod.name}</td>
                  <td className="py-2.5 px-3 text-xs">
                    {prod.ownerHistory.maker} → {prod.ownerHistory.currentSeller}
                  </td>
                  <td className="py-2.5 px-3">
                    <button
                      type="button"
                      onClick={() =>
                        dispatch({
                          type: 'VERIFY_OWNERSHIP',
                          payload: {
                            productId: prod.id,
                            verified: !prod.ownerHistory.verifiedProvenance,
                          },
                        })
                      }
                      className={`px-2.5 py-1 rounded text-xs font-semibold ${
                        prod.ownerHistory.verifiedProvenance
                          ? 'bg-[#8A9A7B]/20 text-[#6A8259] dark:text-[#9CB08B]'
                          : 'bg-[#C9A227]/20 text-[#9B7A14]'
                      }`}
                    >
                      {prod.ownerHistory.verifiedProvenance ? 'Verified' : 'Needs Review'}
                    </button>
                  </td>
                  <td className="py-2.5 pl-3 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() =>
                        dispatch({
                          type: 'MODERATE_PRODUCT',
                          payload: {
                            productId: prod.id,
                            status:
                              prod.moderationStatus === 'approved' ? 'flagged' : 'approved',
                          },
                        })
                      }
                      className={`px-2.5 py-1 rounded text-xs font-semibold ${
                        prod.moderationStatus === 'approved'
                          ? 'border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15'
                          : 'bg-[#C2643F] text-[#FBF7F0]'
                      }`}
                    >
                      {prod.moderationStatus === 'approved' ? 'Flag' : 'Approve'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Banner Editor + Coupon Creator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSaveBanner}
          className="lg:col-span-6 rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-6 space-y-3 text-sm"
        >
          <h2 className="font-serif text-xl font-bold">Homepage Banner Editor</h2>
          <div>
            <label htmlFor="ban-head" className="block text-xs font-semibold mb-1">
              Hero Headline
            </label>
            <input
              id="ban-head"
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
            />
          </div>
          <div>
            <label htmlFor="ban-sub" className="block text-xs font-semibold mb-1">
              Hero Subheadline
            </label>
            <textarea
              id="ban-sub"
              rows={2}
              value={subheadline}
              onChange={(e) => setSubheadline(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
            />
          </div>
          <div>
            <label htmlFor="ban-ann" className="block text-xs font-semibold mb-1">
              Announcement Strip
            </label>
            <input
              id="ban-ann"
              type="text"
              value={announcement}
              onChange={(e) => setAnnouncement(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
            />
          </div>
          <div>
            <label htmlFor="ban-flash" className="block text-xs font-semibold mb-1">
              Flash Showcase Title
            </label>
            <input
              id="ban-flash"
              type="text"
              value={flashTitle}
              onChange={(e) => setFlashTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg text-xs font-semibold bg-[#C2643F] text-[#FBF7F0]"
          >
            Publish Banner Changes
          </button>
        </form>

        <div className="lg:col-span-6 rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-6 space-y-4 text-sm">
          <h2 className="font-serif text-xl font-bold flex items-center gap-2">
            <Tag className="w-5 h-5 text-[#C2643F]" />
            Coupon Creation &amp; Active Codes
          </h2>
          <form onSubmit={handleCreateCoupon} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              value={newCode}
              onChange={(e) => setNewCode(e.target.value.toUpperCase())}
              placeholder="Code (e.g. DIWALI20)"
              className="px-3 py-2 rounded-lg font-mono uppercase border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
            />
            <input
              type="number"
              value={newPercent}
              onChange={(e) => setNewPercent(e.target.value)}
              placeholder="% Off"
              className="px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
            />
            <input
              type="number"
              value={newMinOrder}
              onChange={(e) => setNewMinOrder(e.target.value)}
              placeholder="Min ₹"
              className="px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
            />
            <input
              type="text"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Short description"
              className="sm:col-span-2 px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#3B2A20] text-[#F6EFE3] dark:bg-[#C2643F]"
            >
              Create Coupon
            </button>
          </form>
          {couponErr && <p className="text-xs text-[#C2643F]">{couponErr}</p>}

          <ul className="divide-y divide-[#3B2A20]/8 dark:divide-[#F6EFE3]/10 text-xs">
            {state.coupons.map((c) => (
              <li key={c.code} className="py-2 flex items-center justify-between gap-2">
                <div>
                  <span className="font-mono font-bold text-[#C2643F]">{c.code}</span> ·{' '}
                  <span>{c.discountPercent}% off (Min {formatINR(c.minOrder)})</span>
                </div>
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'TOGGLE_COUPON', payload: c.code })}
                  className="text-xs font-semibold underline"
                >
                  {c.active ? 'Disable' : 'Enable'}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Pending Return Requests */}
      <section className="rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-6 space-y-4">
        <h2 className="font-serif text-xl font-bold">
          Return Requests Management ({state.returns.length})
        </h2>
        <div className="space-y-3">
          {state.returns.map((ret) => (
            <div
              key={ret.id}
              className="p-4 rounded-xl bg-[#F6EFE3] dark:bg-[#1A1411] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
            >
              <div>
                <p className="font-semibold">
                  {ret.id} · {ret.productName} ({ret.resolution})
                </p>
                <p className="text-[#3B2A20]/70 dark:text-[#F3EAE0]/70">
                  Order {ret.orderId} · Reason: {ret.reason}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {RETURN_STATUSES.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      dispatch({
                        type: 'UPDATE_RETURN_STATUS',
                        payload: { returnId: ret.id, status: st },
                      });
                      if (st === 'Refunded') {
                        emit({
                          type: 'refund_processed',
                          title: `Refund processed for ${ret.id}`,
                          message: `Refund for ${ret.productName} (Order ${ret.orderId}) has been initiated to your original payment method.`,
                          link: '/returns',
                          orderId: ret.orderId,
                          productId: ret.productId,
                        });
                      } else {
                        emit({
                          type: 'return_status_changed',
                          title: `Return ${ret.id} · ${st}`,
                          message: `${ret.productName} return status updated to ${st}.`,
                          link: '/returns',
                          orderId: ret.orderId,
                          productId: ret.productId,
                        });
                      }
                    }}
                    className={`px-2.5 py-1 rounded font-semibold ${
                      ret.status === st
                        ? 'bg-[#8A9A7B] text-[#1A1411]'
                        : 'border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Order Status Management (Admin Override) */}
      <section className="rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-6 space-y-4">
        <h2 className="font-serif text-xl font-bold">
          Order Fulfillment Oversight ({state.orders.filter((o) => o.status !== 'Cancelled').length})
        </h2>
        <div className="space-y-3">
          {state.orders
            .filter((o) => o.status !== 'Cancelled')
            .slice(0, 8)
            .map((order) => (
              <div
                key={order.id}
                className="p-4 rounded-xl bg-[#F6EFE3] dark:bg-[#1A1411] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div>
                  <p className="font-mono font-semibold">
                    {order.id} · {order.status}
                  </p>
                  <p className="text-[#3B2A20]/70 dark:text-[#F3EAE0]/70">
                    {order.shippingAddress.fullName} ({order.shippingAddress.city}) · {formatINR(order.total)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {order.status === 'Placed' && !order.confirmedByArtisan && (
                    <button
                      type="button"
                      onClick={() => {
                        dispatch({ type: 'CONFIRM_ORDER', payload: order.id });
                        emit({
                          type: 'order_confirmed',
                          title: `Order ${order.id} Confirmed`,
                          message: 'Kaladarshan Guild confirmed your order and alerted the studio.',
                          link: '/orders',
                          orderId: order.id,
                        });
                      }}
                      className="px-2.5 py-1 rounded font-semibold bg-[#6A8259] text-[#FBF7F0]"
                    >
                      Confirm
                    </button>
                  )}
                  {ADMIN_ORDER_STATUSES.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        dispatch({
                          type: 'UPDATE_ORDER_STATUS',
                          payload: { orderId: order.id, status: st },
                        });
                        const statusMap: Partial<Record<OrderStatus, NotificationType>> = {
                          Packed: 'order_packed',
                          Shipped: 'order_shipped',
                          'Out for Delivery': 'order_out_for_delivery',
                          Delivered: 'order_delivered',
                        };
                        const notifType = statusMap[st];
                        if (notifType) {
                          emit({
                            type: notifType,
                            title: `Order ${order.id} · ${st}`,
                            message: `Guild dispatch updated order status to ${st}.`,
                            link: '/orders',
                            orderId: order.id,
                          });
                        } else {
                          showToast({ title: `${order.id} set to ${st}` });
                        }
                      }}
                      className={`px-2.5 py-1 rounded font-semibold ${
                        order.status === st
                          ? 'bg-[#C2643F] text-[#FBF7F0]'
                          : 'border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            ))}
        </div>
      </section>
    </div>
  );
}
