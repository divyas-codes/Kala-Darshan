import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

/**
 * Accessible toast notification stack for cart, wishlist, coupon, order, return, and location feedback.
 */
export function ToastContainer() {
  const { state, dispatch } = useAppContext();

  if (state.toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none no-print"
    >
      {state.toasts.map((toast) => {
        const Icon =
          toast.variant === 'success'
            ? CheckCircle2
            : toast.variant === 'warning' || toast.variant === 'error'
            ? AlertCircle
            : Info;
        const iconColor =
          toast.variant === 'success'
            ? 'text-[#6A8259] dark:text-[#9CB08B]'
            : toast.variant === 'warning'
            ? 'text-[#C9A227]'
            : toast.variant === 'error'
            ? 'text-[#C2643F]'
            : 'text-[#C2643F]';

        return (
          <div
            key={toast.id}
            role="status"
            className="pointer-events-auto flex items-start gap-3 rounded-xl border border-[#3B2A20]/12 dark:border-[#F6EFE3]/15 bg-[#FBF7F0] dark:bg-[#241C17] text-[#3B2A20] dark:text-[#F3EAE0] px-4 py-3 shadow-lg craft-transition"
          >
            <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${iconColor}`} aria-hidden="true" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold leading-snug">{toast.title}</p>
              {toast.description && (
                <p className="text-xs text-[#3B2A20]/75 dark:text-[#F3EAE0]/75 mt-0.5 leading-relaxed">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dispatch({ type: 'REMOVE_TOAST', payload: toast.id })}
              aria-label="Dismiss notification"
              className="p-1 rounded-md text-[#3B2A20]/60 dark:text-[#F3EAE0]/60 hover:text-[#3B2A20] dark:hover:text-[#F3EAE0] focus-visible:outline-2 focus-visible:outline-[#C2643F]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
