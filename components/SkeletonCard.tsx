/**
 * Loading skeleton placeholders matching product card and table row geometry.
 */
export function ProductSkeletonCard() {
  return (
    <div
      aria-hidden="true"
      className="rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] overflow-hidden"
    >
      <div className="aspect-[4/3] bg-[#3B2A20]/8 dark:bg-[#F6EFE3]/8" />
      <div className="p-4 space-y-2.5">
        <div className="h-3 w-28 rounded bg-[#3B2A20]/10 dark:bg-[#F6EFE3]/10" />
        <div className="h-4 w-4/5 rounded bg-[#3B2A20]/12 dark:bg-[#F6EFE3]/12" />
        <div className="h-3 w-1/2 rounded bg-[#3B2A20]/8 dark:bg-[#F6EFE3]/8" />
        <div className="pt-2 flex items-center justify-between">
          <div className="h-5 w-20 rounded bg-[#3B2A20]/12 dark:bg-[#F6EFE3]/12" />
          <div className="h-8 w-24 rounded-lg bg-[#3B2A20]/10 dark:bg-[#F6EFE3]/10" />
        </div>
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <ProductSkeletonCard key={idx} />
      ))}
    </div>
  );
}
