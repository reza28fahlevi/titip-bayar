/**
 * Daftar label–nilai (<dl>) untuk rincian tagihan/struk.
 * rows: [label, value, { mono?, danger?, bold? }][]
 */
export default function DetailList({ rows, className = '', dense = false }) {
  return (
    <dl className={`flex flex-col ${dense ? 'gap-2' : 'gap-3'} text-body-md ${className}`}>
      {rows.map(([label, value, opt = {}]) => (
        <div key={label} className="flex items-start justify-between gap-4">
          <dt className={opt.danger ? 'text-error' : 'text-on-surface-variant'}>{label}</dt>
          <dd
            className={`text-right break-words min-w-0
              ${opt.mono ? 'font-mono text-mono-md' : ''}
              ${opt.danger ? 'font-label text-label-lg text-error tabular-nums' : 'text-on-surface'}
              ${opt.bold ? 'font-label text-label-lg tabular-nums' : ''}`}
          >
            {value ?? '-'}
          </dd>
        </div>
      ))}
    </dl>
  );
}
