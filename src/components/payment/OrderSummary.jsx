import CategoryIcon from '../ui/CategoryIcon';
import { formatRupiah } from '../../utils/format';

/**
 * Panel "Rincian Pembayaran": layanan, item tagihan, biaya admin, dan total.
 * Di desktop tampil sticky di sisi kanan.
 */
export default function OrderSummary({ order, adminFee, methodChosen = true, total, title = 'Rincian Pembayaran', children, className = '' }) {
  return (
    <aside className={`card flex flex-col gap-4 p-5 sm:p-6 lg:sticky lg:top-24 ${className}`}>
      <h2 className="font-headline text-title-lg font-extrabold tracking-tight text-on-surface">{title}</h2>

      <div className="flex items-center gap-3 rounded-md border border-outline-variant/60 bg-surface-container-low p-3.5">
        <CategoryIcon category={order.category} />
        <div className="flex min-w-0 flex-col">
          <span className="font-label text-label-lg text-on-surface">{order.title}</span>
          <span className="truncate font-mono text-mono-md text-on-surface-variant">
            {order.customerId} · {order.customerName}
          </span>
        </div>
      </div>

      <dl className="flex flex-col gap-2.5 text-body-md">
        {order.items.map((it) => (
          <div key={it.label} className="flex items-start justify-between gap-4">
            <dt className={it.danger ? 'text-error' : 'text-on-surface-variant'}>{it.label}</dt>
            <dd className={`shrink-0 font-label text-label-lg tabular-nums ${it.danger ? 'text-error' : 'text-on-surface'}`}>
              {formatRupiah(it.amount)}
            </dd>
          </div>
        ))}
        <div className="flex items-center justify-between gap-4">
          <dt className="text-on-surface-variant">Biaya Admin</dt>
          <dd className="font-label text-label-lg tabular-nums text-on-surface">
            {methodChosen ? formatRupiah(adminFee) : '—'}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-outline-variant pt-3">
          <dt className="font-title text-title-md text-on-surface">Total Bayar</dt>
          <dd key={total} className="animate-pop-in font-headline text-headline-md font-extrabold tracking-tight tabular-nums text-brand">{formatRupiah(total)}</dd>
        </div>
      </dl>
      {children}
    </aside>
  );
}
