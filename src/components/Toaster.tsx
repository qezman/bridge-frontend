import { Info, X } from "lucide-react";
import { useStore } from "../lib/store";
import { dismissToast, toastStore } from "../state/toasts";
import { strings } from "../content/strings";

// The live region stays mounted so screen readers announce toasts added later
export function Toaster() {
  const toasts = useStore(toastStore);
  return (
    <div
      className="pointer-events-none fixed inset-x-gutter bottom-[calc(var(--spacing-bar)+env(safe-area-inset-bottom)+0.75rem)] z-40 flex flex-col items-center gap-2 md:bottom-6"
      role="status"
      aria-live="polite"
    >
      {toasts.map(({ id, message, icon: Icon = Info }) => (
        <div
          key={id}
          className="pointer-events-auto flex min-h-14 w-[min(100%,26rem)] animate-toast-in items-center gap-3 rounded-control bg-surface-inverse py-2 pr-2 pl-4 text-ink-inverse shadow-raised"
        >
          <Icon size={20} aria-hidden="true" />
          <p className="flex-1 text-sm font-bold">{message}</p>
          <button
            type="button"
            className="grid size-tap place-items-center rounded-full text-inherit opacity-85 hover:opacity-100"
            onClick={() => dismissToast(id)}
          >
            <X size={18} aria-hidden="true" />
            <span className="sr-only">{strings.common.close}</span>
          </button>
        </div>
      ))}
    </div>
  );
}
