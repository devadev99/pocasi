import { AlertTriangle, Home, RefreshCw, WifiOff } from 'lucide-react';
import type { AppErrorState } from '../types/weather';

interface ErrorStateProps {
  error: AppErrorState;
  isRetrying: boolean;
  onRetry: () => void;
  onGoHome: () => void;
}

export function ErrorState({
  error,
  isRetrying,
  onRetry,
  onGoHome,
}: ErrorStateProps) {
  const isOffline = error.kind === 'offline';
  const Icon = isOffline ? WifiOff : AlertTriangle;

  return (
    <div
      role="alert"
      className="glass-card mx-auto my-10 max-w-2xl rounded-3xl p-8 text-center sm:p-10"
    >
      <div
        className={`mx-auto flex h-20 w-20 items-center justify-center rounded-3xl ${
          isOffline
            ? 'bg-amber-500/15 text-amber-600 dark:text-amber-300'
            : 'bg-red-500/15 text-red-600 dark:text-red-300'
        }`}
      >
        <Icon size={40} strokeWidth={1.8} />
      </div>
      <h2 className="font-display mt-6 text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
        {isOffline ? 'Jste offline' : 'Předpověď se nepodařila načíst'}
      </h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
        {error.message}
      </p>
      {isOffline && (
        <p className="mx-auto mt-2 max-w-md text-xs text-slate-500 dark:text-slate-400">
          Tip: Po obnovení připojení aplikace načte data automaticky. Poslední stažená
          města se ukládají do mezipaměti prohlížeče.
        </p>
      )}
      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onRetry}
          disabled={isRetrying}
          className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-sky-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-500/25 transition hover:bg-sky-600 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          <RefreshCw size={18} className={isRetrying ? 'animate-spin' : ''} />
          {isRetrying ? 'Načítání…' : 'Zkusit znovu'}
        </button>
        <button
          type="button"
          onClick={onGoHome}
          className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-300/70 bg-white/60 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-white sm:w-auto dark:border-slate-600 dark:bg-slate-800/60 dark:text-slate-100 dark:hover:bg-slate-800"
        >
          <Home size={18} />
          Přejít na Hradec Králové
        </button>
      </div>
    </div>
  );
}
