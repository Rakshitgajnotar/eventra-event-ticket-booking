export function EventCardSkeleton() {
  return (
    <div className="glass-card overflow-hidden rounded-3xl animate-pulse bg-white">
      <div className="aspect-[16/10] bg-slate-200/80" />
      <div className="p-5 space-y-4">
        <div className="h-5 w-4/5 rounded-lg bg-slate-200" />
        <div className="space-y-2">
          <div className="h-3.5 w-3/5 rounded-lg bg-slate-100" />
          <div className="h-3.5 w-2/5 rounded-lg bg-slate-100" />
        </div>
        <div className="pt-3 border-t border-slate-100 space-y-2.5">
          <div className="h-1.5 w-full rounded-full bg-slate-100" />
          <div className="h-10 w-full rounded-xl bg-slate-100" />
        </div>
      </div>
    </div>
  );
}

export function LoadingSkeleton({ count = 6, type = 'card' }) {
  if (type === 'stat') {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="glass-card rounded-3xl p-6 animate-pulse space-y-3 bg-white">
            <div className="h-4 w-24 rounded bg-slate-200" />
            <div className="h-8 w-32 rounded bg-slate-200" />
            <div className="h-3 w-20 rounded bg-slate-100" />
          </div>
        ))}
      </div>
    );
  }

  if (type === 'table') {
    return (
      <div className="glass-card rounded-3xl p-6 space-y-4 animate-pulse bg-white">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="h-12 w-full rounded-xl bg-slate-100" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <EventCardSkeleton key={i} />
      ))}
    </div>
  );
}
