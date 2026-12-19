import { forwardRef, useEffect, useId, useRef } from 'react';
import Icon from './Icon';

/**
 * Input teks dengan label, pesan error, status valid, penghitung karakter,
 * tombol hapus, dan badge di kiri (mis. logo provider).
 * Error dihubungkan ke input lewat aria-describedby + aria-invalid.
 */
const TextField = forwardRef(function TextField(
  {
    label,
    id,
    value,
    onChange,
    error,
    warning,
    valid,
    validText = 'Valid',
    counter,
    hint,
    onClear,
    mono = false,
    leading,
    prefixText,
    className = '',
    inputClassName = '',
    hideLabel = false,
    ...props
  },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const msgId = `${inputId}-msg`;
  const hintId = `${inputId}-hint`;
  const hasMsg = Boolean(error || warning || valid || counter);

  const border = error ? 'border-error focus:ring-error' : valid ? 'border-success' : 'border-outline-variant';

  // Getarkan field setiap kali muncul pesan error baru
  const wrapRef = useRef(null);
  useEffect(() => {
    const el = wrapRef.current;
    if (!error || !el) return;
    el.classList.remove('animate-shake');
    void el.offsetWidth; // reflow agar animasi bisa diulang
    el.classList.add('animate-shake');
  }, [error]);

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      {label && (
        <label htmlFor={inputId} className={`font-label text-label-lg text-on-surface ${hideLabel ? 'sr-only' : ''}`}>
          {label}
        </label>
      )}
      <div ref={wrapRef} className="relative" onAnimationEnd={(e) => e.currentTarget.classList.remove('animate-shake')}>
        {leading && <span className="absolute left-3 top-1/2 -translate-y-1/2">{leading}</span>}
        {prefixText && (
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-label text-label-lg text-on-surface-variant">
            {prefixText}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          value={value}
          onChange={onChange}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={[hasMsg ? msgId : null, hint ? hintId : null].filter(Boolean).join(' ') || undefined}
          className={`field py-3 ${leading ? 'pl-16' : prefixText ? 'pl-11' : 'pl-4'} ${onClear && value ? 'pr-10' : 'pr-4'}
            ${mono ? 'font-mono text-mono-md tracking-wide' : 'text-body-lg'} ${border} ${inputClassName}`}
          {...props}
        />
        {onClear && value && (
          <button
            type="button"
            onClick={onClear}
            aria-label="Hapus isian"
            className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container-high"
          >
            <Icon name="close" className="text-[18px]" />
          </button>
        )}
      </div>
      {hasMsg && (
        <div id={msgId} className="flex items-start justify-between gap-2">
          {error ? (
            <span className="inline-flex animate-slide-up items-start gap-1 font-label text-label-sm text-error" role="alert">
              <Icon name="error" className="mt-px text-[14px]" />
              {error}
            </span>
          ) : warning ? (
            <span className="inline-flex items-start gap-1 font-label text-label-sm text-warning">
              <Icon name="warning" className="mt-px text-[14px]" />
              {warning}
            </span>
          ) : (
            <span className="font-label text-label-sm tabular-nums text-on-surface-variant">{counter}</span>
          )}
          {!error && !warning && valid && (
            <span className="inline-flex shrink-0 animate-pop-in items-center gap-1 font-label text-label-sm text-success">
              <Icon name="check_circle" className="text-[14px]" />
              {validText}
            </span>
          )}
          {(error || warning) && counter && (
            <span className="shrink-0 font-label text-label-sm tabular-nums text-on-surface-variant">{counter}</span>
          )}
        </div>
      )}
      {hint && (
        <p id={hintId} className="text-label-sm text-on-surface-variant">
          {hint}
        </p>
      )}
    </div>
  );
});

export default TextField;
