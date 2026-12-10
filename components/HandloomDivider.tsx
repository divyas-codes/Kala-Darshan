/**
 * Subtle handloom-inspired woven textile border divider for headers, footers, and section breaks.
 */
export function HandloomDivider({ className = '' }: { className?: string }) {
  return (
    <div
      className={`w-full overflow-hidden select-none ${className}`}
      aria-hidden="true"
    >
      <div className="handloom-border w-full opacity-80" />
    </div>
  );
}
