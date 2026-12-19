import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

/**
 * Bar aksi tetap di bagian bawah layar mobile (di atas bottom navigation),
 * berisi ringkasan total + tombol aksi utama. Disembunyikan di desktop
 * karena panel ringkasan sudah tampil sticky di sisi kanan.
 *
 * Bar di-render lewat portal ke <body> supaya posisinya tidak terganggu oleh
 * animasi transform pada kontainer halaman. Karena itu visibilitasnya
 * mengikuti spacer: jika spacer tersembunyi (mis. form induk diberi atribut
 * `hidden`, atau layar desktop), bar ikut tidak ditampilkan.
 */
export default function MobileActionBar({ label, value, children }) {
  const spacerRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = spacerRef.current;
    if (!el) return undefined;
    const check = () => setVisible(el.offsetParent !== null);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <>
      <div ref={spacerRef} className="h-20 lg:hidden" aria-hidden="true" />
      {visible &&
        createPortal(
          <div className="no-print glass fixed inset-x-3 bottom-[calc(max(0.75rem,env(safe-area-inset-bottom))+4.5rem)] z-20 mx-auto max-w-xl animate-slide-up rounded-xl border border-outline-variant/70 px-4 py-3 shadow-float lg:hidden">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-label-sm text-on-surface-variant">{label}</p>
                <p key={value} className="animate-pop-in font-headline text-title-lg font-extrabold tabular-nums text-brand">
                  {value}
                </p>
              </div>
              <div className="shrink-0">{children}</div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
