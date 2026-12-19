/**
 * Konfigurasi metode pembayaran, perhitungan biaya admin, dan pembuatan
 * informasi pembayaran (nomor VA, payload QRIS, kode kasir).
 */
import { banks } from '../data/payment';
import { generateNmid, generatePayCode, generateQrisPayload, generateVaNumber } from './generators';

export const PAYMENT_METHODS = [
  {
    id: 'va',
    label: 'Virtual Account',
    icon: 'account_balance',
    desc: 'Admin Rp4.000 · Verifikasi otomatis',
  },
  {
    id: 'qris',
    label: 'QRIS',
    icon: 'qr_code_2',
    desc: 'Admin 0,7% · GoPay, OVO, DANA, ShopeePay, m-banking',
  },
  {
    id: 'teller',
    label: 'Bayar di Teller / Kasir',
    icon: 'storefront',
    desc: 'Admin Rp2.500 · Kantor Pos, Indomaret, Alfamart',
  },
  {
    id: 'saldo',
    label: 'Saldo TitipBayar',
    icon: 'account_balance_wallet',
    desc: 'Tanpa biaya admin · Langsung terbayar',
  },
];

/** Masa berlaku kode pembayaran (milidetik). */
export const EXPIRY_MS = {
  va: 24 * 60 * 60 * 1000,
  qris: 5 * 60 * 1000,
  teller: 48 * 60 * 60 * 1000,
};

/** Biaya admin sesuai metode. QRIS = 0,7% dibulatkan ke rupiah terdekat. */
export function adminFee(method, subtotal) {
  switch (method) {
    case 'va':
      return 4000;
    case 'qris':
      return Math.round(subtotal * 0.007);
    case 'teller':
      return 2500;
    default:
      return 0;
  }
}

export const getBank = (id) => banks.find((b) => b.id === id) ?? null;

/**
 * Membuat informasi pembayaran sesuai metode.
 * @returns {object} paymentInfo yang disimpan di transaksi
 */
export function buildPaymentInfo({ method, bankId, customerId, trxId, total, now = new Date() }) {
  const expiresAt = EXPIRY_MS[method] ? new Date(now.getTime() + EXPIRY_MS[method]).toISOString() : null;
  switch (method) {
    case 'va': {
      const bank = getBank(bankId);
      return {
        bankId: bank.id,
        bankName: bank.name,
        vaNumber: generateVaNumber(bank.vaPrefix, customerId),
        expiresAt,
      };
    }
    case 'qris':
      return { nmid: generateNmid(), payload: generateQrisPayload(trxId, total, expiresAt), expiresAt };
    case 'teller':
      return { payCode: generatePayCode(), expiresAt };
    default:
      return {};
  }
}

/** Membuat ulang kode pembayaran untuk transaksi yang kedaluwarsa (mis. "Buat QR Baru"). */
export const renewPaymentInfo = (trx) =>
  buildPaymentInfo({
    method: trx.paymentMethod,
    bankId: trx.paymentInfo?.bankId,
    customerId: trx.customerId,
    trxId: trx.id,
    total: trx.total,
  });

/** Label metode untuk tampilan, mis. "VA BCA" atau "Virtual Account BCA". */
export function methodLabel(trx, { short = false } = {}) {
  const info = trx.paymentInfo ?? {};
  switch (trx.paymentMethod) {
    case 'va':
      return short ? `VA ${info.bankName ?? ''}`.trim() : `Virtual Account ${info.bankName ?? ''}`.trim();
    case 'qris':
      return 'QRIS';
    case 'teller':
      return short ? 'Kasir' : 'Teller / Kasir';
    case 'saldo':
      return short ? 'Saldo' : 'Saldo TitipBayar';
    default:
      return '-';
  }
}

export const STATUS = {
  success: { label: 'Berhasil', tone: 'success', icon: 'check_circle' },
  pending: { label: 'Menunggu', tone: 'warning', icon: 'schedule' },
  expired: { label: 'Kedaluwarsa', tone: 'neutral', icon: 'hourglass_disabled' },
  failed: { label: 'Gagal', tone: 'error', icon: 'cancel' },
};
