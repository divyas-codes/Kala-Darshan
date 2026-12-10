import { useState } from 'react';
import { Check, RotateCcw, Upload } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { emit } from '../services/realtime.js';
import { ReturnStatus } from '../types';

const RETURN_STEPS: ReturnStatus[] = [
  'Requested',
  'Pickup Scheduled',
  'Received',
  'Refunded',
];

const REASONS = [
  'Transit damage or breakage',
  'Color or finish differs significantly',
  'Wrong item or dimension received',
  'Craft defect discovered on unboxing',
];

/**
 * Returns & Exchanges portal with item selector, reason dropdown,
 * photo upload preview, refund/exchange choice, and 4-step status tracker.
 */
export function ReturnsPage() {
  useDocumentTitle('Returns & Exchanges', 'Request a return or exchange and track pickup status.');

  const { state, dispatch, showToast } = useAppContext();

  const orderItems = state.orders
    .filter((o) => o.status !== 'Cancelled')
    .flatMap((o) =>
      o.items.map((item) => ({
        orderId: o.id,
        productId: item.productId,
        productName: item.productName,
      }))
    );

  const [selectedKey, setSelectedKey] = useState(
    orderItems[0] ? `${orderItems[0].orderId}::${orderItems[0].productId}` : ''
  );
  const [reason, setReason] = useState(REASONS[0]);
  const [resolution, setResolution] = useState<'Refund' | 'Exchange'>('Exchange');
  const [notes, setNotes] = useState('');
  const [photoPreview, setPhotoPreview] = useState('');
  const [error, setError] = useState('');

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPhotoPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedKey) {
      setError('Select an order item to return.');
      return;
    }
    if (notes.trim().length < 8) {
      setError('Please describe the issue briefly (minimum 8 characters).');
      return;
    }
    setError('');
    const [orderId, productId] = selectedKey.split('::');
    const match = orderItems.find(
      (x) => x.orderId === orderId && x.productId === productId
    );
    if (!match) return;

    const newId = `RET-2026-${Math.floor(200 + Math.random() * 799)}`;
    dispatch({
      type: 'SUBMIT_RETURN',
      payload: {
        id: newId,
        orderId,
        productId,
        productName: match.productName,
        reason,
        resolution,
        photoPreview: photoPreview || undefined,
        status: 'Requested',
        requestedAt: 'Just now',
        notes: notes.trim(),
      },
    });
    setNotes('');
    setPhotoPreview('');
    emit({
      type: 'return_requested',
      title: `Return ${newId} requested`,
      message: `${resolution} request logged for ${match.productName}. Studio pickup will be scheduled soon.`,
      link: '/returns',
      orderId,
      productId,
    });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="font-serif text-3xl font-bold mb-2">Returns &amp; Exchanges</h1>
      <p className="text-sm text-[#3B2A20]/75 dark:text-[#F3EAE0]/75 mb-8">
        14-day gentle return &amp; exchange window with insured studio pickup
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-6 rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-6 space-y-4"
        >
          <h2 className="font-serif text-xl font-semibold">Request Return or Exchange</h2>

          <div>
            <label htmlFor="return-item-select" className="block text-xs font-semibold mb-1">
              Select Order Item
            </label>
            <select
              id="return-item-select"
              value={selectedKey}
              onChange={(e) => setSelectedKey(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg text-sm border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
            >
              {orderItems.map((oi) => (
                <option
                  key={`${oi.orderId}::${oi.productId}`}
                  value={`${oi.orderId}::${oi.productId}`}
                >
                  {oi.orderId} — {oi.productName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="return-reason" className="block text-xs font-semibold mb-1">
              Reason
            </label>
            <select
              id="return-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg text-sm border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
            >
              {REASONS.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>

          <div>
            <p className="text-xs font-semibold mb-1.5">Preferred Resolution</p>
            <div className="flex gap-3">
              {(['Exchange', 'Refund'] as const).map((choice) => (
                <button
                  key={choice}
                  type="button"
                  onClick={() => setResolution(choice)}
                  className={`flex-1 py-2.5 rounded-lg text-sm font-semibold border craft-transition ${
                    resolution === choice
                      ? 'border-[#C2643F] bg-[#C2643F] text-[#FBF7F0]'
                      : 'border-[#3B2A20]/15 dark:border-[#F6EFE3]/15'
                  }`}
                >
                  {choice}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="return-notes" className="block text-xs font-semibold mb-1">
              Details for the Studio
            </label>
            <textarea
              id="return-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Explain packaging condition or desired replacement shade…"
              className="w-full px-3 py-2 rounded-lg text-sm border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">
              Upload Item Photo (optional)
            </label>
            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-dashed border-[#3B2A20]/30 dark:border-[#F6EFE3]/30 text-xs cursor-pointer hover:border-[#C2643F]">
              <Upload className="w-4 h-4 text-[#C2643F]" />
              <span>Choose image file</span>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="sr-only"
              />
            </label>
            {photoPreview && (
              <img
                src={photoPreview}
                alt="Uploaded return preview"
                className="mt-2 h-24 rounded-lg object-cover border border-[#3B2A20]/15"
              />
            )}
          </div>

          {error && <p className="text-xs text-[#C2643F]">{error}</p>}

          <button
            type="submit"
            className="w-full py-3 rounded-lg text-sm font-semibold bg-[#C2643F] text-[#FBF7F0] hover:bg-[#AA5332]"
          >
            Submit Return Request
          </button>
        </form>

        {/* Status Tracker List */}
        <div className="lg:col-span-6 space-y-4">
          <h2 className="font-serif text-xl font-semibold">Active Return Tracker</h2>
          {state.returns.length === 0 ? (
            <div className="rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-8 text-center">
              <RotateCcw className="w-8 h-8 mx-auto text-[#C2643F] mb-2" />
              <p className="text-sm">No return requests yet.</p>
            </div>
          ) : (
            state.returns.map((ret) => {
              const stepIdx = RETURN_STEPS.indexOf(ret.status);
              return (
                <article
                  key={ret.id}
                  className="rounded-xl border border-[#3B2A20]/12 dark:border-[#F6EFE3]/12 bg-[#FBF7F0] dark:bg-[#241C17] p-5 space-y-3"
                >
                  <div className="flex flex-wrap justify-between gap-2 text-xs">
                    <span className="font-mono font-semibold text-[#C2643F]">
                      {ret.id} · Order {ret.orderId}
                    </span>
                    <span className="text-[#3B2A20]/65 dark:text-[#F3EAE0]/65">
                      {ret.requestedAt}
                    </span>
                  </div>
                  <h3 className="font-serif text-base font-semibold">{ret.productName}</h3>
                  <p className="text-xs text-[#3B2A20]/75 dark:text-[#F3EAE0]/75">
                    {ret.resolution} · Reason: {ret.reason}
                  </p>
                  <p className="text-xs italic">{ret.notes}</p>
                  {ret.photoPreview && (
                    <img
                      src={ret.photoPreview}
                      alt="Submitted return photo"
                      className="h-20 rounded-md object-cover"
                    />
                  )}
                  <ol className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-[11px]">
                    {RETURN_STEPS.map((st, idx) => {
                      const done = idx <= stepIdx;
                      return (
                        <li
                          key={st}
                          className={`p-2 rounded-lg border flex items-center gap-1.5 ${
                            done
                              ? 'border-[#8A9A7B] bg-[#8A9A7B]/15 font-semibold'
                              : 'border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 opacity-55'
                          }`}
                        >
                          {done && <Check className="w-3 h-3 text-[#6A8259] shrink-0" />}
                          <span>{st}</span>
                        </li>
                      );
                    })}
                  </ol>
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
