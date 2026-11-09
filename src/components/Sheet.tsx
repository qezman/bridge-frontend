import { useEffect, useId, useRef, type MouseEvent, type ReactNode } from "react";
import { X } from "lucide-react";
import { strings } from "../content/strings";

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

// Built on <dialog>, so the browser handles the focus trap, Escape and the inert background
export function Sheet({ open, onClose, title, children }: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // A click on the dialog itself, not its panel, is a backdrop click
  const handleClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === ref.current) onClose();
  };

  return (
    <dialog
      ref={ref}
      className="m-0 mt-auto max-h-[90dvh] w-full max-w-full rounded-t-sheet border-0 bg-surface p-0 text-ink shadow-raised backdrop:bg-scrim open:animate-sheet-up open:backdrop:animate-fade-in sm:m-auto sm:w-[min(28rem,calc(100%-2*var(--spacing-gutter)))] sm:rounded-sheet sm:open:animate-sheet-in"
      aria-labelledby={titleId}
      onClose={onClose}
      onCancel={onClose}
      onClick={handleClick}
    >
      <div className="flex flex-col gap-4 px-gutter pt-6 pb-[calc(2rem+env(safe-area-inset-bottom))] sm:px-6 sm:pb-8">
        <div className="flex items-start justify-between gap-4">
          <h2 id={titleId} className="pt-2 text-title-sm">
            {title}
          </h2>
          <button
            type="button"
            className="-mt-2 -mr-2 grid size-tap place-items-center rounded-full text-ink-soft hover:bg-surface-sunken"
            onClick={onClose}
          >
            <X size={22} aria-hidden="true" />
            <span className="sr-only">{strings.common.close}</span>
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
