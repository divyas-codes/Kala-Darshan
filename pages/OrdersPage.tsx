import { useState } from 'react';
import {
  Check,
  FileText,
  Package,
  Printer,
  RotateCcw,
  Truck,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { CraftImage } from '../components/CraftImage';
import { useAppContext } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { emit } from '../services/realtime.js';
import { Order, OrderStatus } from '../types';
import { formatDateShort, formatINR } from '../utils/formatters';

const TIMELINE_STEPS: OrderStatus[] = [
  'Placed',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

/**
 * Buyer Orders history with 5-step tracking timeline, Track Package drawer,
 * Buy Again, Cancel (before shipping), and printable GST Invoice.
 */
export function OrdersPage() {
  useDocumentTitle('My Orders & GST Invoices', 'Track handmade craft shipments and download GST invoices.');

  const { state, dispatch, showToast } = useAppContext();
  const [trackingOrderId, setTrackingOrderId] = useState<string | null>(null);
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);

  const handleBuyAgain = (order: Order) => {
    order.items.forEach((item) => {
      dispatch({
        type: 'ADD_TO_CART',
        payload: { productId: item.productId, quantity: item.quantity },
      });
    });
    showToast({
      title: 'Items added back to bag',
      description: `${order.items.length} craft ${order.items.length === 1 ? 'piece' : 'pieces'} added.`,
      variant: 'success',
    });
  };

  const handleCancelOrder = (orderId: string) => {
    dispatch({
      type: 'UPDATE_ORDER_STATUS',
      payload: { orderId, status: 'Cancelled' },
    });
    emit({
      type: 'order_cancelled',
      title: `Order ${orderId} cancelled`,
      message: 'Your order was cancelled. Any prepaid amount refunds in 3–5 business days.',
      link: '/orders',
      orderId,
    });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="font-serif text-3xl font-bold">My Orders</h1>
          <p className="text-sm text-[#3B2A20]/75 dark:text-[#F3EAE0]/75 mt-1">
            Track studio dispatch progress, reorder favorites, or download GST invoices
          </p>
        </div>
        <Link
          to="/returns"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C2643F] hover:underline"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Need a Return or Exchange?
        </Link>
      </div>

      {state.orders.length === 0 ? (
        <div className="rounded-2xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-12 text-center">
          <Package className="w-10 h-10 mx-auto text-[#C2643F] mb-3" aria-hidden="true" />
          <h2 className="font-serif text-xl font-semibold">No orders placed yet</h2>
          <p className="text-sm text-[#3B2A20]/75 dark:text-[#F3EAE0]/75 mt-1">
            Explore handcrafted collections to support verified Indian studios.
          </p>
          <Link
            to="/shop"
            className="mt-5 inline-block px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#C2643F] text-[#FBF7F0]"
          >
            Shop Handicrafts
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {state.orders.map((order) => {
            const activeStepIdx = TIMELINE_STEPS.indexOf(order.status);
            const canCancel =
              order.status === 'Placed' || order.status === 'Packed';
            const isTrackingOpen = trackingOrderId === order.id;

            return (
              <article
                key={order.id}
                className="rounded-2xl border border-[#3B2A20]/12 dark:border-[#F6EFE3]/12 bg-[#FBF7F0] dark:bg-[#241C17] p-5 sm:p-6 space-y-5"
              >
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#3B2A20]/10 dark:border-[#F6EFE3]/10">
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                    <div>
                      <p className="text-xs text-[#3B2A20]/65 dark:text-[#F3EAE0]/65">Order</p>
                      <p className="font-mono font-semibold">{order.id}</p>
                    </div>
                    <div>
                      <p className="text-xs text-[#3B2A20]/65 dark:text-[#F3EAE0]/65">Placed</p>
                      <p className="font-medium">{formatDateShort(order.createdAt)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-[#3B2A20]/65 dark:text-[#F3EAE0]/65">Total</p>
                      <p className="font-semibold tabular-nums">{formatINR(order.total)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-[#3B2A20]/65 dark:text-[#F3EAE0]/65">Status</p>
                      <p
                        className={`font-semibold ${
                          order.status === 'Cancelled'
                            ? 'text-[#C2643F]'
                            : 'text-[#6A8259] dark:text-[#9CB08B]'
                        }`}
                      >
                        {order.status}
                        {order.confirmedByArtisan && order.status === 'Placed'
                          ? ' · Confirmed by Artisan'
                          : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setTrackingOrderId(isTrackingOpen ? null : order.id)
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#3B2A20]/20 dark:border-[#F6EFE3]/20 hover:border-[#C2643F]"
                    >
                      <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                      {isTrackingOpen ? 'Hide Tracking' : 'Track package'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleBuyAgain(order)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#8A9A7B] text-[#1A1411] hover:bg-[#7A8B6B]"
                    >
                      Buy again
                    </button>
                    <button
                      type="button"
                      onClick={() => setInvoiceOrder(order)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#3B2A20]/20 dark:border-[#F6EFE3]/20 hover:border-[#C2643F]"
                    >
                      <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                      Download invoice
                    </button>
                    {canCancel && (
                      <button
                        type="button"
                        onClick={() => handleCancelOrder(order.id)}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#C2643F] border border-[#C2643F]/40 hover:bg-[#C2643F]/10"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>

                {/* 5-step Status Timeline */}
                {order.status !== 'Cancelled' && (
                  <ol className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                    {TIMELINE_STEPS.map((step, idx) => {
                      const done = idx <= activeStepIdx;
                      return (
                        <li
                          key={step}
                          className={`flex items-center gap-2 p-2.5 rounded-lg border ${
                            done
                              ? 'border-[#8A9A7B]/60 bg-[#8A9A7B]/12 text-[#3B2A20] dark:text-[#F3EAE0]'
                              : 'border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 text-[#3B2A20]/50 dark:text-[#F3EAE0]/50'
                          }`}
                        >
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-[10px] font-bold ${
                              done
                                ? 'bg-[#6A8259] text-[#FBF7F0]'
                                : 'bg-[#3B2A20]/10 dark:bg-[#F6EFE3]/10'
                            }`}
                          >
                            {done ? <Check className="w-3 h-3" /> : idx + 1}
                          </span>
                          <span className="font-medium truncate">{step}</span>
                        </li>
                      );
                    })}
                  </ol>
                )}

                {isTrackingOpen && (
                  <div className="p-4 rounded-xl bg-[#F6EFE3] dark:bg-[#1A1411] text-xs space-y-1">
                    <p className="font-semibold">
                      Courier AWB: <span className="font-mono">{order.trackingNumber}</span>
                    </p>
                    <p className="text-[#3B2A20]/75 dark:text-[#F3EAE0]/75">
                      {order.pickupShopName
                        ? `Ready for studio pickup at ${order.pickupShopName}`
                        : `Insured Craft Transit to ${order.shippingAddress.city}, ${order.shippingAddress.state} · Expected ${order.expectedDelivery}`}
                    </p>
                  </div>
                )}

                {/* Items */}
                <div className="divide-y divide-[#3B2A20]/8 dark:divide-[#F6EFE3]/10">
                  {order.items.map((item) => {
                    const matchedProduct = state.products.find((p) => p.id === item.productId);
                    return (
                    <div key={item.productId} className="py-3 flex items-center gap-4">
                      <Link
                        to={`/product/${item.productId}`}
                        className="w-16 aspect-[4/3] rounded-md overflow-hidden shrink-0"
                      >
                        <CraftImage
                          src={matchedProduct?.image || item.productImage}
                          alt={matchedProduct?.imageAlt || item.productName}
                          category={matchedProduct?.category}
                          className="w-full h-full object-cover"
                        />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <Link
                          to={`/product/${item.productId}`}
                          className="text-sm font-semibold hover:text-[#C2643F] truncate block"
                        >
                          {item.productName}
                        </Link>
                        <p className="text-xs text-[#3B2A20]/65 dark:text-[#F3EAE0]/65 tabular-nums">
                          Qty {item.quantity} × {formatINR(item.price)}
                        </p>
                      </div>
                      <span className="text-sm font-semibold tabular-nums">
                        {formatINR(item.price * item.quantity)}
                      </span>
                    </div>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Printable GST Invoice Modal */}
      {invoiceOrder && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Printable GST Tax Invoice"
          className="fixed inset-0 z-50 bg-[#1A1411]/70 flex items-center justify-center p-4"
        >
          <div className="bg-white text-[#1A1411] w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl p-6 sm:p-8 shadow-2xl">
            <div className="flex items-start justify-between border-b border-neutral-200 pb-4">
              <div>
                <p className="font-serif text-2xl font-bold text-[#3B2A20]">Kaladarshan</p>
                <p className="text-xs text-neutral-600">
                  GSTIN: 29AABCA4812M1Z5 · Tax Invoice (Handicrafts HSN 4420 / 6913)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInvoiceOrder(null)}
                aria-label="Close invoice"
                className="p-1.5 rounded-md hover:bg-neutral-100 no-print"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 py-4 text-xs border-b border-neutral-200">
              <div>
                <p className="font-semibold uppercase text-neutral-500">Billed To</p>
                <p className="font-semibold text-sm mt-0.5">
                  {invoiceOrder.shippingAddress.fullName}
                </p>
                <p>{invoiceOrder.shippingAddress.street}</p>
                <p>
                  {invoiceOrder.shippingAddress.city}, {invoiceOrder.shippingAddress.state}{' '}
                  {invoiceOrder.shippingAddress.pincode}
                </p>
              </div>
              <div className="text-right">
                <p><strong>Invoice #:</strong> INV-{invoiceOrder.id}</p>
                <p><strong>Date:</strong> {formatDateShort(invoiceOrder.createdAt)}</p>
                <p><strong>Payment:</strong> {invoiceOrder.paymentMethod}</p>
              </div>
            </div>

            <table className="w-full text-xs my-4 border-collapse">
              <thead>
                <tr className="border-b border-neutral-300 text-left">
                  <th className="py-2">Craft Description</th>
                  <th className="py-2 text-right">Qty</th>
                  <th className="py-2 text-right">Taxable Value</th>
                </tr>
              </thead>
              <tbody>
                {invoiceOrder.items.map((item) => (
                  <tr key={item.productId} className="border-b border-neutral-200">
                    <td className="py-2">{item.productName}</td>
                    <td className="py-2 text-right tabular-nums">{item.quantity}</td>
                    <td className="py-2 text-right tabular-nums">
                      {formatINR(item.price * item.quantity)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="ml-auto max-w-xs space-y-1.5 text-xs tabular-nums">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatINR(invoiceOrder.subtotal)}</span>
              </div>
              {invoiceOrder.discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount ({invoiceOrder.couponCode})</span>
                  <span>−{formatINR(invoiceOrder.discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>CGST (2.5%)</span>
                <span>{formatINR(invoiceOrder.gst / 2)}</span>
              </div>
              <div className="flex justify-between">
                <span>SGST (2.5%)</span>
                <span>{formatINR(invoiceOrder.gst / 2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>{invoiceOrder.shipping === 0 ? '₹0' : formatINR(invoiceOrder.shipping)}</span>
              </div>
              <div className="flex justify-between font-bold text-sm pt-2 border-t border-neutral-300">
                <span>Grand Total (INR)</span>
                <span>{formatINR(invoiceOrder.total)}</span>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-neutral-200 flex justify-end gap-2 no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#3B2A20] text-white"
              >
                <Printer className="w-4 h-4" />
                Print / Save PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
