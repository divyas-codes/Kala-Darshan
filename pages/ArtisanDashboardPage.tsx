import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Edit3,
  Eye,
  IndianRupee,
  Megaphone,
  MessageSquare,
  Package,
  Plus,
  ShoppingCart,
  Trash2,
  Upload,
} from 'lucide-react';
import { CraftImage } from '../components/CraftImage';
import { useAppContext } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useRole } from '../hooks/useRole.js';
import { emit } from '../services/realtime.js';
import { CraftCategory, EcoScore, NotificationType, OrderStatus, Product } from '../types';
import { formatINR } from '../utils/formatters';

const CATEGORIES: CraftCategory[] = [
  'Pottery',
  'Weaving',
  'Wood Carving',
  'Jewelry',
  'Embroidery',
  'Metalwork',
  'Paintings',
  'Bidriware',
];

const ORDER_STATUSES: OrderStatus[] = [
  'Placed',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

const WEEKLY_SERIES = [
  { label: 'Mon', value: 6200 },
  { label: 'Tue', value: 8400 },
  { label: 'Wed', value: 7100 },
  { label: 'Thu', value: 11800 },
  { label: 'Fri', value: 14500 },
  { label: 'Sat', value: 19200 },
  { label: 'Sun', value: 16400 },
];

const MONTHLY_SERIES = [
  { label: 'Jun', value: 38000 },
  { label: 'Jul', value: 44500 },
  { label: 'Aug', value: 41200 },
  { label: 'Sep', value: 53800 },
  { label: 'Oct', value: 68400 },
  { label: 'Nov', value: 79200 },
];

/**
 * Artisan Studio Dashboard: overview KPIs, SVG sales chart, full product CRUD with
 * image upload preview, sponsored listings with daily budget, order fulfillment updates,
 * buyer messages inbox, and commission-adjusted payout ledger.
 */
export function ArtisanDashboardPage() {
  useDocumentTitle('Artisan Studio Dashboard', 'Manage products, orders, sponsored listings, buyer messages, and payouts.');

  const { state, dispatch, showToast } = useAppContext();
  const { isPendingArtisan, canEditArtisanDashboard, linkedArtisan } = useRole();

  const approvedArtisans = state.artisans.filter(
    (a) => a.approvalStatus === 'approved'
  );
  const activeArtisan = isPendingArtisan
    ? linkedArtisan ||
      state.artisans.find((a) => a.approvalStatus === 'pending') ||
      approvedArtisans[0]
    : approvedArtisans.find((a) => a.id === state.activeArtisanId) ||
      (linkedArtisan?.approvalStatus === 'approved' ? linkedArtisan : undefined) ||
      approvedArtisans[0];

  const [chartMode, setChartMode] = useState<'weekly' | 'monthly'>('monthly');
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  // Product Form state
  const [pName, setPName] = useState('');
  const [pCategory, setPCategory] = useState<CraftCategory>(
    activeArtisan?.craftFamily || 'Pottery'
  );
  const [pPrice, setPPrice] = useState('2400');
  const [pOriginalPrice, setPOriginalPrice] = useState('2800');
  const [pStock, setPStock] = useState('8');
  const [pHours, setPHours] = useState('16');
  const [pEco, setPEco] = useState<EcoScore>('A');
  const [pMaterials, setPMaterials] = useState('Natural Clay, Mineral Pigment');
  const [pDimensions, setPDimensions] = useState('22 cm × 14 cm');
  const [pDescription, setPDescription] = useState('');
  const [pImagePreview, setPImagePreview] = useState(
    '/src/assets/images/craft_blue_pottery_1795454465743.jpg'
  );
  const [formErr, setFormErr] = useState('');

  // Reply state per message
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const studioProducts = useMemo(
    () =>
      state.products.filter((p) => p.artisanId === activeArtisan?.id),
    [state.products, activeArtisan?.id]
  );

  const studioOrders = useMemo(
    () =>
      state.orders.filter((o) =>
        o.items.some((i) => i.artisanId === activeArtisan?.id)
      ),
    [state.orders, activeArtisan?.id]
  );

  const studioMessages = useMemo(
    () =>
      state.buyerMessages.filter((m) => m.artisanId === activeArtisan?.id),
    [state.buyerMessages, activeArtisan?.id]
  );

  const totalSalesUnits = studioProducts.reduce((s, p) => s + p.salesCount, 0);
  const grossRevenue = studioProducts.reduce(
    (s, p) => s + p.price * p.salesCount,
    0
  );
  const commissionDeducted = Math.round(
    (grossRevenue * state.commissionRate) / 100
  );
  const netPayout = grossRevenue - commissionDeducted;
  const studioViews = 1480 + totalSalesUnits * 18;

  const openNewProductForm = () => {
    if (!canEditArtisanDashboard) return;
    setEditingProductId(null);
    setPName('');
    setPCategory(activeArtisan?.craftFamily || 'Pottery');
    setPPrice('2400');
    setPOriginalPrice('2800');
    setPStock('8');
    setPHours('16');
    setPEco('A');
    setPMaterials('Natural Clay, Mineral Pigment');
    setPDimensions('22 cm × 14 cm');
    setPDescription('');
    setPImagePreview('/src/assets/images/craft_blue_pottery_1795454465743.jpg');
    setFormErr('');
    setShowForm(true);
  };

  const openEditForm = (product: Product) => {
    if (!canEditArtisanDashboard) return;
    setEditingProductId(product.id);
    setPName(product.name);
    setPCategory(product.category);
    setPPrice(String(product.price));
    setPOriginalPrice(String(product.originalPrice));
    setPStock(String(product.stock));
    setPHours(String(product.hoursOfWork));
    setPEco(product.ecoScore);
    setPMaterials(product.materials.join(', '));
    setPDimensions(product.dimensions);
    setPDescription(product.description);
    setPImagePreview(product.image || product.images[0]);
    setFormErr('');
    setShowForm(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditArtisanDashboard) return;
    if (pName.trim().length < 4 || Number(pPrice) <= 0 || pDescription.trim().length < 10) {
      setFormErr('Provide product name, valid price, and craft description.');
      return;
    }
    setFormErr('');

    const existing = editingProductId
      ? state.products.find((p) => p.id === editingProductId)
      : undefined;

    if (!activeArtisan) return;

    const payload: Product = existing
      ? {
          ...existing,
          name: pName.trim(),
          category: pCategory,
          price: Number(pPrice),
          originalPrice: Math.max(Number(pPrice), Number(pOriginalPrice) || Number(pPrice)),
          stock: Math.max(0, Number(pStock)),
          hoursOfWork: Math.max(1, Number(pHours)),
          ecoScore: pEco,
          materials: pMaterials.split(',').map((s) => s.trim()).filter(Boolean),
          dimensions: pDimensions.trim(),
          description: pDescription.trim(),
          image: pImagePreview,
          imageAlt: `${pName.trim()} from ${activeArtisan.city}`,
          images: [pImagePreview, ...(existing.images.slice(1) || [])],
          model3d: existing.model3d ?? null,
        }
      : {
          id: `prod-${Date.now()}`,
          name: pName.trim(),
          category: pCategory,
          artisanId: activeArtisan.id,
          price: Number(pPrice),
          originalPrice: Math.max(Number(pPrice), Number(pOriginalPrice) || Number(pPrice)),
          stock: Math.max(1, Number(pStock)),
          rating: 5.0,
          reviewCount: 0,
          materials: pMaterials.split(',').map((s) => s.trim()).filter(Boolean),
          dimensions: pDimensions.trim(),
          careInstructions: 'Clean gently with dry or damp cotton cloth.',
          description: pDescription.trim(),
          descriptionHi: `${activeArtisan.name} द्वारा हस्तनिर्मित अद्वितीय कलाकृति।`,
          hoursOfWork: Math.max(1, Number(pHours)),
          ecoScore: pEco,
          image: pImagePreview,
          imageAlt: `${pName.trim()} from ${activeArtisan.city}`,
          images: [pImagePreview],
          model3d: null,
          ownerHistory: {
            maker: activeArtisan.name,
            currentSeller: activeArtisan.name,
            sellerType: 'Direct Artisan',
            verifiedProvenance: true,
            timeline: [
              {
                date: 'Today',
                title: 'Studio Batch Listed',
                actor: activeArtisan.name,
                location: activeArtisan.city,
                note: 'Published directly from artisan studio dashboard.',
              },
            ],
          },
          isTrending: true,
          createdAt: new Date().toISOString(),
          salesCount: 0,
          artisanSharePercent: 100 - state.commissionRate,
          sponsored: { enabled: false, dailyBudget: 250 },
          moderationStatus: 'approved',
        };

    dispatch({
      type: existing ? 'UPDATE_PRODUCT' : 'ADD_PRODUCT',
      payload,
    });
    setShowForm(false);
    showToast({
      title: existing ? 'Listing updated in Shop' : 'New piece published to Shop',
      description: payload.name,
      variant: 'success',
    });

    if (existing && state.wishlist.includes(existing.id)) {
      if (payload.price < existing.price) {
        emit({
          type: 'wishlist_price_drop',
          title: 'Wishlist Price Drop',
          message: `${payload.name} dropped from ${formatINR(existing.price)} to ${formatINR(payload.price)}.`,
          link: `/product/${payload.id}`,
          productId: payload.id,
        });
      }
      if (existing.stock <= 0 && payload.stock > 0) {
        emit({
          type: 'wishlist_back_in_stock',
          title: 'Wishlist Item Back in Stock',
          message: `${payload.name} is back in stock (${payload.stock} pieces ready).`,
          link: `/product/${payload.id}`,
          productId: payload.id,
        });
      }
    }
  };

  const chartData = chartMode === 'weekly' ? WEEKLY_SERIES : MONTHLY_SERIES;
  const maxChartVal = Math.max(...chartData.map((d) => d.value), 1);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {isPendingArtisan && (
        <div
          role="status"
          className="rounded-xl border border-[#C9A227]/50 bg-[#C9A227]/12 dark:bg-[#C9A227]/15 px-5 py-4 flex items-start gap-3"
        >
          <Clock className="w-5 h-5 text-[#9B7A14] dark:text-[#E1BC43] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-serif text-base font-bold text-[#3B2A20] dark:text-[#F6EFE3]">
              Your account is waiting for approval.
            </p>
            <p className="text-xs text-[#3B2A20]/80 dark:text-[#F3EAE0]/80 mt-0.5">
              You are viewing your Studio Dashboard in read-only mode. Publishing pieces, updating stock or pricing, and managing orders unlock automatically once our Guild Admin approves your application.
            </p>
          </div>
        </div>
      )}

      {/* Header & Studio Selector */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#3B2A20]/10 dark:border-[#F6EFE3]/10">
        <div>
          <p className="text-xs uppercase tracking-wider text-[#C2643F] font-semibold">
            Artisan Studio Portal {isPendingArtisan ? '· Read-Only Preview' : ''}
          </p>
          <h1 className="font-serif text-3xl font-bold mt-0.5">
            {activeArtisan?.name} — {activeArtisan?.city}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="artisan-studio-switch" className="text-xs font-semibold">
            Studio View:
          </label>
          <select
            id="artisan-studio-switch"
            value={activeArtisan?.id}
            disabled={!canEditArtisanDashboard}
            onChange={(e) =>
              dispatch({ type: 'SET_ACTIVE_ARTISAN', payload: e.target.value })
            }
            className="px-3 py-2 rounded-lg text-sm border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#FBF7F0] dark:bg-[#241C17] disabled:opacity-60"
          >
            {isPendingArtisan && activeArtisan ? (
              <option value={activeArtisan.id}>
                {activeArtisan.name} ({activeArtisan.craftFamily} · Pending)
              </option>
            ) : (
              approvedArtisans.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.craftFamily})
                </option>
              ))
            )}
          </select>
          <button
            type="button"
            onClick={openNewProductForm}
            disabled={!canEditArtisanDashboard}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-[#C2643F] text-[#FBF7F0] hover:bg-[#AA5332] disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            Add Craft Piece
          </button>
        </div>
      </div>

      {/* Overview KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Pieces Sold', value: String(totalSalesUnits), icon: ShoppingCart },
          { label: 'Gross Studio Revenue', value: formatINR(grossRevenue), icon: IndianRupee },
          { label: 'Active Orders', value: String(studioOrders.length), icon: Package },
          { label: 'Studio Profile Views', value: studioViews.toLocaleString('en-IN'), icon: Eye },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-5"
            >
              <div className="flex items-center justify-between text-xs text-[#3B2A20]/70 dark:text-[#F3EAE0]/70">
                <span>{kpi.label}</span>
                <Icon className="w-4 h-4 text-[#C2643F]" aria-hidden="true" />
              </div>
              <p className="font-serif text-2xl font-bold mt-2 tabular-nums">
                {kpi.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Sales Chart + Payout Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-8 rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="font-serif text-xl font-bold">Sales Over Time</h2>
              <p className="text-xs text-[#3B2A20]/65 dark:text-[#F3EAE0]/65">
                Direct craft sales trend (INR)
              </p>
            </div>
            <div className="inline-flex rounded-lg p-1 bg-[#EFE6D7] dark:bg-[#1A1411] text-xs">
              <button
                type="button"
                onClick={() => setChartMode('weekly')}
                className={`px-3 py-1 rounded-md font-semibold ${
                  chartMode === 'weekly' ? 'bg-[#FBF7F0] dark:bg-[#241C17] shadow-xs' : ''
                }`}
              >
                Weekly
              </button>
              <button
                type="button"
                onClick={() => setChartMode('monthly')}
                className={`px-3 py-1 rounded-md font-semibold ${
                  chartMode === 'monthly' ? 'bg-[#FBF7F0] dark:bg-[#241C17] shadow-xs' : ''
                }`}
              >
                Monthly
              </button>
            </div>
          </div>

          {/* Responsive SVG Bar & Trend Chart */}
          <div className="w-full overflow-x-auto">
            <svg
              viewBox="0 0 600 210"
              role="img"
              aria-label="Studio sales chart over time"
              className="w-full h-52 min-w-[420px]"
            >
              {chartData.map((d, idx) => {
                const barWidth = 48;
                const gap = (600 - chartData.length * barWidth) / (chartData.length + 1);
                const x = gap + idx * (barWidth + gap);
                const barHeight = Math.round((d.value / maxChartVal) * 140);
                const y = 165 - barHeight;
                return (
                  <g key={d.label}>
                    <rect
                      x={x}
                      y={y}
                      width={barWidth}
                      height={barHeight}
                      rx={6}
                      fill="#C2643F"
                      opacity={0.9}
                    />
                    <text
                      x={x + barWidth / 2}
                      y={y - 6}
                      textAnchor="middle"
                      fontSize="10"
                      fill="currentColor"
                      opacity="0.75"
                    >
                      ₹{(d.value / 1000).toFixed(1)}k
                    </text>
                    <text
                      x={x + barWidth / 2}
                      y={190}
                      textAnchor="middle"
                      fontSize="11"
                      fill="currentColor"
                      opacity="0.7"
                    >
                      {d.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </section>

        {/* Payout Summary */}
        <section className="lg:col-span-4 rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-6 flex flex-col justify-between space-y-4">
          <div>
            <h2 className="font-serif text-xl font-bold">Payout Summary</h2>
            <p className="text-xs text-[#3B2A20]/65 dark:text-[#F3EAE0]/65 mt-0.5">
              Settlement after {state.commissionRate}% guild commission
            </p>
          </div>

          <dl className="space-y-3 text-sm tabular-nums">
            <div className="flex justify-between">
              <dt className="text-[#3B2A20]/75 dark:text-[#F3EAE0]/75">Gross Craft Sales</dt>
              <dd className="font-semibold">{formatINR(grossRevenue)}</dd>
            </div>
            <div className="flex justify-between text-[#C2643F]">
              <dt>Guild Commission ({state.commissionRate}%)</dt>
              <dd>−{formatINR(commissionDeducted)}</dd>
            </div>
            <div className="flex justify-between pt-3 border-t border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 text-base font-bold text-[#6A8259] dark:text-[#9CB08B]">
              <dt>Net Studio Payout</dt>
              <dd>{formatINR(netPayout)}</dd>
            </div>
          </dl>

          <button
            type="button"
            disabled={!canEditArtisanDashboard}
            onClick={() =>
              showToast({
                title: 'Payout statement exported',
                description: `Net settlement ${formatINR(netPayout)} scheduled to studio bank.`,
                variant: 'success',
              })
            }
            className="w-full py-2.5 rounded-lg text-xs font-semibold bg-[#3B2A20] text-[#F6EFE3] dark:bg-[#C2643F] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Request Instant Bank Transfer
          </button>
        </section>
      </div>

      {/* Add / Edit Product Form Modal/Drawer */}
      {showForm && canEditArtisanDashboard && (
        <form
          onSubmit={handleSaveProduct}
          className="rounded-2xl border-2 border-[#C2643F]/40 bg-[#FBF7F0] dark:bg-[#241C17] p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-bold">
              {editingProductId ? 'Edit Craft Listing' : 'Publish New Craft Piece'}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-xs font-semibold text-[#C2643F] hover:underline"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="md:col-span-2">
              <label htmlFor="dash-p-name" className="block text-xs font-semibold mb-1">
                Product Name *
              </label>
              <input
                id="dash-p-name"
                type="text"
                value={pName}
                onChange={(e) => setPName(e.target.value)}
                placeholder="e.g., Sanganer Lotus Tea Pitcher"
                className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
              />
            </div>

            <div>
              <label htmlFor="dash-p-cat" className="block text-xs font-semibold mb-1">
                Category
              </label>
              <select
                id="dash-p-cat"
                value={pCategory}
                onChange={(e) => setPCategory(e.target.value as CraftCategory)}
                className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="dash-p-price" className="block text-xs font-semibold mb-1">
                Selling Price (₹) *
              </label>
              <input
                id="dash-p-price"
                type="number"
                value={pPrice}
                onChange={(e) => setPPrice(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
              />
            </div>

            <div>
              <label htmlFor="dash-p-orig" className="block text-xs font-semibold mb-1">
                Original Price (₹)
              </label>
              <input
                id="dash-p-orig"
                type="number"
                value={pOriginalPrice}
                onChange={(e) => setPOriginalPrice(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label htmlFor="dash-p-stock" className="block text-xs font-semibold mb-1">
                  Stock
                </label>
                <input
                  id="dash-p-stock"
                  type="number"
                  value={pStock}
                  onChange={(e) => setPStock(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
                />
              </div>
              <div>
                <label htmlFor="dash-p-hours" className="block text-xs font-semibold mb-1">
                  Hours
                </label>
                <input
                  id="dash-p-hours"
                  type="number"
                  value={pHours}
                  onChange={(e) => setPHours(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
                />
              </div>
              <div>
                <label htmlFor="dash-p-eco" className="block text-xs font-semibold mb-1">
                  Eco
                </label>
                <select
                  id="dash-p-eco"
                  value={pEco}
                  onChange={(e) => setPEco(e.target.value as EcoScore)}
                  className="w-full px-2 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
                >
                  {(['A', 'B', 'C', 'D', 'E'] as EcoScore[]).map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="md:col-span-2">
              <label htmlFor="dash-p-mat" className="block text-xs font-semibold mb-1">
                Materials (comma separated)
              </label>
              <input
                id="dash-p-mat"
                type="text"
                value={pMaterials}
                onChange={(e) => setPMaterials(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
              />
            </div>

            <div>
              <label htmlFor="dash-p-dim" className="block text-xs font-semibold mb-1">
                Dimensions
              </label>
              <input
                id="dash-p-dim"
                type="text"
                value={pDimensions}
                onChange={(e) => setPDimensions(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="dash-p-desc" className="block text-xs font-semibold mb-1">
                Description *
              </label>
              <textarea
                id="dash-p-desc"
                rows={3}
                value={pDescription}
                onChange={(e) => setPDescription(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
              />
            </div>

            <div>
              <p className="text-xs font-semibold mb-1">Product Image Upload Preview</p>
              <div className="flex items-center gap-3">
                <img
                  src={pImagePreview}
                  alt="Product preview"
                  className="w-20 h-16 rounded-lg object-cover border border-[#3B2A20]/15"
                />
                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-dashed border-[#3B2A20]/30 text-xs cursor-pointer hover:border-[#C2643F]">
                  <Upload className="w-3.5 h-3.5 text-[#C2643F]" />
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>
          </div>

          {formErr && <p className="text-xs text-[#C2643F]">{formErr}</p>}

          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#C2643F] text-[#FBF7F0]"
          >
            {editingProductId ? 'Save Listing Changes' : 'Publish to Marketplace'}
          </button>
        </form>
      )}

      {/* Product Management & Sponsored Listings Table */}
      <section className="rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-bold">
            Studio Listings &amp; Sponsored Boosts ({studioProducts.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="border-b border-[#3B2A20]/12 dark:border-[#F6EFE3]/12 text-xs uppercase text-[#3B2A20]/65 dark:text-[#F3EAE0]/65">
                <th className="py-2.5 pr-4">Piece</th>
                <th className="py-2.5 px-3 text-right">Price</th>
                <th className="py-2.5 px-3 text-right">Stock</th>
                <th className="py-2.5 px-3">Sponsored &amp; Daily Budget</th>
                <th className="py-2.5 pl-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#3B2A20]/8 dark:divide-[#F6EFE3]/10">
              {studioProducts.map((product) => (
                <tr key={product.id}>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 aspect-[4/3] rounded overflow-hidden shrink-0">
                        <CraftImage
                          src={product.image || product.images[0]}
                          alt={product.imageAlt || product.name}
                          category={product.category}
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold truncate max-w-[230px]">
                          {product.name}
                        </p>
                        <p className="text-xs text-[#3B2A20]/65 dark:text-[#F3EAE0]/65">
                          {product.category} · {product.salesCount} sold
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-right font-medium tabular-nums">
                    {formatINR(product.price)}
                  </td>
                  <td className="py-3 px-3 text-right tabular-nums">{product.stock}</td>
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={!canEditArtisanDashboard}
                        onClick={() =>
                          dispatch({
                            type: 'TOGGLE_SPONSORED',
                            payload: {
                              productId: product.id,
                              enabled: !product.sponsored.enabled,
                              dailyBudget: product.sponsored.dailyBudget,
                            },
                          })
                        }
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold disabled:opacity-50 disabled:cursor-not-allowed ${
                          product.sponsored.enabled
                            ? 'bg-[#C9A227]/25 text-[#8A6A0A] dark:text-[#E1BC43]'
                            : 'border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15'
                        }`}
                      >
                        <Megaphone className="w-3 h-3" />
                        {product.sponsored.enabled ? 'Active' : 'Off'}
                      </button>
                      <input
                        type="number"
                        aria-label={`Daily budget for ${product.name}`}
                        value={product.sponsored.dailyBudget}
                        disabled={!canEditArtisanDashboard}
                        min={100}
                        step={50}
                        onChange={(e) =>
                          dispatch({
                            type: 'TOGGLE_SPONSORED',
                            payload: {
                              productId: product.id,
                              enabled: product.sponsored.enabled,
                              dailyBudget: Number(e.target.value) || 100,
                            },
                          })
                        }
                        className="w-20 px-2 py-1 rounded text-xs border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411] tabular-nums disabled:opacity-50"
                      />
                    </div>
                  </td>
                  <td className="py-3 pl-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      disabled={!canEditArtisanDashboard}
                      onClick={() => openEditForm(product)}
                      aria-label={`Edit ${product.name}`}
                      className="p-1.5 rounded hover:text-[#C2643F] disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={!canEditArtisanDashboard}
                      onClick={() => {
                        dispatch({ type: 'DELETE_PRODUCT', payload: product.id });
                        showToast({ title: 'Listing removed', description: product.name });
                      }}
                      aria-label={`Delete ${product.name}`}
                      className="p-1.5 rounded hover:text-[#C2643F] ml-1 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Order Fulfillment + Buyer Messages Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-6 rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-6 space-y-4">
          <h2 className="font-serif text-xl font-bold">
            Studio Orders ({studioOrders.length})
          </h2>
          {studioOrders.length === 0 ? (
            <p className="text-sm text-[#3B2A20]/70 dark:text-[#F3EAE0]/70">
              No active orders for this studio yet.
            </p>
          ) : (
            <div className="space-y-3">
              {studioOrders.map((order) => (
                <div
                  key={order.id}
                  className="p-4 rounded-xl bg-[#F6EFE3] dark:bg-[#1A1411] space-y-2.5 text-xs"
                >
                  <div className="flex justify-between items-center">
                    <span className="font-mono font-semibold">{order.id}</span>
                    <span className="font-semibold text-[#6A8259] dark:text-[#9CB08B]">
                      {order.status}
                      {order.confirmedByArtisan && order.status === 'Placed'
                        ? ' · Confirmed'
                        : ''}
                    </span>
                  </div>
                  <p>
                    Buyer: {order.shippingAddress.fullName} ({order.shippingAddress.city})
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {order.status === 'Placed' && !order.confirmedByArtisan && (
                      <button
                        type="button"
                        disabled={!canEditArtisanDashboard}
                        onClick={() => {
                          if (!canEditArtisanDashboard) return;
                          dispatch({ type: 'CONFIRM_ORDER', payload: order.id });
                          emit({
                            type: 'order_confirmed',
                            title: `Order ${order.id} Confirmed`,
                            message: `${activeArtisan?.name || 'The artisan'} confirmed your order and began studio preparation.`,
                            link: '/orders',
                            orderId: order.id,
                          });
                        }}
                        className="px-2.5 py-1 rounded text-[11px] font-semibold bg-[#6A8259] text-[#FBF7F0] disabled:opacity-45 disabled:cursor-not-allowed"
                      >
                        Confirm Order
                      </button>
                    )}
                    {ORDER_STATUSES.map((st) => (
                      <button
                        key={st}
                        type="button"
                        disabled={!canEditArtisanDashboard}
                        onClick={() => {
                          if (!canEditArtisanDashboard) return;
                          dispatch({
                            type: 'UPDATE_ORDER_STATUS',
                            payload: { orderId: order.id, status: st },
                          });
                          const statusTypeMap: Partial<Record<OrderStatus, NotificationType>> = {
                            Packed: 'order_packed',
                            Shipped: 'order_shipped',
                            'Out for Delivery': 'order_out_for_delivery',
                            Delivered: 'order_delivered',
                          };
                          const notifType = statusTypeMap[st];
                          if (notifType) {
                            emit({
                              type: notifType,
                              title: `Order ${order.id} · ${st}`,
                              message: `${activeArtisan?.name || 'Studio'} updated order status to ${st}.`,
                              link: '/orders',
                              orderId: order.id,
                            });
                          } else {
                            showToast({
                              title: `${order.id} marked ${st}`,
                              variant: 'success',
                            });
                          }
                        }}
                        className={`px-2.5 py-1 rounded text-[11px] font-semibold disabled:opacity-45 disabled:cursor-not-allowed ${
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
          )}
        </section>

        <section className="lg:col-span-6 rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-6 space-y-4">
          <h2 className="font-serif text-xl font-bold flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-[#C2643F]" />
            Buyer Messages ({studioMessages.length})
          </h2>
          {studioMessages.length === 0 ? (
            <p className="text-sm text-[#3B2A20]/70 dark:text-[#F3EAE0]/70">
              Messages sent from your Artisan Profile appear here.
            </p>
          ) : (
            <div className="space-y-3">
              {studioMessages.map((msg) => (
                <div
                  key={msg.id}
                  className="p-4 rounded-xl bg-[#F6EFE3] dark:bg-[#1A1411] space-y-2 text-xs"
                >
                  <div className="flex justify-between font-semibold">
                    <span>{msg.subject}</span>
                    <span className="text-[#3B2A20]/60 dark:text-[#F3EAE0]/60">
                      {msg.createdAt}
                    </span>
                  </div>
                  <p className="text-[#3B2A20]/80 dark:text-[#F3EAE0]/80">
                    From {msg.buyerName}: “{msg.message}”
                  </p>
                  {msg.reply ? (
                    <p className="text-[#6A8259] dark:text-[#9CB08B] flex items-center gap-1 pt-1">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      Replied: {msg.reply}
                    </p>
                  ) : (
                    <div className="flex gap-2 pt-1">
                      <input
                        type="text"
                        readOnly={!canEditArtisanDashboard}
                        disabled={!canEditArtisanDashboard}
                        value={replyDrafts[msg.id] || ''}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({
                            ...prev,
                            [msg.id]: e.target.value,
                          }))
                        }
                        placeholder="Write studio reply…"
                        className="flex-1 px-2.5 py-1.5 rounded border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#FBF7F0] dark:bg-[#241C17] disabled:opacity-50"
                      />
                      <button
                        type="button"
                        disabled={!canEditArtisanDashboard}
                        onClick={() => {
                          if (!canEditArtisanDashboard) return;
                          const text = replyDrafts[msg.id]?.trim();
                          if (!text) return;
                          dispatch({
                            type: 'REPLY_BUYER_MESSAGE',
                            payload: { messageId: msg.id, reply: text },
                          });
                          showToast({ title: 'Reply sent to collector', variant: 'success' });
                        }}
                        className="px-3 py-1.5 rounded font-semibold bg-[#C2643F] text-[#FBF7F0] disabled:opacity-45 disabled:cursor-not-allowed"
                      >
                        Reply
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
