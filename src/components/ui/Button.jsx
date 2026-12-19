import Icon from './Icon';
import Spinner from './Spinner';

const VARIANTS = {
  primary: 'bg-primary text-on-primary shadow-sm hover:opacity-90',
  tonal: 'bg-secondary-container text-on-secondary-container hover:opacity-90',
  outline: 'bg-surface-container-lowest border border-outline-variant text-on-surface hover:bg-surface-container-low',
  ghost: 'text-primary hover:bg-secondary-container/60',
  danger: 'bg-error text-on-error shadow-sm hover:opacity-90',
  'danger-tonal': 'bg-error-container text-on-error-container hover:opacity-90',
};

const SIZES = {
  sm: 'px-3.5 py-1.5 text-label-md gap-1.5',
  md: 'px-5 py-2.5 text-label-lg gap-2',
  lg: 'px-5 py-3 text-label-lg gap-2',
};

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
  return (
    <Comp
      type={isButton ? type ?? 'button' : undefined}
      disabled={isButton ? disabled || loading : undefined}
      aria-busy={loading || undefined}
      className={`inline-flex items-center justify-center rounded-full font-label transition-[opacity,background-color,border-color] duration-state-change
        disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none
        ${VARIANTS[variant]} ${SIZES[size]} ${block ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {loading ? (
        <>
          <Spinner className="h-[18px] w-[18px]" />
          <span>{loadingText ?? children}</span>
        </>
      ) : (
        <>
          {icon && <Icon name={icon} className="text-[18px]" />}
          {children}
          {iconRight && <Icon name={iconRight} className="text-[20px]" />}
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
      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface-container-low text-on-surface-variant
        hover:bg-surface-container-high transition-colors duration-state-change ${className}`}
      {...props}
    >
      <Icon name={icon} fill={fill} className="text-[20px]" />
    </button>
  );
}
