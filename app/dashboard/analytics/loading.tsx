export default function AnalyticsLoading() {
  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden md:block w-64 border-r bg-muted/30 flex-shrink-0" />
      <div className="flex-1 flex flex-col">
        <div className="h-16 border-b" />
        <main className="flex-1 p-6 space-y-6">
          <div>
            <div className="h-8 w-32 bg-muted rounded animate-pulse" />
            <div className="h-4 w-64 bg-muted rounded animate-pulse mt-2" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="rounded-xl border bg-card p-4 h-[88px] animate-pulse"
              />
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 rounded-xl border bg-card p-6 h-[360px] animate-pulse" />
            <div className="rounded-xl border bg-card p-6 h-[360px] animate-pulse" />
          </div>
        </main>
      </div>
    </div>
  );
}
