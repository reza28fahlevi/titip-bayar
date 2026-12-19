/**
 * Konfigurasi kategori layanan: label, ikon, aturan input, dan cara menampilkan
 * rincian tagihan. Dipakai oleh halaman, riwayat, dan struk.
 */
import { formatDate, maskPhone } from './format';
import {
  validatePln, validatePdam, validateInternet, validateSeminar, digitsOnly, alnumUpper,
} from './validators';

export const CATEGORIES = {
  pln: { id: 'pln', label: 'PLN', title: 'Tagihan Listrik PLN', icon: 'bolt', tone: 'amber', hex: '#f59e0b' },
  pdam: { id: 'pdam', label: 'PDAM', title: 'Tagihan Air PDAM', icon: 'water_drop', tone: 'sky', hex: '#0ea5e9' },
  internet: { id: 'internet', label: 'Internet', title: 'Tagihan Internet', icon: 'wifi', tone: 'indigo', hex: '#6366f1' },
  seminar: { id: 'seminar', label: 'Seminar/Event', title: 'Tiket Seminar/Event', icon: 'confirmation_number', tone: 'pink', hex: '#ec4899' },
  spp: { id: 'spp', label: 'SPP Kuliah', title: 'Biaya Kuliah / SPP', icon: 'school', tone: 'violet', hex: '#8b5cf6' },
  pulsa: { id: 'pulsa', label: 'Pulsa', title: 'Isi Pulsa', icon: 'smartphone', tone: 'emerald', hex: '#10b981' },
  paket: { id: 'paket', label: 'Paket Data', title: 'Paket Data', icon: 'signal_cellular_alt', tone: 'orange', hex: '#f97316' },
};

export const getCategory = (id) =>
  CATEGORIES[id] ?? { id, label: id, title: id, icon: 'receipt_long', tone: 'slate', hex: '#64748b' };

/** Konfigurasi form "Cek Tagihan" untuk setiap tab di halaman Bayar Tagihan. */
export const BILL_FORMS = {
  pln: {
    inputLabel: 'ID Pelanggan PLN',
    placeholder: 'Contoh: 532101234567',
    helper: 'ID pelanggan tertera di struk pembayaran sebelumnya atau pada meteran kWh Anda.',
    maxLength: 12,
    inputMode: 'numeric',
    sanitize: digitsOnly,
    validate: validatePln,
    samples: ['532101234567', '532109876543', '532177788899'],
    counter: (v) => `${v.length}/12 digit`,
  },
  pdam: {
    inputLabel: 'Nomor Pelanggan PDAM',
    placeholder: 'Contoh: 1002003001',
    helper: 'Nomor pelanggan PDAM tertera pada rekening air bulanan Anda.',
    maxLength: 12,
    inputMode: 'numeric',
    sanitize: digitsOnly,
    validate: validatePdam,
    samples: ['1002003001', '1002003002'],
    counter: (v) => `${v.length}/8–12 digit`,
  },
  internet: {
    inputLabel: 'ID Pelanggan Internet',
    placeholder: 'Contoh: 122334455667',
    helper: 'ID pelanggan tertera pada email tagihan atau aplikasi provider internet Anda.',
    maxLength: 12,
    inputMode: 'numeric',
    sanitize: digitsOnly,
    validate: validateInternet,
    samples: ['122334455667', '122334455668'],
    counter: (v) => `${v.length}/8–12 digit`,
  },
  seminar: {
    inputLabel: 'No. Referensi / Kode Booking',
    placeholder: 'Contoh: SMNR2026A01',
    helper: 'Kode booking dikirim melalui email setelah Anda mendaftar seminar atau event.',
    maxLength: 12,
    inputMode: 'text',
    sanitize: alnumUpper,
    validate: validateSeminar,
    samples: ['SMNR2026A01', 'WKSP2026B07'],
    counter: (v) => `${v.length}/8–12 karakter`,
  },
};

/** Baris rincian tagihan per kategori: array [label, nilai, opsi]. */
export function describeBill(category, id, bill) {
  switch (category) {
    case 'pln':
      return [
        ['Nama', bill.name],
        ['ID Pelanggan', id, { mono: true }],
        ['Tarif / Daya', bill.tariff],
        ['Stand Meter', bill.meter],
        ['Alamat', bill.address],
        ['Periode', bill.period],
      ];
    case 'pdam':
      return [
        ['Nama', bill.name],
        ['No. Pelanggan', id, { mono: true }],
        ['Wilayah', bill.region],
        ['Pemakaian', bill.usage],
        ['Alamat', bill.address],
        ['Periode', bill.period],
      ];
    case 'internet':
      return [
        ['Nama', bill.name],
        ['ID Pelanggan', id, { mono: true }],
        ['Provider', bill.provider],
        ['Paket', bill.plan],
        ['Alamat', bill.address],
        ['Periode', bill.period],
      ];
    case 'seminar':
      return [
        ['Nama Peserta', bill.name],
        ['Kode Booking', id, { mono: true }],
        ['Event', bill.event],
        ['Tanggal Event', formatDate(bill.eventDate)],
        ['Lokasi', bill.location],
        ['Kategori Tiket', bill.ticket],
      ];
    default:
      return [];
  }
}

/** Label singkat transaksi untuk daftar: ["PLN", "532101234567"], ["Pulsa", "0812xxxx7890"]. */
export function trxShortLabel(t) {
  const cat = getCategory(t.category);
  if (t.category === 'pulsa' || t.category === 'paket') return [cat.label, maskPhone(t.customerId)];
  if (t.category === 'spp') return [`SPP (${t.items?.length ?? 1} tagihan)`, t.customerId];
  return [cat.label, t.customerId];
}
