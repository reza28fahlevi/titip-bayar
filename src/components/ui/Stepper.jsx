import Icon from './Icon';

export const PAYMENT_STEPS = ['Data', 'Rincian', 'Bayar', 'Selesai'];

/**
 * Indikator tahapan alur pembayaran: Data → Rincian → Bayar → Selesai.
 * @param {number} current indeks tahap aktif (0-based)
 */
export default function Stepper({ current = 0, steps = PAYMENT_STEPS }) {
  return (
    <nav aria-label="Tahapan pembayaran" className="no-print">
      <ol className="flex items-center gap-2 sm:gap-3">
        {steps.map((label, i) => {
          const done = i < current;
          const active = i === current;
          return (
            <li key={label} className={`flex items-center gap-2 sm:gap-3 ${i < steps.length - 1 ? 'flex-1' : ''}`}>
              <span className="flex shrink-0 items-center gap-2" aria-current={active ? 'step' : undefined}>
                <span
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-full font-label text-label-sm transition-colors duration-state-change
                    ${done || active ? 'bg-brand text-white shadow-brand' : 'border border-outline-variant bg-surface-container-lowest text-on-surface-variant'}
                    ${active ? 'animate-pop-in ring-4 ring-primary/15' : ''}`}
                >
                  {done ? <Icon name="check" className="text-[14px]" /> : i + 1}
                </span>
                <span
                  className={`font-label text-label-lg ${active ? 'text-primary' : done ? 'text-on-surface' : 'text-on-surface-variant'}
                    ${active ? '' : 'hidden sm:inline'}`}
                >
                  {label}
                </span>
              </span>
              {i < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`h-0.5 min-w-[12px] flex-1 rounded-full bg-outline-variant bg-brand bg-no-repeat transition-[background-size] duration-500 ease-surface-enter ${i < current ? '[background-size:100%_100%]' : '[background-size:0%_100%]'}`}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
