/**
 * Data simulasi untuk metode pembayaran: bank Virtual Account, lokasi kasir,
 * dan daftar e-wallet pendukung QRIS.
 */

export const banks = [
  {
    id: 'bca',
    name: 'BCA',
    vaPrefix: '39012',
    instructions: [
      {
        channel: 'ATM BCA',
        steps: [
          'Masukkan kartu ATM dan PIN BCA Anda.',
          'Pilih menu Transaksi Lainnya › Transfer › ke Rekening BCA Virtual Account.',
          'Masukkan nomor Virtual Account di atas.',
          'Periksa nama dan nominal tagihan, lalu pilih Benar.',
        ],
      },
      {
        channel: 'm-BCA (Mobile Banking)',
        steps: [
          'Login ke aplikasi m-BCA di ponsel Anda.',
          'Pilih menu m-Transfer lalu BCA Virtual Account.',
          'Masukkan nomor VA di atas dan periksa nominal tagihan.',
          'Masukkan PIN m-BCA untuk menyelesaikan transaksi.',
        ],
      },
      {
        channel: 'KlikBCA (Internet Banking)',
        steps: [
          'Login ke KlikBCA Individual.',
          'Pilih Transfer Dana › Transfer ke BCA Virtual Account.',
          'Masukkan nomor VA lalu klik Lanjutkan.',
          'Masukkan respon KeyBCA Appli 1 untuk konfirmasi.',
        ],
      },
    ],
  },
  {
    id: 'bni',
    name: 'BNI',
    vaPrefix: '8808',
    instructions: [
      {
        channel: 'ATM BNI',
        steps: [
          'Masukkan kartu ATM dan PIN BNI.',
          'Pilih Menu Lain › Transfer › Virtual Account Billing.',
          'Masukkan nomor Virtual Account di atas.',
          'Konfirmasi detail tagihan lalu pilih Ya.',
        ],
      },
      {
        channel: 'BNI Mobile Banking',
        steps: [
          'Login ke BNI Mobile Banking.',
          'Pilih Transfer › Virtual Account Billing.',
          'Masukkan nomor VA dan periksa tagihan.',
          'Masukkan password transaksi untuk menyelesaikan.',
        ],
      },
    ],
  },
  {
    id: 'mandiri',
    name: 'Mandiri',
    vaPrefix: '89508',
    instructions: [
      {
        channel: 'ATM Mandiri',
        steps: [
          'Masukkan kartu ATM dan PIN Mandiri.',
          'Pilih Bayar/Beli › Multipayment.',
          'Masukkan kode perusahaan 89508 lalu nomor VA.',
          'Konfirmasi pembayaran dengan menekan Ya.',
        ],
      },
      {
        channel: "Livin' by Mandiri",
        steps: [
          "Login ke aplikasi Livin' by Mandiri.",
          'Pilih Bayar › E-Commerce / Virtual Account.',
          'Masukkan nomor VA di atas.',
          'Masukkan PIN Livin untuk konfirmasi.',
        ],
      },
    ],
  },
  {
    id: 'bri',
    name: 'BRI',
    vaPrefix: '26215',
    instructions: [
      {
        channel: 'ATM BRI',
        steps: [
          'Masukkan kartu ATM dan PIN BRI.',
          'Pilih Transaksi Lain › Pembayaran › Lainnya › BRIVA.',
          'Masukkan nomor BRIVA (Virtual Account) di atas.',
          'Periksa detail lalu pilih Ya.',
        ],
      },
      {
        channel: 'BRImo',
        steps: [
          'Login ke aplikasi BRImo.',
          'Pilih menu BRIVA.',
          'Masukkan nomor VA dan periksa nominal.',
          'Masukkan PIN untuk menyelesaikan pembayaran.',
        ],
      },
    ],
  },
  {
    id: 'permata',
    name: 'Permata',
    vaPrefix: '8625',
    instructions: [
      {
        channel: 'ATM Permata',
        steps: [
          'Masukkan kartu ATM dan PIN Permata.',
          'Pilih Transaksi Lainnya › Pembayaran › Pembayaran Lainnya › Virtual Account.',
          'Masukkan nomor Virtual Account di atas.',
          'Konfirmasi transaksi.',
        ],
      },
      {
        channel: 'PermataMobile X',
        steps: [
          'Login ke PermataMobile X.',
          'Pilih Bayar Tagihan › Virtual Account.',
          'Masukkan nomor VA lalu konfirmasi dengan PIN.',
        ],
      },
    ],
  },
];

export const tellerLocations = [
  {
    id: 'pos-bdg',
    name: 'Kantor Pos Bandung',
    address: 'Jl. Asia Afrika No. 49, Bandung',
    hours: '08.00–15.00 · Senin–Sabtu',
  },
  { id: 'idm-dago', name: 'Indomaret Dago', address: 'Jl. Ir. H. Juanda No. 120, Bandung', hours: '24 jam' },
  {
    id: 'alfa-bb',
    name: 'Alfamart Buah Batu',
    address: 'Jl. Buah Batu No. 210, Bandung',
    hours: '07.00–22.00 · Setiap hari',
  },
  {
    id: 'pln-up3',
    name: 'Kantor PLN UP3 Bandung',
    address: 'Jl. Soekarno-Hatta No. 436, Bandung',
    hours: '08.00–16.00 · Senin–Jumat',
  },
  {
    id: 'pdam-tb',
    name: 'Loket PDAM Tirtawening',
    address: 'Jl. Badaksinga No. 10, Bandung',
    hours: '08.00–14.00 · Senin–Jumat',
  },
];

export const qrisWallets = ['GoPay', 'OVO', 'DANA', 'ShopeePay', 'LinkAja', 'm-Banking'];
