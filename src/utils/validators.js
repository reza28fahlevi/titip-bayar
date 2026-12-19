/**
 * Aturan validasi form. Setiap validator mengembalikan string pesan error,
 * atau string kosong ('') jika input valid.
 */
import { CUSTOM_PULSA } from '../data/pulsa';
import { detectProvider } from './provider';

export const PATTERNS = {
  pln: /^\d{12}$/,
  numeric8to12: /^\d{8,12}$/,
  seminar: /^[A-Z0-9]{8,12}$/i,
  nim: /^\d{12}$/,
  billCode: /^\d{15}$/,
  phone: /^08\d{8,11}$/,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
};

const required = (v, label) => (!String(v ?? '').trim() ? `${label} wajib diisi` : '');

export function validatePln(v) {
  return required(v, 'ID pelanggan') || (PATTERNS.pln.test(v) ? '' : 'ID pelanggan PLN harus 12 digit angka');
}

export function validatePdam(v) {
  return required(v, 'Nomor pelanggan') || (PATTERNS.numeric8to12.test(v) ? '' : 'Nomor PDAM harus 8–12 digit angka');
}

export function validateInternet(v) {
  return required(v, 'ID pelanggan') || (PATTERNS.numeric8to12.test(v) ? '' : 'ID pelanggan harus 8–12 digit angka');
}

export function validateSeminar(v) {
  return required(v, 'Kode referensi') || (PATTERNS.seminar.test(v) ? '' : 'Kode referensi harus 8–12 huruf/angka');
}

export function validateNim(v) {
  return required(v, 'NIM') || (PATTERNS.nim.test(v) ? '' : 'NIM harus 12 digit angka');
}

export function validateBillCode(v) {
  return required(v, 'Kode tagihan') || (PATTERNS.billCode.test(v) ? '' : 'Kode tagihan harus 15 digit angka');
}

export function validatePhone(v) {
  const err = required(v, 'Nomor HP');
  if (err) return err;
  if (!PATTERNS.phone.test(v)) return 'Nomor HP harus diawali 08 dan terdiri dari 10–13 digit';
  return '';
}

/** Peringatan (bukan error): prefix nomor HP tidak dikenali provider mana pun. */
export function phonePrefixWarning(v) {
  if (String(v).length < 4 || !String(v).startsWith('08')) return '';
  return detectProvider(v) ? '' : 'Prefix nomor tidak dikenali, pilih provider secara manual';
}

export function validateCustomNominal(v) {
  const n = Number(v);
  if (!v) return 'Masukkan nominal pulsa';
  if (!Number.isFinite(n) || n < CUSTOM_PULSA.min || n > CUSTOM_PULSA.max || n % CUSTOM_PULSA.step !== 0) {
    return 'Nominal minimal Rp5.000, maksimal Rp1.000.000, kelipatan Rp1.000';
  }
  return '';
}

export function validateName(v) {
  const err = required(v, 'Nama');
  if (err) return err;
  return String(v).trim().length < 3 ? 'Nama minimal 3 huruf' : '';
}

export function validateEmail(v) {
  return required(v, 'Email') || (PATTERNS.email.test(String(v).trim()) ? '' : 'Format email tidak valid');
}

export function validateTopUp(v) {
  const n = Number(v);
  if (!v) return 'Masukkan nominal top up';
  if (n < 10000) return 'Minimal top up Rp10.000';
  if (n > 10000000) return 'Maksimal top up Rp10.000.000';
  return '';
}

/** Hanya menyisakan digit. */
export const digitsOnly = (v) => String(v ?? '').replace(/\D/g, '');

/** Huruf besar + angka saja (untuk kode seminar). */
export const alnumUpper = (v) => String(v ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
