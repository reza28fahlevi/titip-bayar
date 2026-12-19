/**
 * Simulasi API. Semua fungsi bersifat async dan diberi jeda 800–1500 ms
 * agar terasa seperti memanggil server sungguhan (menampilkan loading state).
 * Tidak ada request jaringan nyata — data diambil dari folder src/data.
 */
import { billData } from '../data/bills';
import { students } from '../data/spp';

/** Jeda acak untuk meniru latensi jaringan. */
export const delay = (min = 800, max = 1500) =>
  new Promise((resolve) => setTimeout(resolve, min + Math.random() * (max - min)));

/** Error khusus agar UI bisa membedakan "tidak ditemukan" dari error lain. */
export class NotFoundError extends Error {
  constructor(message) {
    super(message);
    this.name = 'NotFoundError';
  }
}

/** Cek tagihan umum (PLN/PDAM/Internet/Seminar). */
export async function checkBill(category, customerId) {
  await delay();
  const bill = billData[category]?.[customerId];
  if (!bill) {
    const label = category === 'seminar' ? 'Kode referensi' : 'Nomor pelanggan';
    throw new NotFoundError(`${label} ${customerId} tidak ditemukan`);
  }
  return { ...bill };
}

/** Ambil data mahasiswa + daftar cicilan berdasarkan NIM. */
export async function getStudentByNim(nim) {
  await delay();
  const student = students[nim];
  if (!student) throw new NotFoundError(`NIM ${nim} tidak terdaftar`);
  return structuredClone(student);
}

/** Cari satu tagihan kuliah berdasarkan kode tagihan 15 digit. */
export async function getInstallmentByCode(code) {
  await delay();
  for (const student of Object.values(students)) {
    const inst = student.installments.find((i) => i.code === code);
    if (inst) {
      const { installments, ...info } = student;
      return { student: info, installment: { ...inst } };
    }
  }
  throw new NotFoundError(`Kode tagihan ${code} tidak terdaftar`);
}

/** Proses pembayaran (selalu berhasil pada simulasi ini). */
export async function processPayment() {
  await delay(1000, 1500);
  return { ok: true, paidAt: new Date().toISOString() };
}

/** Membuat kode pembayaran (VA / QRIS / kasir) — jeda singkat. */
export const createPaymentCode = () => delay(500, 800);
