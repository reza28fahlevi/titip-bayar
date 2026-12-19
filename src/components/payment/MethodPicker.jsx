import { forwardRef } from 'react';
import Icon from '../ui/Icon';
import { banks } from '../../data/payment';
import { PAYMENT_METHODS } from '../../utils/payment';
import { formatRupiah } from '../../utils/format';

/**
 * Pilihan metode pembayaran (radio group) + pilihan bank untuk Virtual Account.
 * Dibungkus <fieldset> agar dibaca screen reader sebagai satu grup.
 */
const MethodPicker = forwardRef(function MethodPicker({ method, onMethod, bank, onBank, errors = {}, balance }, ref) {
  return (
    <fieldset
      ref={ref}
      tabIndex={-1}
      aria-describedby={errors.method ? 'method-error' : undefined}
      className={`stagger card flex flex-col gap-4 p-5 outline-none sm:p-6 ${errors.method ? '!border-error animate-shake' : ''}`}
    >
      <legend className="sr-only">Pilih metode pembayaran</legend>
      <h2 className="font-headline text-title-lg text-on-surface" aria-hidden="true">
        Pilih Metode Pembayaran
      </h2>

      {errors.method && (
        <p id="method-error" role="alert" className="-mt-1 inline-flex items-center gap-1.5 font-label text-label-md text-error">
          <Icon name="error" className="text-[16px]" />
          {errors.method}
        </p>
      )}

      {PAYMENT_METHODS.map((m) => {
        const selected = method === m.id;
        return (
          <div
            key={m.id}
            className={`rounded-lg transition-colors duration-state-change ${
              selected ? 'border-2 border-primary bg-primary/[0.06] shadow-[0_0_0_4px_rgb(var(--primary)/0.10)]' : 'border border-outline-variant bg-surface-container-lowest hover:border-primary/50'
            }`}
          >
            <label className="flex cursor-pointer items-center gap-3 p-4">
              <input
                type="radio"
                name="payment-method"
                value={m.id}
                checked={selected}
                onChange={() => onMethod(m.id)}
                className="h-4 w-4 shrink-0"
              />
              <span className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px] transition-colors ${selected ? 'bg-brand text-white shadow-brand' : 'bg-surface-container text-on-surface-variant'}`}>
                <Icon name={m.icon} fill={selected} className="text-[20px]" />
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="font-title text-title-md text-on-surface">{m.label}</span>
                <span className="text-label-md text-on-surface-variant">
                  {m.id === 'saldo' ? `Tanpa biaya admin · Saldo ${formatRupiah(balance)}` : m.desc}
                </span>
              </span>
            </label>

            {m.id === 'va' && selected && (
              <div className="flex flex-col gap-2 px-4 pb-4 sm:pl-11" role="radiogroup" aria-label="Pilih bank">
                <span className="font-label text-label-md text-on-surface-variant">Pilih bank:</span>
                <div className="flex flex-wrap gap-2">
                  {banks.map((b) => {
                    const active = bank === b.id;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => onBank(b.id)}
                        className={`chip ${
                          active
                            ? 'border-primary bg-primary text-on-primary'
                            : 'border-outline-variant bg-surface-container-lowest text-on-surface hover:border-primary'
                        }`}
                      >
                        {b.name}
                      </button>
                    );
                  })}
                </div>
                {errors.bank && (
                  <p role="alert" className="inline-flex items-center gap-1.5 font-label text-label-sm text-error">
                    <Icon name="error" className="text-[14px]" />
                    {errors.bank}
                  </p>
                )}
              </div>
            )}
          </div>
        );
      })}
    </fieldset>
  );
});

export default MethodPicker;
