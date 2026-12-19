/**
 * Fungsi format tampilan: rupiah, tanggal, nomor HP, nomor VA.
 * Mengikuti pedoman "Voice & Content" design system:
 *   Rp5.000.000 · -Rp252.500 · 19 Des 2026, 10.21
 */

const numberFmt = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 });

/** 252500 → "Rp252.500", -252500 → "-Rp252.500" */
export function formatRupiah(value = 0) {
  const n = Math.round(Number(value) || 0);
  const abs = numberFmt.format(Math.abs(n));
  return n < 0 ? `-Rp${abs}` : `Rp${abs}`;
}

/** 25000 → "25.000" */
export const formatNumber = (value = 0) => numberFmt.format(Math.round(Number(value) || 0));

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const MONTHS_LONG = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

/** Mengubah string ISO "YYYY-MM-DD" menjadi Date lokal (tanpa geser zona waktu). */
export function toDate(value) {
  if (value instanceof Date) return value;
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  return new Date(value);
}

const pad = (n) => String(n).padStart(2, '0');

/** "19 Des 2026" */
export function formatDate(value) {
  const d = toDate(value);
  if (Number.isNaN(d.getTime())) return '-';
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/** "10.21" */
export function formatTime(value) {
  const d = toDate(value);
  return `${pad(d.getHours())}.${pad(d.getMinutes())}`;
}

/** "19 Des 2026, 10.21" */
export const formatDateTime = (value) => `${formatDate(value)}, ${formatTime(value)}`;

/** "19/12 10.21" — dipakai di tabel riwayat yang padat */
export function formatShortDateTime(value) {
  const d = toDate(value);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)} ${formatTime(d)}`;
}

/** "Desember 2026" */
export function formatMonthYear(value) {
  const d = toDate(value);
  return `${MONTHS_LONG[d.getMonth()]} ${d.getFullYear()}`;
}

export const monthShort = (index) => MONTHS[index];

/** "081234567890" → "0812-3456-7890" */
export function formatPhone(phone = '') {
  const p = String(phone).replace(/\D/g, '');
  return [p.slice(0, 4), p.slice(4, 8), p.slice(8)].filter(Boolean).join('-');
}

/** "081234567890" → "0812xxxx7890" */
export function maskPhone(phone = '') {
  const p = String(phone);
  if (p.length < 8) return p;
  return `${p.slice(0, 4)}xxxx${p.slice(-4)}`;
}

/** Mengelompokkan digit per 4 karakter: "3901253210123456" → "3901 2532 1012 3456" */
export const groupDigits = (value = '', size = 4) =>
  String(value).replace(new RegExp(`(.{${size}})(?=.)`, 'g'), '$1 ');

/** Selisih hari kalender antara dua tanggal (b - a). */
export function daysBetween(a, b) {
  const da = toDate(a);
  const db = toDate(b);
  const ua = Date.UTC(da.getFullYear(), da.getMonth(), da.getDate());
  const ub = Date.UTC(db.getFullYear(), db.getMonth(), db.getDate());
  return Math.round((ub - ua) / 86400000);
}

/** Inisial nama: "Budi Santoso" → "BS" */
export function initials(name = '') {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('') || '?'
  );
}

/** "mm:ss" dari jumlah detik */
export function formatCountdown(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
}
