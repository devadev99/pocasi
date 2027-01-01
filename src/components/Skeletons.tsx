export function DashboardSkeleton() {
  return (
    <div
      className="space-y-6"
      aria-busy="true"
      aria-live="polite"
      aria-label="Načítání předpovědi počasí"
    >
      <span className="sr-only">Načítání předpovědi počasí…</span>

      <div className="glass-card animate-pulse rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-3">
            <div className="h-8 w-52 rounded-xl bg-slate-300/60 dark:bg-slate-700/60" />
            <div className="h-4 w-64 rounded-lg bg-slate-200/80 dark:bg-slate-800" />
          </div>
          <div className="h-10 w-36 rounded-xl bg-slate-200/80 dark:bg-slate-800" />
        </div>
        <div className="mt-8 flex flex-col justify-between gap-8 sm:flex-row sm:items-center">
          <div className="flex items-center gap-6">
            <div className="h-28 w-28 rounded-full bg-slate-200/90 dark:bg-slate-800" />
            <div className="space-y-3">
              <div className="h-20 w-40 rounded-2xl bg-slate-300/60 dark:bg-slate-700/60" />
              <div className="h-6 w-48 rounded-lg bg-slate-200/80 dark:bg-slate-800" />
            </div>
          </div>
          <div className="grid w-full max-w-md grid-cols-2 gap-3">
            <div className="h-20 rounded-2xl bg-slate-200/70 dark:bg-slate-800" />
            <div className="h-20 rounded-2xl bg-slate-200/70 dark:bg-slate-800" />
            <div className="h-20 rounded-2xl bg-slate-200/70 dark:bg-slate-800" />
            <div className="h-20 rounded-2xl bg-slate-200/70 dark:bg-slate-800" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 7 }, (_, i) => (
          <div
            key={i}
            className={`glass-card animate-pulse rounded-3xl p-5 ${
              i === 0 ? 'sm:col-span-2 lg:col-span-2' : ''
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-slate-200 dark:bg-slate-800" />
              <div className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-800" />
            </div>
            <div className="mt-5 h-9 w-28 rounded-xl bg-slate-300/60 dark:bg-slate-700/60" />
            <div className="mt-4 h-3 w-40 max-w-full rounded bg-slate-200 dark:bg-slate-800" />
          </div>
        ))}
      </div>

      <div className="glass-card animate-pulse rounded-3xl p-6">
        <div className="h-6 w-56 rounded-lg bg-slate-300/60 dark:bg-slate-700/60" />
        <div className="mt-5 flex gap-3 overflow-hidden">
          {Array.from({ length: 10 }, (_, i) => (
            <div
              key={i}
              className="h-36 w-24 shrink-0 rounded-2xl bg-slate-200/80 dark:bg-slate-800"
            />
          ))}
        </div>
        <div className="mt-8 h-64 w-full rounded-2xl bg-slate-200/60 dark:bg-slate-800/70" />
      </div>

      <div className="glass-card space-y-3 rounded-3xl p-6">
        <div className="h-6 w-52 animate-pulse rounded-lg bg-slate-300/60 dark:bg-slate-700/60" />
        {Array.from({ length: 6 }, (_, i) => (
          <div
            key={i}
            className="h-16 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-slate-800"
          />
        ))}
      </div>
    </div>
  );
}
