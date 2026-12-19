import Icon from './Icon';
import { getCategory } from '../../utils/categories';

/**
 * Ikon layanan dengan warna khas per kategori (PLN kuning, PDAM biru, dst.)
 * agar daftar transaksi & menu lebih mudah dipindai.
 */
export const TONES = {
  amber: 'bg-amber-100 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300',
  sky: 'bg-sky-100 text-sky-700 dark:bg-sky-400/15 dark:text-sky-300',
  indigo: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300',
  pink: 'bg-pink-100 text-pink-700 dark:bg-pink-400/15 dark:text-pink-300',
  violet: 'bg-violet-100 text-violet-700 dark:bg-violet-400/15 dark:text-violet-300',
  emerald: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300',
  orange: 'bg-orange-100 text-orange-700 dark:bg-orange-400/15 dark:text-orange-300',
  teal: 'bg-teal-100 text-teal-700 dark:bg-teal-400/15 dark:text-teal-300',
  slate: 'bg-slate-100 text-slate-700 dark:bg-slate-400/15 dark:text-slate-300',
};

const SIZES = {
  sm: 'h-9 w-9 rounded-[12px] text-[18px]',
  md: 'h-10 w-10 rounded-[14px] text-[20px]',
  lg: 'h-12 w-12 rounded-[16px] text-[24px]',
};

export default function CategoryIcon({ category, icon, tone, size = 'md', className = '' }) {
  const cat = category ? getCategory(category) : null;
  const t = TONES[tone ?? cat?.tone ?? 'teal'];
  return (
    <span className={`inline-flex shrink-0 items-center justify-center ${SIZES[size]} ${t} ${className}`}>
      <Icon name={icon ?? cat?.icon ?? 'receipt_long'} fill className="text-[1em]" />
    </span>
  );
}
