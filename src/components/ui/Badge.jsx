import Icon from './Icon';
import { STATUS } from '../../utils/payment';

const TONES = {
  success: 'bg-success-container text-on-success-container',
  warning: 'bg-warning-container text-on-warning-container',
  error: 'bg-error-container text-on-error-container',
  neutral: 'bg-surface-container-high text-on-surface-variant',
  primary: 'bg-secondary-container text-on-secondary-container',
};

/** Badge kapsul (status, label). Selalu berisi teks agar tidak hanya mengandalkan warna. */
export default function Badge({ tone = 'neutral', icon, pulse = false, children, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 font-label text-label-sm ${TONES[tone]} ${className}`}
    >
      {pulse && (
        <span aria-hidden="true" className="relative inline-flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping-soft rounded-full bg-current" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-current" />
        </span>
      )}
      {icon && !pulse && <Icon name={icon} className="text-[14px]" />}
      {children}
    </span>
  );
}

/** Badge status transaksi: Berhasil / Menunggu / Kedaluwarsa / Gagal. */
export function StatusBadge({ status, labelOverride }) {
  const s = STATUS[status] ?? STATUS.pending;
  return (
    <Badge tone={s.tone} icon={s.icon} pulse={status === 'pending'}>
      {labelOverride ?? s.label}
    </Badge>
  );
}

/** Badge status tagihan: Lunas / Belum Lunas. */
export function PaidBadge({ paid, short = false }) {
  return paid ? (
    <Badge tone="success" icon="check_circle">Lunas</Badge>
  ) : (
    <Badge tone="error" icon="pending">{short ? 'Belum' : 'Belum Lunas'}</Badge>
  );
}
