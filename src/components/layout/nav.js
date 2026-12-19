/** Menu navigasi utama & sekunder (dipakai Sidebar, BottomNav, Header). */
export const MAIN_NAV = [
  { to: '/', label: 'Beranda', icon: 'home', end: true },
  { to: '/tagihan', label: 'Tagihan', icon: 'receipt_long' },
  { to: '/kuliah', label: 'Kuliah', icon: 'school' },
  { to: '/pulsa', label: 'Pulsa', icon: 'smartphone' },
  { to: '/riwayat', label: 'Riwayat', icon: 'history' },
];

export const SECONDARY_NAV = [
  { to: '/profil', label: 'Profil', icon: 'person' },
  { to: '/bantuan', label: 'Bantuan', icon: 'help' },
];

/** Judul halaman di header berdasarkan path. */
export function pageTitle(pathname) {
  if (pathname.startsWith('/tagihan')) return 'Bayar Tagihan';
  if (pathname.startsWith('/kuliah')) return 'Biaya Kuliah / SPP';
  if (pathname.startsWith('/pulsa')) return 'Isi Pulsa & Paket Data';
  if (/^\/riwayat\/.+/.test(pathname)) return 'Detail Transaksi';
  if (pathname.startsWith('/riwayat')) return 'Riwayat Transaksi';
  if (pathname.startsWith('/profil')) return 'Profil';
  if (pathname.startsWith('/bantuan')) return 'Bantuan & FAQ';
  return '';
}

/** Halaman "turunan" yang menampilkan tombol kembali di header mobile. */
export const isSubPage = (pathname) => /^\/riwayat\/.+/.test(pathname) || ['/profil', '/bantuan'].includes(pathname);
