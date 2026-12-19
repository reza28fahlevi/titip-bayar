import { createPortal } from 'react-dom';
import Spinner from '../ui/Spinner';

/** Overlay layar penuh saat pembayaran diproses — mencegah klik ganda. */
export default function ProcessingOverlay({ open, text = 'Memproses pembayaran…' }) {
  if (!open) return null;
  return createPortal(
    <div className="no-print fixed inset-0 z-[65] flex animate-fade-in items-center justify-center bg-black/50 p-6">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-busy="true"
        aria-live="assertive"
        aria-label={text}
        className="flex w-full max-w-xs animate-scale-in flex-col items-center gap-3 rounded-lg bg-surface-container-lowest p-7 text-center shadow-xl"
      >
        <Spinner className="h-10 w-10 text-primary" />
        <p className="font-title text-title-md text-on-surface">{text}</p>
        <p className="text-body-md text-on-surface-variant">Jangan tutup atau muat ulang halaman ini.</p>
      </div>
    </div>,
    document.body,
  );
}
