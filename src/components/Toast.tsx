import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: number;
  message: string;
  tone: 'info' | 'success' | 'warning';
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;

  const Icon =
    toast.tone === 'success'
      ? CheckCircle2
      : toast.tone === 'warning'
        ? AlertTriangle
        : Info;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-1/2 z-[60] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 sm:bottom-6"
    >
      <div
        className={`flex items-start gap-3 rounded-2xl border px-4 py-3.5 shadow-2xl backdrop-blur-xl ${
          toast.tone === 'warning'
            ? 'border-amber-400/50 bg-amber-50/95 text-amber-900 dark:border-amber-500/40 dark:bg-amber-950/90 dark:text-amber-100'
            : toast.tone === 'success'
              ? 'border-emerald-400/50 bg-emerald-50/95 text-emerald-900 dark:border-emerald-500/40 dark:bg-emerald-950/90 dark:text-emerald-100'
              : 'border-sky-400/40 bg-white/95 text-slate-800 dark:border-sky-500/40 dark:bg-slate-900/95 dark:text-slate-100'
        }`}
      >
        <Icon size={20} className="mt-0.5 shrink-0" />
        <p className="flex-1 text-sm font-medium leading-snug">{toast.message}</p>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Zavřít oznámení"
          className="rounded-lg p-0.5 opacity-60 transition hover:opacity-100"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
