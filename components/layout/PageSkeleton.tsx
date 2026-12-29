export function PageSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading">
      <div className="space-y-2">
        <div className="h-4 w-24 animate-pulse rounded bg-brand-100" />
        <div className="h-8 w-56 animate-pulse rounded bg-brand-100" />
        <div className="h-4 w-72 max-w-full animate-pulse rounded bg-brand-50" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="rounded-2xl border border-line bg-surface p-4">
            <div className="h-4 w-24 animate-pulse rounded bg-brand-50" />
            <div className="mt-3 h-7 w-32 animate-pulse rounded bg-brand-100" />
          </div>
        ))}
      </div>
      <div className="rounded-2xl border border-line bg-surface p-5">
        <div className="h-5 w-40 animate-pulse rounded bg-brand-100" />
        <div className="mt-4 space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-10 animate-pulse rounded-xl bg-brand-50" />
          ))}
        </div>
      </div>
    </div>
  );
}
