/**
 * Bar aksi tetap di bagian bawah layar mobile (di atas bottom navigation),
 * berisi ringkasan total + tombol aksi utama. Disembunyikan di desktop
 * karena panel ringkasan sudah tampil sticky di sisi kanan.
 */
export default function MobileActionBar({ label, value, children }) {
  return (
    <>
      <div className="h-24 lg:hidden" aria-hidden="true" />
      <div className="no-print fixed inset-x-0 bottom-16 z-20 border-t border-outline-variant bg-surface-container-lowest/95 px-4 py-3 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-label-sm text-on-surface-variant">{label}</p>
            <p className="font-headline text-title-lg tabular-nums text-primary">{value}</p>
          </div>
          <div className="shrink-0">{children}</div>
        </div>
      </div>
    </>
  );
}
