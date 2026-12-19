import Icon from './Icon';

/** Tampilan kosong / error yang menjelaskan alasan + satu aksi lanjutan. */
export default function EmptyState({ icon = 'inbox', title, message, action, tone = 'neutral', className = '' }) {
  const iconCls =
    tone === 'error'
      ? 'bg-error-container text-on-error-container'
      : tone === 'success'
        ? 'bg-success-container text-on-success-container'
        : 'bg-secondary-container text-on-secondary-container';
  return (
    <div className={`flex flex-col items-center justify-center gap-3 px-4 py-10 text-center ${className}`}>
      <span className={`inline-flex h-14 w-14 items-center justify-center rounded-full ${iconCls}`}>
        <Icon name={icon} className="text-[28px]" />
      </span>
      {title && <h3 className="font-headline text-title-lg text-on-surface text-balance">{title}</h3>}
      {message && <p className="max-w-sm text-body-md text-on-surface-variant text-pretty">{message}</p>}
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}
