export default function DashboardLoading() {
  return (
    <div className="space-y-6" role="status" aria-live="polite" aria-label="Memuat dashboard">
      <div className="animate-pulse space-y-2">
        <div className="h-8 w-72 max-w-full rounded-lg bg-stone-200" />
        <div className="h-4 w-96 max-w-full rounded bg-stone-200/70" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="card animate-pulse p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <div className="h-3 w-24 rounded bg-stone-200" />
                <div className="h-7 w-16 rounded bg-stone-200" />
              </div>
              <div className="h-11 w-11 rounded-xl bg-stone-200" />
            </div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {[0, 1].map((i) => (
          <div key={i} className="card animate-pulse p-6">
            <div className="mb-4 h-5 w-48 rounded bg-stone-200" />
            <div className="h-64 rounded-lg bg-stone-100" />
          </div>
        ))}
      </div>
    </div>
  );
}
