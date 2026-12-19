/** Blok skeleton untuk loading konten. */
export default function Skeleton({ className = 'h-4 w-full' }) {
  return <div className={`skeleton ${className}`} aria-hidden="true" />;
}

/** Skeleton kartu rincian (dipakai saat cek tagihan). */
export function SkeletonCard({ rows = 5 }) {
  return (
    <div className="flex flex-col gap-4" role="status" aria-label="Memuat data">
      <div className="flex items-center gap-3">
        <Skeleton className="h-10 w-10 !rounded-full" />
        <Skeleton className="h-5 w-48" />
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center justify-between gap-6">
          <Skeleton className="h-4 w-24" />
          <Skeleton className={`h-4 ${i % 2 ? 'w-40' : 'w-28'}`} />
        </div>
      ))}
      <Skeleton className="mt-2 h-11 w-full !rounded-full" />
      <span className="sr-only">Memuat…</span>
    </div>
  );
}
