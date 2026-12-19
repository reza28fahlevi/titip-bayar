/**
 * Data simulasi Biaya Kuliah / SPP.
 * - NIM: 12 digit angka
 * - Kode tagihan: 15 digit angka (bisa dicek langsung di tab "Cek Kode Tagihan")
 * - status awal: 'paid' | 'unpaid'
 */

/** Membuat satu item cicilan (helper agar data lebih ringkas). */
const item = (id, code, desc, type, amount, dueDate, status = 'unpaid') => ({
  id,
  code,
  desc,
  type,
  amount,
  dueDate,
  status,
});

const SMT = 'Semester Genap 2025/2026';

export const students = {
  '202310000001': {
    nim: '202310000001',
    name: 'Ahmad Fauzi',
    major: 'Teknik Informatika',
    faculty: 'Fakultas Ilmu Komputer',
    year: 2023,
    semester: '20252',
    semesterLabel: 'Genap',
    installments: [
      item('spp-0001-1', '986248962486431', `SPP ${SMT} - Cicilan ke-1`, 'SPP', 2500000, '2026-02-10', 'paid'),
      item('spp-0001-2', '986248962486432', `SPP ${SMT} - Cicilan ke-2`, 'SPP', 2500000, '2026-03-10', 'paid'),
      item('spp-0001-3', '986248962486433', `SPP ${SMT} - Cicilan ke-3`, 'SPP', 2500000, '2026-04-10'),
      item('spp-0001-4', '986248962486434', 'Biaya Praktikum Laboratorium', 'Praktikum', 750000, '2026-04-15'),
      item('spp-0001-5', '986248962486438', 'Tagihan UTS', 'UTS', 350000, '2026-04-20'),
      item('spp-0001-6', '986248962486439', 'Tagihan UAS', 'UAS', 350000, '2026-06-15'),
      item('spp-0001-7', '986248962486440', 'Biaya Perpustakaan', 'Perpustakaan', 150000, '2026-02-20', 'paid'),
      item('spp-0001-8', '986248962486441', 'Biaya Kegiatan Mahasiswa', 'Kemahasiswaan', 250000, '2026-05-01'),
    ],
  },

  '202310000002': {
    nim: '202310000002',
    name: 'Siti Nurhaliza',
    major: 'Sistem Informasi',
    faculty: 'Fakultas Ilmu Komputer',
    year: 2023,
    semester: '20252',
    semesterLabel: 'Genap',
    installments: [
      item('spp-0002-1', '986248962487101', `SPP ${SMT} - Cicilan ke-1`, 'SPP', 2250000, '2026-02-10', 'paid'),
      item('spp-0002-2', '986248962487102', `SPP ${SMT} - Cicilan ke-2`, 'SPP', 2250000, '2026-03-10'),
      item('spp-0002-3', '986248962487103', `SPP ${SMT} - Cicilan ke-3`, 'SPP', 2250000, '2026-04-10'),
      item('spp-0002-4', '986248962487104', 'Biaya Praktikum Basis Data', 'Praktikum', 600000, '2026-04-15'),
      item('spp-0002-5', '986248962487105', 'Tagihan UTS', 'UTS', 350000, '2026-04-20'),
      item('spp-0002-6', '986248962487106', 'Tagihan UAS', 'UAS', 350000, '2026-06-15'),
      item('spp-0002-7', '986248962487107', 'Biaya Kuliah Kerja Nyata (KKN)', 'KKN', 1200000, '2026-05-30'),
    ],
  },

  '202210000015': {
    nim: '202210000015',
    name: 'Rizky Ramadhan',
    major: 'Manajemen',
    faculty: 'Fakultas Ekonomi dan Bisnis',
    year: 2022,
    semester: '20252',
    semesterLabel: 'Genap',
    installments: [
      item('spp-0015-1', '986248962488201', `SPP ${SMT} - Cicilan ke-1`, 'SPP', 3000000, '2026-02-10', 'paid'),
      item('spp-0015-2', '986248962488202', `SPP ${SMT} - Cicilan ke-2`, 'SPP', 3000000, '2026-03-10', 'paid'),
      item('spp-0015-3', '986248962488203', `SPP ${SMT} - Cicilan ke-3`, 'SPP', 3000000, '2026-04-10', 'paid'),
      item('spp-0015-4', '986248962488204', 'Tagihan UTS', 'UTS', 400000, '2026-04-20'),
      item('spp-0015-5', '986248962488205', 'Tagihan UAS', 'UAS', 400000, '2026-06-15'),
      item('spp-0015-6', '986248962488206', 'Biaya Seminar Proposal Skripsi', 'Skripsi', 850000, '2026-05-15'),
    ],
  },

  // Contoh mahasiswa yang semua tagihannya sudah lunas (edge case)
  '202110000007': {
    nim: '202110000007',
    name: 'Dimas Saputra',
    major: 'Akuntansi',
    faculty: 'Fakultas Ekonomi dan Bisnis',
    year: 2021,
    semester: '20252',
    semesterLabel: 'Genap',
    installments: [
      item('spp-0007-1', '986248962489301', `SPP ${SMT} - Cicilan ke-1`, 'SPP', 2750000, '2026-02-10', 'paid'),
      item('spp-0007-2', '986248962489302', `SPP ${SMT} - Cicilan ke-2`, 'SPP', 2750000, '2026-03-10', 'paid'),
      item('spp-0007-3', '986248962489303', `SPP ${SMT} - Cicilan ke-3`, 'SPP', 2750000, '2026-04-10', 'paid'),
      item('spp-0007-4', '986248962489304', 'Tagihan UTS', 'UTS', 400000, '2026-04-20', 'paid'),
      item('spp-0007-5', '986248962489305', 'Tagihan UAS', 'UAS', 400000, '2026-06-15', 'paid'),
      item('spp-0007-6', '986248962489306', 'Biaya Wisuda', 'Wisuda', 1000000, '2026-07-01', 'paid'),
    ],
  },
};
