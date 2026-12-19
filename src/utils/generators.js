/**
 * Generator kode simulasi: ID transaksi, nomor Virtual Account, kode bayar kasir,
 * dan payload QRIS.
 */

const randomDigits = (len) => Array.from({ length: len }, () => Math.floor(Math.random() * 10)).join('');

/** Karakter tanpa yang mirip (0/O, 1/I) agar mudah dibacakan ke kasir. */
const SAFE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const randomSafe = (len) =>
  Array.from({ length: len }, () => SAFE_CHARS[Math.floor(Math.random() * SAFE_CHARS.length)]).join('');

const pad = (n) => String(n).padStart(2, '0');

/** "TRX-20261219-8F3K2A" */
export function generateTrxId(date = new Date()) {
  const ymd = `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
  return `TRX-${ymd}-${randomSafe(6)}`;
}

/**
 * Nomor VA 16 digit = prefix bank + digit dari ID pelanggan + 2 digit acak.
 * Huruf (mis. kode seminar) diubah menjadi digit agar VA tetap numerik.
 */
export function generateVaNumber(bankPrefix, customerId = '') {
  const idDigits = String(customerId)
    .toUpperCase()
    .split('')
    .map((ch) => (/\d/.test(ch) ? ch : String(ch.charCodeAt(0) % 10)))
    .join('');
  const middleLen = 16 - bankPrefix.length - 2;
  const middle = idDigits.slice(-middleLen).padStart(middleLen, '0');
  return `${bankPrefix}${middle}${randomDigits(2)}`;
}

/** Kode bayar kasir: "TB-7K3P-9QX2" */
export const generatePayCode = () => `TB-${randomSafe(4)}-${randomSafe(4)}`;

/** Payload string untuk QR code QRIS (simulasi). */
export const generateQrisPayload = (trxId, total, expiresAt) =>
  `TITIPBAYAR|QRIS|${trxId}|${total}|EXP:${Math.floor(new Date(expiresAt).getTime() / 1000)}|${randomSafe(8)}`;

/** NMID simulasi untuk tampilan QRIS. */
export const generateNmid = () => `ID10${randomDigits(9)}`;
