/**
 * Konten statis: promo di Beranda, FAQ, dan data uji coba di halaman Bantuan.
 */

export const promos = [
  {
    id: 'promo-1',
    icon: 'celebration',
    title: 'Cashback 10% bayar PLN pakai QRIS!',
    desc: 'Berlaku untuk transaksi tagihan listrik minimal Rp100.000 selama Desember 2026.',
    to: '/tagihan/pln',
    gradient: 'from-amber-500 via-orange-500 to-rose-500',
  },
  {
    id: 'promo-2',
    icon: 'school',
    title: 'Bebas biaya admin bayar SPP',
    desc: 'Bayar beberapa cicilan kuliah sekaligus lewat Saldo TitipBayar tanpa biaya tambahan.',
    to: '/kuliah',
    gradient: 'from-violet-600 via-purple-500 to-fuchsia-500',
  },
  {
    id: 'promo-3',
    icon: 'cell_tower',
    title: 'Bonus kuota 2 GB isi ulang Telkomsel',
    desc: 'Khusus pembelian paket data minimal Rp50.000 di menu Pulsa & Paket.',
    to: '/pulsa?tab=paket',
    gradient: 'from-emerald-500 via-teal-500 to-cyan-500',
  },
  {
    id: 'promo-4',
    icon: 'water_drop',
    title: 'Bayar PDAM lebih cepat sebelum tanggal 20',
    desc: 'Hindari denda keterlambatan dengan cek tagihan bulanan secara berkala.',
    to: '/tagihan/pdam',
    gradient: 'from-sky-500 via-blue-500 to-indigo-600',
  },
];

export const faqCategories = ['Semua', 'Pembayaran', 'SPP', 'Pulsa', 'Akun'];

export const faqs = [
  {
    id: 'faq-1',
    category: 'Pembayaran',
    q: 'Bagaimana cara bayar tagihan listrik PLN?',
    steps: [
      'Buka menu Tagihan lalu pilih tab PLN.',
      'Masukkan 12 digit ID pelanggan atau pilih nomor contoh yang tersedia.',
      'Klik Cek Tagihan untuk melihat rincian, lalu tekan Lanjut Bayar.',
      'Pilih metode pembayaran, konfirmasi, dan selesaikan pembayaran.',
    ],
  },
  {
    id: 'faq-2',
    category: 'Pembayaran',
    q: 'Berapa lama kode QRIS berlaku?',
    a: 'Kode QRIS berlaku selama 5 menit sejak dibuat. Jika kedaluwarsa, tekan tombol Buat QR Baru untuk membuat kode yang baru.',
  },
  {
    id: 'faq-3',
    category: 'Pembayaran',
    q: 'Metode pembayaran apa saja yang tersedia?',
    a: 'Virtual Account (BCA, BNI, Mandiri, BRI, Permata), QRIS, bayar di teller/kasir (Kantor Pos, Indomaret, Alfamart), dan Saldo TitipBayar.',
  },
  {
    id: 'faq-4',
    category: 'Pembayaran',
    q: 'Kenapa tagihan saya berstatus "Lunas"?',
    a: 'Tagihan periode tersebut sudah dibayar, baik melalui TitipBayar maupun kanal lain. Tagihan yang sudah lunas tidak dapat dibayar ulang.',
  },
  {
    id: 'faq-5',
    category: 'SPP',
    q: 'Bisa bayar beberapa cicilan SPP sekaligus?',
    a: 'Ya. Di menu Biaya Kuliah, centang beberapa cicilan yang belum lunas. Total akan dihitung otomatis sebelum Anda menekan tombol Bayar.',
  },
  {
    id: 'faq-6',
    category: 'SPP',
    q: 'Apa itu kode tagihan SPP?',
    a: 'Kode tagihan adalah 15 digit angka unik untuk setiap tagihan kuliah. Gunakan tab Cek Kode Tagihan untuk melihat dan membayar satu tagihan secara langsung.',
  },
  {
    id: 'faq-7',
    category: 'Pulsa',
    q: 'Bagaimana jika saya salah memasukkan nomor HP?',
    a: 'Periksa kembali nomor tujuan di halaman Periksa Pesanan. Pulsa yang sudah terkirim tidak dapat dibatalkan.',
  },
  {
    id: 'faq-8',
    category: 'Pulsa',
    q: 'Provider tidak terdeteksi otomatis, apa yang harus dilakukan?',
    a: 'Pastikan nomor diawali 08 dan terdiri dari 10–13 digit. Jika prefix tidak dikenali, pilih provider secara manual.',
  },
  {
    id: 'faq-9',
    category: 'Pembayaran',
    q: 'Bagaimana cara mencetak struk pembayaran?',
    a: 'Buka transaksi dari menu Riwayat, lalu gunakan tombol Cetak atau Unduh PDF pada halaman Detail Transaksi.',
  },
  {
    id: 'faq-10',
    category: 'Akun',
    q: 'Di mana data saya disimpan?',
    a: 'Semua data disimpan di localStorage browser Anda. Gunakan menu Profil › Reset Data Aplikasi untuk menghapusnya. Semua transaksi hanya simulasi.',
  },
];

export const testData = [
  { label: 'PLN', value: '532101234567' },
  { label: 'PLN (lunas)', value: '532177788899' },
  { label: 'PDAM', value: '1002003001' },
  { label: 'Internet', value: '122334455667' },
  { label: 'Seminar', value: 'SMNR2026A01' },
  { label: 'NIM', value: '202310000001' },
  { label: 'NIM (lunas)', value: '202110000007' },
  { label: 'Kode SPP', value: '986248962486438' },
  { label: 'No. HP', value: '081234567890' },
];
