import { useState } from 'react';
import Icon from './Icon';
import Spinner from './Spinner';

const VARIANTS = {
  primary: 'btn-shine bg-brand text-white shadow-brand hover:-translate-y-px hover:brightness-110 hover:shadow-brand-lg',
  tonal: 'bg-secondary-container text-on-secondary-container hover:opacity-90',
  outline: 'bg-surface-container-lowest border border-outline-variant text-on-surface hover:border-primary/50 hover:bg-surface-container-low',
  ghost: 'text-primary hover:bg-secondary-container/60',
  danger: 'btn-shine bg-gradient-to-br from-red-600 to-rose-500 text-white shadow-[0_8px_20px_-6px_rgb(225_29_72/0.5)] hover:brightness-110',
  'danger-tonal': 'bg-error-container text-on-error-container hover:opacity-90',
};

const SIZES = {
  sm: 'px-3.5 py-1.5 text-label-md gap-1.5',
  md: 'px-5 py-2.5 text-label-lg gap-2',
  lg: 'px-5 py-3 text-label-lg gap-2',
};

/** Efek riak (ripple) dari titik sentuh/klik. */
function useRipple(enabled) {
  const [ripples, setRipples] = useState([]);
  const spawn = (e) => {
    if (!enabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 2.2;
    const id = `${Date.now()}-${Math.random()}`;
    setRipples((rs) => [...rs, { id, size, x: e.clientX - rect.left - size / 2, y: e.clientY - rect.top - size / 2 }]);
    setTimeout(() => setRipples((rs) => rs.filter((r) => r.id !== id)), 650);
  };
  const nodes = ripples.map((r) => (
    <span
      key={r.id}
      aria-hidden="true"
      className="pointer-events-none absolute z-0 animate-ripple rounded-full bg-current"
      style={{ left: r.x, top: r.y, width: r.size, height: r.size }}
    />
  ));
  return [spawn, nodes];
}

/**
 * Tombol standar (rounded-full sesuai design system).
 * - `loading` menampilkan spinner + `loadingText` dan menonaktifkan tombol
 * - `icon` / `iconRight` nama ikon Material Symbols
 */
export default function Button({
  as: Comp = 'button',
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  loading = false,
  loadingText,
  block = false,
  className = '',
  children,
  disabled,
  type,
  ...props
}) {
  const isButton = Comp === 'button';
  const [spawnRipple, rippleNodes] = useRipple(!(disabled || loading));
  const { onPointerDown, ...rest } = props;
  return (
    <Comp
      type={isButton ? type ?? 'button' : undefined}
      disabled={isButton ? disabled || loading : undefined}
      aria-busy={loading || undefined}
      onPointerDown={(e) => {
        spawnRipple(e);
        onPointerDown?.(e);
      }}
      className={`group/btn relative isolate inline-flex items-center justify-center overflow-hidden rounded-full font-label font-semibold transition-[filter,box-shadow,background-color,border-color,transform] duration-state-change
        active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:active:scale-100
        ${VARIANTS[variant]} ${SIZES[size]} ${block ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {rippleNodes}
      {loading ? (
        <>
          <Spinner className="relative z-10 h-[18px] w-[18px]" />
          <span className="relative z-10">{loadingText ?? children}</span>
        </>
      ) : (
        <>
          {icon && (
            <span className="relative z-10 inline-flex transition-transform duration-200 group-hover/btn:scale-110">
              <Icon name={icon} className="text-[18px]" />
            </span>
          )}
          <span className="relative z-10 inline-flex items-center gap-[inherit]">{children}</span>
          {iconRight && (
            <span className="relative z-10 inline-flex transition-transform duration-200 group-hover/btn:translate-x-0.5">
              <Icon name={iconRight} className="text-[20px]" />
            </span>
          )}
        </>
      )}
    </Comp>
  );
}

/** Tombol ikon bundar 40px (header, toolbar). */
export function IconButton({ icon, label, className = '', fill, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-outline-variant/70 bg-surface-container-lowest/70 text-on-surface-variant
        hover:bg-surface-container-high hover:text-on-surface transition-[color,background-color,transform] duration-state-change active:scale-90 ${className}`}
      {...props}
    >
      <span key={icon} className="inline-flex animate-spin-in">
        <Icon name={icon} fill={fill} className="text-[20px]" />
      </span>
    </button>
  );
}
