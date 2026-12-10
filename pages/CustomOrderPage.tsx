import { useState } from 'react';
import { CheckCircle2, Palette, Upload } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { CraftCategory } from '../types';
import { formatINR } from '../utils/formatters';

const CRAFT_TYPES: CraftCategory[] = [
  'Pottery',
  'Weaving',
  'Wood Carving',
  'Jewelry',
  'Embroidery',
  'Metalwork',
  'Paintings',
  'Bidriware',
];

/**
 * Custom Craft Commission page allowing collectors to request bespoke dimensions,
 * natural dye palettes, budgets, and reference sketches directly from artisans.
 */
export function CustomOrderPage() {
  useDocumentTitle('Commission a Custom Piece', 'Request custom Indian handicrafts tailored to your space and palette.');

  const { state, dispatch, showToast } = useAppContext();

  const [productType, setProductType] = useState<CraftCategory>('Weaving');
  const [preferredArtisanId, setPreferredArtisanId] = useState('');
  const [size, setSize] = useState('');
  const [colors, setColors] = useState('');
  const [budget, setBudget] = useState('5500');
  const [deadline, setDeadline] = useState('2026-12-20');
  const [description, setDescription] = useState('');
  const [referenceImage, setReferenceImage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmedId, setConfirmedId] = useState<string | null>(null);

  const approvedArtisans = state.artisans.filter(
    (a) => a.approvalStatus === 'approved'
  );

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setReferenceImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!size.trim()) errs.size = 'Specify approximate dimensions or weight.';
    if (!colors.trim()) errs.colors = 'List desired dyes, metals, or wood tones.';
    if (Number(budget) < 1000) errs.budget = 'Minimum custom commission budget is ₹1,000.';
    if (!deadline) errs.deadline = 'Select a target completion date.';
    if (description.trim().length < 12)
      errs.description = 'Describe motifs, placement, or occasion.';

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setErrors({});
    const reqId = `CUST-${Math.floor(1000 + Math.random() * 8999)}`;
    dispatch({
      type: 'SUBMIT_CUSTOM_ORDER',
      payload: {
        id: reqId,
        productType,
        preferredArtisanId: preferredArtisanId || undefined,
        size: size.trim(),
        colors: colors.trim(),
        budget: Number(budget),
        deadline,
        description: description.trim(),
        referenceImage: referenceImage || undefined,
        status: 'Submitted',
        createdAt: 'Today',
      },
    });
    setConfirmedId(reqId);
    setSize('');
    setColors('');
    setDescription('');
    setReferenceImage('');
    showToast({
      title: `Custom request ${reqId} submitted`,
      description: 'Our craft guild will match you with a studio within 24 hours.',
      variant: 'success',
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-wider text-[#C2643F] font-semibold">
          Bespoke Studio Commissions
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold mt-1">
          Commission a Custom Handicraft
        </h1>
        <p className="text-sm text-[#3B2A20]/75 dark:text-[#F3EAE0]/75 mt-2 max-w-2xl">
          Work directly with our verified studios on custom tableware sets, architectural timber reliefs, bridal weaves, or monogrammed silverware.
        </p>
      </div>

      {confirmedId && (
        <div className="mb-8 rounded-xl border border-[#8A9A7B]/50 bg-[#8A9A7B]/12 p-5 flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-[#6A8259] shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-sm">
              Commission Brief {confirmedId} Received
            </p>
            <p className="text-xs text-[#3B2A20]/80 dark:text-[#F3EAE0]/80 mt-0.5">
              We have shared your specifications and reference image with our master artisans. Expect a studio quote and timeline shortly.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-6 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="custom-type" className="block text-xs font-semibold mb-1">
                Craft Category
              </label>
              <select
                id="custom-type"
                value={productType}
                onChange={(e) => setProductType(e.target.value as CraftCategory)}
                className="w-full px-3 py-2.5 rounded-lg text-sm border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
              >
                {CRAFT_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="custom-artisan" className="block text-xs font-semibold mb-1">
                Preferred Artisan (optional)
              </label>
              <select
                id="custom-artisan"
                value={preferredArtisanId}
                onChange={(e) => setPreferredArtisanId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg text-sm border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
              >
                <option value="">Any master in this craft</option>
                {approvedArtisans.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.craftFamily} · {a.city})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="custom-size" className="block text-xs font-semibold mb-1">
                Desired Size / Dimensions *
              </label>
              <input
                id="custom-size"
                type="text"
                value={size}
                onChange={(e) => setSize(e.target.value)}
                placeholder="e.g., 180 cm × 120 cm or Set of 8 plates"
                className="w-full px-3 py-2 rounded-lg text-sm border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
              />
              {errors.size && <p className="text-xs text-[#C2643F] mt-1">{errors.size}</p>}
            </div>

            <div>
              <label htmlFor="custom-colors" className="block text-xs font-semibold mb-1">
                Colors / Natural Finishes *
              </label>
              <input
                id="custom-colors"
                type="text"
                value={colors}
                onChange={(e) => setColors(e.target.value)}
                placeholder="e.g., Terracotta, natural indigo, matte brass"
                className="w-full px-3 py-2 rounded-lg text-sm border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
              />
              {errors.colors && <p className="text-xs text-[#C2643F] mt-1">{errors.colors}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="custom-budget" className="block text-xs font-semibold mb-1">
                Target Budget (₹) *
              </label>
              <input
                id="custom-budget"
                type="number"
                min={1000}
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-sm border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411] tabular-nums"
              />
              {errors.budget && <p className="text-xs text-[#C2643F] mt-1">{errors.budget}</p>}
            </div>

            <div>
              <label htmlFor="custom-deadline" className="block text-xs font-semibold mb-1">
                Target Delivery Date *
              </label>
              <input
                id="custom-deadline"
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-sm border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
              />
              {errors.deadline && <p className="text-xs text-[#C2643F] mt-1">{errors.deadline}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="custom-desc" className="block text-xs font-semibold mb-1">
              Craft Brief &amp; Motif Notes *
            </label>
            <textarea
              id="custom-desc"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Share motif preferences, room lighting, or gifting date…"
              className="w-full px-3 py-2 rounded-lg text-sm border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
            />
            {errors.description && (
              <p className="text-xs text-[#C2643F] mt-1">{errors.description}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">
              Reference Image / Sketch
            </label>
            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-dashed border-[#3B2A20]/30 dark:border-[#F6EFE3]/30 text-xs cursor-pointer hover:border-[#C2643F]">
              <Upload className="w-4 h-4 text-[#C2643F]" />
              <span>Upload sketch or room photo</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="sr-only"
              />
            </label>
            {referenceImage && (
              <img
                src={referenceImage}
                alt="Custom order reference"
                className="mt-2 h-24 rounded-lg object-cover border border-[#3B2A20]/15"
              />
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-lg text-sm font-semibold bg-[#C2643F] text-[#FBF7F0] hover:bg-[#AA5332]"
          >
            Submit Custom Order Brief
          </button>
        </form>

        {/* Submitted Requests & Process */}
        <aside className="lg:col-span-5 space-y-5">
          <div className="rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-6 space-y-3">
            <h2 className="font-serif text-lg font-semibold flex items-center gap-2">
              <Palette className="w-5 h-5 text-[#C2643F]" />
              How Commissions Work
            </h2>
            <ol className="text-xs space-y-2 text-[#3B2A20]/80 dark:text-[#F3EAE0]/80 list-decimal pl-4">
              <li>Share dimensions, materials, and target budget.</li>
              <li>An artisan guild coordinator matches you within 24 hours.</li>
              <li>Receive progress photos from the kiln, loom, or workbench.</li>
              <li>Delivered with a signed bespoke Craft Passport.</li>
            </ol>
          </div>

          {state.customOrders.length > 0 && (
            <div className="rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-6 space-y-3">
              <h2 className="font-serif text-lg font-semibold">
                Your Commission Requests ({state.customOrders.length})
              </h2>
              {state.customOrders.map((req) => (
                <div
                  key={req.id}
                  className="p-3 rounded-lg bg-[#F6EFE3] dark:bg-[#1A1411] text-xs space-y-1"
                >
                  <div className="flex justify-between font-semibold">
                    <span className="font-mono text-[#C2643F]">{req.id}</span>
                    <span>{req.status}</span>
                  </div>
                  <p className="font-semibold">
                    {req.productType} · {req.size}
                  </p>
                  <p className="text-[#3B2A20]/75 dark:text-[#F3EAE0]/75">
                    Budget {formatINR(req.budget)} · Target {req.deadline}
                  </p>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
