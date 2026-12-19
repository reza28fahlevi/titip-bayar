import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import Icon from './Icon';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Modal aksesibel:
 * - Mobile: bottom sheet (muncul dari bawah). Desktop: dialog di tengah.
 * - role="dialog" + aria-modal, fokus terperangkap di dalam modal (focus trap)
 * - Tutup dengan Esc atau klik backdrop; fokus dikembalikan ke elemen pemicu
 */
export default function Modal({ open, onClose, title, children, footer, size = 'md', dismissible = true }) {
  const panelRef = useRef(null);
  const titleId = useId();
  const lastFocused = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return undefined;
    lastFocused.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Fokus ke elemen pertama di dalam modal
    const t = setTimeout(() => {
      const first = panelRef.current?.querySelector('[data-autofocus]') ?? panelRef.current?.querySelector(FOCUSABLE);
      (first ?? panelRef.current)?.focus();
    }, 20);

    const onKey = (e) => {
      if (e.key === 'Escape' && dismissible) {
        e.stopPropagation();
        onCloseRef.current?.();
      }
      if (e.key === 'Tab' && panelRef.current) {
        const items = [...panelRef.current.querySelectorAll(FOCUSABLE)];
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      lastFocused.current?.focus?.();
    };
  }, [open, dismissible]);

  if (!open) return null;

  const width = size === 'lg' ? 'sm:max-w-xl' : size === 'sm' ? 'sm:max-w-sm' : 'sm:max-w-md';

  return createPortal(
    <div className="no-print fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-4">
      <div
        className="absolute inset-0 animate-fade-in bg-slate-950/50 backdrop-blur-sm"
        onClick={dismissible ? onClose : undefined}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        tabIndex={-1}
        className={`relative flex max-h-[92vh] w-full ${width} animate-sheet-up flex-col overflow-hidden rounded-t-xl border border-outline-variant
          bg-surface-container-lowest shadow-float sm:animate-scale-in sm:rounded-xl`}
      >
        <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-outline-variant sm:hidden" aria-hidden="true" />
        {title && (
          <div className="flex items-center justify-between gap-3 border-b border-outline-variant px-5 py-4">
            <h2 id={titleId} className="font-headline text-title-lg text-on-surface">
              {title}
            </h2>
            {dismissible && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup"
                className="-mr-2 inline-flex h-9 w-9 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container-high"
              >
                <Icon name="close" />
              </button>
            )}
          </div>
        )}
        <div className="overflow-y-auto px-5 py-4">{children}</div>
        {footer && (
          <div className="flex flex-col-reverse gap-2 border-t border-outline-variant px-5 py-4 sm:flex-row sm:justify-end">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
