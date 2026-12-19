# Rancangan Aplikasi — TitipBayar

> Aplikasi web simulasi pembayaran tagihan, biaya kuliah (SPP), serta pulsa & paket data.
> Dibangun sebagai **Single Page Application (SPA)** dengan **React JS**, responsif untuk **desktop dan mobile**, tanpa backend — semua data disimpan di **localStorage**.

---

## Daftar Isi

1. [Ringkasan Proyek](#1-ringkasan-proyek)
2. [Tech Stack](#2-tech-stack)
3. [Struktur Folder](#3-struktur-folder)
4. [Arsitektur & Routing](#4-arsitektur--routing)
5. [State Management & LocalStorage](#5-state-management--localstorage)
6. [Model Data Simulasi](#6-model-data-simulasi)
7. [Desain UI & Responsif](#7-desain-ui--responsif)
8. [Rancangan Halaman](#8-rancangan-halaman)
9. [Alur Pembayaran (User Journey)](#9-alur-pembayaran-user-journey)
10. [Metode Pembayaran](#10-metode-pembayaran)
11. [Validasi Form](#11-validasi-form)
12. [Komponen UX Pendukung](#12-komponen-ux-pendukung)
13. [Accessibility](#13-accessibility)
14. [Edge Case](#14-edge-case)
15. [Daftar Komponen](#15-daftar-komponen)
16. [Rencana Pengerjaan](#16-rencana-pengerjaan)
17. [Checklist Pengujian](#17-checklist-pengujian)
18. [Pemetaan ke Rubrik Penilaian](#18-pemetaan-ke-rubrik-penilaian)
19. [Rencana README](#19-rencana-readme)

---

## 1. Ringkasan Proyek

| Item | Keterangan |
|---|---|
| Nama aplikasi | **TitipBayar** |
| Jenis | SPA, simulasi pembayaran (tanpa uang sungguhan, tanpa API nyata) |
| Referensi | PLN Mobile, Tokopedia Bayar Tagihan, DANA, LinkAja, ShopeePay |
| Target perangkat | Mobile (≥ 360px), tablet, desktop (≥ 1280px) — *mobile-first* |
| Penyimpanan | `localStorage` browser |
| Tema | Hijau/teal (kesan keuangan & terpercaya) + dark mode |

### Tujuan
- UI yang intuitif, modern, dan responsif.
- Alur pembayaran realistis: **input → validasi → preview → pilih metode → konfirmasi → proses → bukti transaksi**.
- UX lengkap: loading state, validasi form, notifikasi (toast), modal konfirmasi, struk yang bisa dicetak / diunduh PDF.

### Catatan tentang "Vanilla JavaScript"
Soal menyebut Vanilla JavaScript, sedangkan proyek ini memakai **React**. Pemetaan kompetensinya:

| Kompetensi di soal | Wujud di React |
|---|---|
| DOM manipulation & dynamic rendering | JSX, render list dengan `.map()`, conditional rendering |
| Event handling (`addEventListener`) | `onClick`, `onChange`, `onSubmit`, `onKeyDown` |
| State dengan object JS | `useState`, `useReducer`, Context API |
| localStorage | Custom hook `useLocalStorage` + sinkronisasi di reducer |
| `setTimeout` untuk simulasi API | Fungsi service `fakeApi()` berbasis `Promise` + `setTimeout` |

> ⚠️ Sebaiknya konfirmasi ke dosen bahwa penggunaan React diperbolehkan, karena soal menulis HTML/CSS/Vanilla JS sebagai teknologi **wajib**.

---

## 2. Tech Stack

| Kategori | Pilihan | Alasan |
|---|---|---|
| Framework UI | **React 18** | Komponen reusable, state deklaratif |
| Build tool | **Vite** | Dev server cepat, build statis siap GitHub Pages/Netlify |
| Bahasa | JavaScript (ES6+) | Sesuai kompetensi soal |
| Routing | **React Router v6** (`HashRouter`) | Navigasi SPA; `HashRouter` aman untuk GitHub Pages |
| Styling | **Tailwind CSS v3** | Utility-first, responsive breakpoint, dark mode `class` |
| Ikon | **lucide-react** (atau Font Awesome 6) | Ikon ringan & konsisten |
| State global | **Context API + `useReducer`** | Cukup untuk skala aplikasi, tanpa library tambahan |
| Persistensi | **localStorage** | Sesuai ketentuan |
| QRIS | **qrcode.react** | Generate QR code dari string payload |
| Struk PDF | **jsPDF** | Unduh bukti pembayaran |
| Statistik | **Chart.js + react-chartjs-2** | Grafik pengeluaran di halaman Riwayat (nilai tambah) |
| Notifikasi | Komponen **Toast** buatan sendiri | Menunjukkan kemampuan state & animasi |
| Kualitas kode | ESLint + Prettier | Kode rapi & konsisten |
| Deploy | GitHub Pages / Netlify | Link demo |

### Perintah dasar
```bash
npm create vite@latest titip-bayar -- --template react
cd titip-bayar
npm install react-router-dom qrcode.react jspdf chart.js react-chartjs-2 lucide-react
npm install -D tailwindcss@3 postcss autoprefixer
npx tailwindcss init -p

npm run dev      # menjalankan aplikasi
npm run build    # build ke folder dist/
```

---

## 3. Struktur Folder

```
titip-bayar/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── README.md
├── rancangan.md
├── public/
│   └── logos/                  # logo provider (telkomsel.svg, xl.svg, ...)
└── src/
    ├── main.jsx                # entry point, HashRouter + Provider
    ├── App.jsx                 # layout utama + definisi route
    ├── index.css               # Tailwind + @media print
    │
    ├── data/                   # DATA SIMULASI (hardcode)
    │   ├── bills.js            # PLN, PDAM, Internet, Seminar
    │   ├── spp.js              # data mahasiswa + cicilan + kode tagihan
    │   ├── pulsa.js            # provider, prefix, nominal, paket data
    │   ├── banks.js            # daftar bank VA + instruksi transfer
    │   ├── tellers.js          # lokasi kantor/kasir
    │   └── promos.js           # banner promo
    │
    ├── context/
    │   ├── AppContext.jsx      # Provider + reducer (saldo, transaksi, user, status tagihan)
    │   ├── ThemeContext.jsx    # dark / light mode
    │   └── ToastContext.jsx    # antrean notifikasi
    │
    ├── hooks/
    │   ├── useLocalStorage.js
    │   ├── useCountdown.js     # timer QRIS / kedaluwarsa kode
    │   └── useFormValidation.js
    │
    ├── services/
    │   └── fakeApi.js          # simulasi request (setTimeout 800–1500 ms)
    │
    ├── utils/
    │   ├── format.js           # formatRupiah, formatTanggal
    │   ├── validators.js       # regex & aturan validasi
    │   ├── generators.js       # nomor VA, kode bayar, ID transaksi
    │   ├── provider.js         # deteksi provider dari prefix HP
    │   └── receiptPdf.js       # generate struk PDF dengan jsPDF
    │
    ├── components/
    │   ├── layout/             # Sidebar, BottomNav, Header, Layout
    │   ├── ui/                 # Button, Input, Card, Modal, Spinner, Skeleton, Badge, Toast, EmptyState
    │   ├── payment/            # PaymentMethodPicker, VirtualAccount, QrisPayment, TellerPayment,
    │   │                       # PaymentSummary, ConfirmModal, ProcessingOverlay, Receipt
    │   └── features/           # BillResultCard, InstallmentTable, ProviderGrid, NominalGrid, ...
    │
    └── pages/
        ├── Dashboard.jsx
        ├── BayarTagihan.jsx    # tab PLN / PDAM / Internet / Seminar
        ├── BiayaKuliah.jsx     # cek NIM + cek kode tagihan
        ├── PulsaPaket.jsx
        ├── Riwayat.jsx
        ├── Profil.jsx          # opsional: fake login
        ├── Bantuan.jsx         # opsional: FAQ
        └── NotFound.jsx
```

Prinsip modular: **data** (`data/`), **logika murni** (`utils/`, `services/`), **state** (`context/`, `hooks/`), dan **tampilan** (`components/`, `pages/`) dipisah.

---

## 4. Arsitektur & Routing

### 4.1 Daftar Route

| Path | Halaman | Keterangan |
|---|---|---|
| `/` | Dashboard | Saldo, quick access, promo, transaksi terakhir |
| `/tagihan` | Bayar Tagihan | Default tab PLN |
| `/tagihan/:kategori` | Bayar Tagihan | `pln`, `pdam`, `internet`, `seminar` |
| `/kuliah` | Biaya Kuliah / SPP | Tab "Cek NIM" & "Cek Kode Tagihan" |
| `/pulsa` | Isi Pulsa & Paket | Tab "Pulsa" & "Paket Data" |
| `/riwayat` | Riwayat Transaksi | Tabel + filter + grafik |
| `/riwayat/:id` | Detail Transaksi | Tampilkan struk |
| `/profil` | Profil (opsional) | Fake login, ganti nama, top up saldo |
| `/bantuan` | Bantuan/FAQ (opsional) | Accordion FAQ |
| `*` | 404 | Halaman tidak ditemukan |

### 4.2 Diagram Arsitektur

```
┌──────────────────────────────────────────────────────────┐
│ main.jsx                                                 │
│  └─ ThemeProvider → ToastProvider → AppProvider          │
│       └─ HashRouter → App (Layout)                       │
│            ├─ Header / Sidebar (desktop) / BottomNav (mobile)
│            └─ <Routes> → pages/*                         │
└──────────────────────────────────────────────────────────┘
        │ dispatch(action)                ▲ state
        ▼                                 │
┌──────────────────────┐   persist   ┌──────────────────┐
│ appReducer           │ ──────────▶ │ localStorage     │
└──────────────────────┘ ◀────────── └──────────────────┘
        ▲                  hydrate
        │ await
┌──────────────────────┐   lookup    ┌──────────────────┐
│ services/fakeApi.js  │ ──────────▶ │ data/*.js        │
└──────────────────────┘             └──────────────────┘
```

### 4.3 Simulasi API (`services/fakeApi.js`)

Semua pengecekan data melewati fungsi async agar terasa seperti memanggil server:

```js
// Jeda acak 800–1500 ms untuk meniru latensi jaringan
const delay = () => new Promise(r => setTimeout(r, 800 + Math.random() * 700));

export async function checkBill(kategori, idPelanggan) {
  await delay();
  const bill = billData[kategori]?.[idPelanggan];
  if (!bill) throw new Error('Nomor pelanggan tidak ditemukan');
  return bill;
}

export async function getSppByNim(nim) { /* ... */ }
export async function getSppByKode(kode) { /* ... */ }
export async function processPayment(payload) { /* ... return { trxId, waktu } */ }
```

---

## 5. State Management & LocalStorage

### 5.1 Bentuk State Global (`AppContext`)

```js
const initialState = {
  user: {
    name: 'Pengguna Demo',
    email: 'demo@titipbayar.id',
    isLoggedIn: false,
  },
  balance: 5_000_000,          // saldo simulasi (Rp)
  transactions: [],             // riwayat transaksi
  paidBills: {                  // status tagihan yang sudah dibayar (agar data dummy "berubah")
    pln: [], pdam: [], internet: [], seminar: [],
    spp: [],                    // id cicilan yang sudah lunas
  },
};
```

### 5.2 Actions (Reducer)

| Action | Efek |
|---|---|
| `ADD_TRANSACTION` | Menambah transaksi ke awal array `transactions` |
| `MARK_BILL_PAID` | Menambah ID pelanggan ke `paidBills[kategori]` |
| `MARK_SPP_PAID` | Menambah ID cicilan ke `paidBills.spp` |
| `DEDUCT_BALANCE` | Mengurangi saldo (jika metode "Saldo" dipakai — opsional) |
| `TOP_UP` | Menambah saldo (opsional, di halaman Profil) |
| `CLEAR_HISTORY` | Mengosongkan `transactions` |
| `LOGIN` / `LOGOUT` | Fake login |
| `RESET_APP` | Mengembalikan ke `initialState` |

### 5.3 Kunci LocalStorage

| Key | Isi |
|---|---|
| `titipbayar:state` | JSON dari state global (`user`, `balance`, `transactions`, `paidBills`) |
| `titipbayar:theme` | `"light"` / `"dark"` |
| `titipbayar:pending` | Transaksi QRIS/VA/Teller yang sedang menunggu (agar tidak hilang saat refresh) |

Penanganan:
- **Hydrate** saat aplikasi dibuka: `JSON.parse` dibungkus `try/catch`; jika rusak → kembali ke `initialState` + toast peringatan.
- **Persist** setiap kali state berubah (`useEffect` di `AppProvider`).
- Sertakan `version: 1` di data agar mudah migrasi bila struktur berubah.

### 5.4 Struktur Objek Transaksi

```js
{
  id: 'TRX-20261219-8F3K2A',        // unik
  createdAt: '2026-12-19T10:21:33.000Z',
  category: 'pln',                   // pln | pdam | internet | seminar | spp | pulsa | paket
  title: 'Tagihan Listrik PLN',
  customerId: '532101234567',
  customerName: 'Budi Santoso',
  details: { periode: 'Desember 2026', ... },   // isi berbeda per kategori
  amount: 245000,                    // pokok
  penalty: 5000,                     // denda
  adminFee: 2500,
  total: 252500,
  paymentMethod: 'va',               // va | qris | teller
  paymentInfo: { bank: 'BCA', vaNumber: '39012532101234567' },
  status: 'success',                 // success | pending | expired | failed
}
```

---

## 6. Model Data Simulasi

Disimpan di folder `src/data/`. Minimal sesuai ketentuan soal.

### 6.1 Tagihan Umum (`bills.js`)

```js
export const billData = {
  pln: {
    '532101234567': { name: 'Budi Santoso',   address: 'Jl. Melati No. 12, Bandung', tarif: 'R1/1300 VA',
                      period: 'Desember 2026', amount: 245000, penalty: 0,     dueDate: '2026-12-20' },
    '532109876543': { name: 'Siti Aminah',    ..., amount: 512300, penalty: 10000, ... },
    '532111122233': { name: 'Andi Wijaya',    ..., amount: 189750, penalty: 0,     ... },
    '532144455566': { name: 'Dewi Lestari',   ..., amount: 876400, penalty: 25000, ... },
    '532177788899': { name: 'Rudi Hartono',   ..., amount: 0,      status: 'paid' }, // contoh sudah lunas
  },
  pdam: {   // 3 data
    '1002003001': { ... }, '1002003002': { ... }, '1002003003': { ... },
  },
  internet: {   // 3 data (misal IndiHome/Biznet/First Media)
    '122334455667': { provider: 'IndiHome', paket: '50 Mbps', ... }, ...
  },
  seminar: {    // alphanumeric
    'SMNR2026A01': { event: 'Seminar Nasional AI 2026', tanggal: '2027-01-15', lokasi: 'Aula Utama', ... },
    'WKSP2026B07': { ... },
    'CONF2026X99': { ... },
  },
};
```

### 6.2 Biaya Kuliah (`spp.js`)

NIM **12 digit angka**, minimal 3 mahasiswa, masing-masing 6–8 cicilan. Setiap cicilan punya **kode tagihan 15 digit** yang bisa dicek langsung.

```js
export const students = {
  '202310000001': {
    name: 'Ahmad Fauzi', prodi: 'Teknik Informatika', angkatan: 2023,
    semester: '20252',   // 2025/2026 Genap
    installments: [
      { id: 'spp-0001-1', code: '986248962486431', desc: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-1', type: 'SPP', amount: 2500000, dueDate: '2025-09-10', status: 'paid' },
      { id: 'spp-0001-2', code: '986248962486432', desc: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-2', type: 'SPP', amount: 2500000, dueDate: '2025-10-10', status: 'paid' },
      { id: 'spp-0001-3', code: '986248962486433', desc: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-3', type: 'SPP', amount: 2500000, dueDate: '2025-11-10', status: 'unpaid' },
      { id: 'spp-0001-4', code: '986248962486434', desc: 'Biaya Praktikum',  type: 'Praktikum', amount: 750000, ... status: 'unpaid' },
      { id: 'spp-0001-5', code: '986248962486438', desc: 'Tagihan UTS',      type: 'UTS',       amount: 350000, ... status: 'unpaid' },
      { id: 'spp-0001-6', code: '986248962486439', desc: 'Tagihan UAS',      type: 'UAS',       amount: 350000, ... status: 'unpaid' },
      // ... hingga 8 item
    ],
  },
  '202310000002': { ... },
  '202210000015': { ... },
};
```

Status efektif cicilan = `status` di data **atau** sudah ada di `state.paidBills.spp` (hasil pembayaran sebelumnya).

### 6.3 Pulsa & Paket (`pulsa.js`)

```js
export const providers = [
  { id: 'telkomsel', name: 'Telkomsel',       logo: '/logos/telkomsel.svg', prefixes: ['0811','0812','0813','0821','0822','0823','0851','0852','0853'] },
  { id: 'indosat',   name: 'Indosat Ooredoo', logo: '/logos/indosat.svg',   prefixes: ['0814','0815','0816','0855','0856','0857','0858'] },
  { id: 'xl',        name: 'XL Axiata',       logo: '/logos/xl.svg',        prefixes: ['0817','0818','0819','0859','0877','0878'] },
  { id: 'axis',      name: 'Axis',            logo: '/logos/axis.svg',      prefixes: ['0831','0832','0833','0838'] },
  { id: 'tri',       name: 'Tri (3)',         logo: '/logos/tri.svg',       prefixes: ['0895','0896','0897','0898','0899'] },
  { id: 'smartfren', name: 'Smartfren',       logo: '/logos/smartfren.svg', prefixes: ['0881','0882','0883','0884','0885','0886','0887','0888','0889'] },
];

export const nominalPulsa = [10000, 25000, 50000, 100000, 200000];
// harga jual = nominal + biaya admin (misal Rp1.500)

export const paketData = {
  telkomsel: [
    { id: 'tsel-1', name: 'Internet 5 GB',  validity: '30 hari', price: 35000 },
    { id: 'tsel-2', name: 'Internet 12 GB', validity: '30 hari', price: 65000 },
    { id: 'tsel-3', name: 'Combo 25 GB',    validity: '30 hari', price: 100000 },
  ],
  // ... provider lain
};
```

### 6.4 Data Pendukung
- `banks.js`: BCA, BNI, Mandiri, BRI, Permata — masing-masing punya **prefix VA** dan langkah transfer (ATM, m-banking, internet banking).
- `tellers.js`: 4–5 lokasi simulasi (Kantor Pos, Indomaret, Alfamart, Kantor PLN/PDAM) beserta alamat & jam buka.
- `promos.js`: 3–4 banner promo untuk carousel dashboard.

---

## 7. Desain UI & Responsif

### 7.1 Palet Warna (Tailwind `theme.extend.colors`)

| Token | Light | Dark | Kegunaan |
|---|---|---|---|
| `primary` | `#0F766E` (teal-700) | `#14B8A6` (teal-500) | Tombol utama, link aktif |
| `primary-soft` | `#CCFBF1` | `#134E4A` | Latar badge, highlight |
| `accent` | `#F59E0B` | `#FBBF24` | Promo, penanda penting |
| `success` | `#16A34A` | `#22C55E` | Lunas, sukses |
| `danger` | `#DC2626` | `#F87171` | Error, belum lunas, denda |
| `surface` | `#FFFFFF` | `#1E293B` | Card |
| `background` | `#F1F5F9` | `#0F172A` | Latar halaman |

- Font: **Plus Jakarta Sans** / **Inter** (Google Fonts).
- Radius: `rounded-2xl` untuk card, `rounded-xl` untuk tombol & input.
- Kontras teks minimal **4.5:1** (WCAG AA).

### 7.2 Breakpoint (Mobile-first)

| Breakpoint | Lebar | Layout |
|---|---|---|
| default | < 640px | **Mobile**: header ringkas + **bottom navigation** 5 ikon, konten 1 kolom |
| `sm` | ≥ 640px | Grid kategori 3–4 kolom |
| `md` | ≥ 768px | **Tablet**: konten 2 kolom (form + ringkasan) |
| `lg` | ≥ 1024px | **Desktop**: **sidebar kiri** tetap, konten maks `max-w-6xl` |
| `xl` | ≥ 1280px | Panel ringkasan pembayaran *sticky* di sisi kanan |

### 7.3 Layout Mobile vs Desktop

```
MOBILE (< 1024px)                    DESKTOP (≥ 1024px)
┌──────────────────────┐             ┌──────────┬──────────────────────────────┐
│ ☰ TitipBayar   🌙 👤 │             │ LOGO     │ Header: judul halaman  🌙 👤 │
├──────────────────────┤             │          ├──────────────────────────────┤
│                      │             │ Beranda  │ ┌──────────────┐ ┌─────────┐ │
│   Konten halaman     │             │ Tagihan  │ │ Form / Daftar│ │Ringkasan│ │
│   (1 kolom, stack)   │             │ Kuliah   │ │              │ │ (sticky)│ │
│                      │             │ Pulsa    │ └──────────────┘ └─────────┘ │
│                      │             │ Riwayat  │                              │
├──────────────────────┤             │ ──────── │                              │
│ 🏠  🧾  🎓  📱  🕘   │ ← BottomNav │ Profil   │                              │
└──────────────────────┘             │ Bantuan  │                              │
                                     └──────────┴──────────────────────────────┘
```

- Tabel (Riwayat, cicilan SPP) di mobile berubah menjadi **card list**; di desktop tampil sebagai `<table>`.
- Modal di mobile tampil sebagai **bottom sheet** (muncul dari bawah, lebar penuh); di desktop sebagai dialog di tengah.
- Target sentuh minimal **44×44px**.

### 7.4 Animasi
- Transisi halaman: fade + slide 150–200 ms.
- Toast: slide-in dari kanan atas (desktop) / atas (mobile).
- Checkmark animasi di layar sukses.
- Menghormati `prefers-reduced-motion`.

---

## 8. Rancangan Halaman

> 📐 Wireframe lengkap per menu (mobile & desktop) ada di [rancangan-tampilan.md](rancangan-tampilan.md).

### 8.1 Dashboard / Beranda
- **Kartu saldo**: saldo simulasi, tombol tampil/sembunyikan nominal (ikon mata), tombol "Top Up" (opsional).
- **Quick access** (grid ikon): Listrik, PDAM, Internet, Seminar, Biaya Kuliah, Pulsa, Paket Data, Riwayat.
- **Promo banner**: carousel 3–4 slide (auto-slide + tombol prev/next + indikator titik, bisa dikontrol keyboard).
- **Ringkasan bulan ini**: total pengeluaran & jumlah transaksi.
- **Transaksi terakhir**: 3–5 item, link "Lihat semua" → `/riwayat`.

### 8.2 Bayar Tagihan
- **Tab kategori**: PLN | PDAM | Internet | Seminar/Event (`role="tablist"`).
- **Form**: input ID pelanggan (label menyesuaikan kategori) + tombol **Cek Tagihan**.
- Saat cek: tombol disabled + spinner, area hasil menampilkan **skeleton**.
- **Hasil (BillResultCard)**: nama, alamat/periode, tagihan pokok, denda (merah jika ada), biaya admin, **total**, jatuh tempo (badge merah jika lewat).
- Jika sudah lunas: card dengan badge "LUNAS" dan tombol bayar disembunyikan.
- Lanjut ke **Pilih Metode Pembayaran** → alur di [bagian 9](#9-alur-pembayaran-user-journey).
- Contoh nomor uji ditampilkan sebagai *chip* "Coba nomor contoh" agar mudah didemokan.

### 8.3 Biaya Kuliah / SPP (fitur unggulan)
Dua tab:

**Tab A — Cek dengan NIM**
1. Input NIM (12 digit) + tombol **Lihat Tagihan Semester**.
2. Kartu profil mahasiswa: nama, NIM, prodi, semester.
3. **Tabel cicilan** (desktop) / card list (mobile):

   | ☐ | No | Deskripsi | Jatuh Tempo | Jumlah | Status |
   |---|---|---|---|---|---|
   | ☐ | 1 | SPP Semester Ganjil 2025/2026 - Cicilan ke-1 | 10 Sep 2025 | Rp2.500.000 | 🟢 Lunas |
   | ☑ | 3 | SPP Semester Ganjil 2025/2026 - Cicilan ke-3 | 10 Nov 2025 | Rp2.500.000 | 🔴 Belum Lunas |

   - Checkbox **disabled** untuk cicilan yang sudah lunas.
   - Checkbox "Pilih semua yang belum lunas" di header.
   - **Total otomatis** (`useMemo`) di footer/panel sticky: jumlah item terpilih + total rupiah.
   - Tombol **Bayar (n) Tagihan** disabled jika belum ada pilihan.
   - Progress bar: "3 dari 8 cicilan lunas".

**Tab B — Cek dengan Kode Tagihan**
1. Input kode tagihan (15 digit) + tombol **Cek**.
2. Tampilkan detail satu baris:
   `986248962486438 | Tagihan UTS | Semester 20252 | Belum Lunas`
   lengkap dengan nama mahasiswa, NIM, jumlah, dan tombol **Bayar**.

### 8.4 Isi Pulsa & Paket
1. **Input nomor HP** — provider **terdeteksi otomatis** dari prefix (logo muncul di dalam input).
2. **Grid provider** (6 card berlogo) — terpilih otomatis sesuai prefix, tetap bisa diklik manual; jika pilihan manual tidak cocok dengan prefix → peringatan.
3. **Tab Pulsa | Paket Data**
   - Pulsa: grid nominal Rp10.000 – Rp200.000 + input **nominal custom** (min Rp5.000, maks Rp1.000.000, kelipatan Rp1.000).
   - Paket: daftar paket populer sesuai provider (nama, kuota, masa aktif, harga).
4. **Preview**: nomor tujuan, provider, nominal/paket, harga, biaya admin, total.
5. Metode pembayaran & proses sama seperti tagihan umum.

### 8.5 Riwayat Transaksi
- **Filter**: kategori (dropdown), status, metode, rentang tanggal, pencarian (ID transaksi / nama / nomor).
- **Urutkan**: terbaru / terlama / nominal.
- **Tabel** (desktop) / card list (mobile): ID, tanggal, kategori, keterangan, metode, total, status, aksi "Lihat Struk".
- **Statistik (Chart.js)**: doughnut pengeluaran per kategori + bar pengeluaran per bulan.
- **Ekspor** (opsional): unduh riwayat ke CSV.
- Tombol **Hapus Riwayat** → modal konfirmasi → kosongkan → toast sukses.
- **Empty state** dengan ilustrasi + tombol "Mulai Transaksi".

### 8.6 Profil (opsional)
- Fake login (nama + email, tanpa password nyata), disimpan di localStorage.
- Edit nama, top up saldo simulasi, toggle tema, tombol **Reset Data Aplikasi**.

### 8.7 Bantuan / FAQ (opsional)
- Accordion FAQ (`<details>`/`aria-expanded`), daftar nomor contoh untuk uji coba, kontak CS (simulasi).

---

## 9. Alur Pembayaran (User Journey)

Satu alur yang **dipakai ulang** oleh semua kategori (Tagihan, SPP, Pulsa).

```
 ┌────────┐   ┌──────────┐   ┌─────────┐   ┌──────────────┐   ┌────────────┐   ┌──────────┐   ┌────────────┐
 │ 1.Input│──▶│2.Validasi│──▶│3.Preview│──▶│4.Pilih Metode│──▶│5.Konfirmasi│──▶│6.Instruksi│──▶│7.Hasil /   │
 │  data  │   │ + Cek    │   │ tagihan │   │ VA/QRIS/Kasir│   │   (modal)  │   │ & Proses  │   │   Struk    │
 └────────┘   └──────────┘   └─────────┘   └──────────────┘   └────────────┘   └──────────┘   └────────────┘
      ▲            │ gagal                                          │ batal
      └────────────┘ (pesan error di bawah input)                   └──▶ kembali ke langkah 4
```

**Stepper** di bagian atas form menunjukkan posisi pengguna: `Data → Rincian → Pembayaran → Selesai`.

### Rincian langkah
1. **Input** — pengguna mengisi ID/NIM/nomor HP.
2. **Validasi** — real-time (saat mengetik/`onBlur`) + saat submit. Lolos → panggil `fakeApi` dengan loading.
3. **Preview** — card rincian tagihan + biaya admin + total.
4. **Pilih Metode** — radio card VA / QRIS / Bayar di Kasir. Untuk VA, pilih bank.
   Klik "Bayar Sekarang" tanpa memilih metode → error inline + toast *"Pilih metode pembayaran terlebih dahulu"*.
5. **Konfirmasi** — modal ringkasan: "Anda akan membayar **Rp252.500** untuk **PLN 532101234567** via **VA BCA**. Lanjutkan?" [Batal] [Ya, Bayar].
6. **Instruksi & Proses** — tampil sesuai metode ([bagian 10](#10-metode-pembayaran)). Pengguna menekan tombol simulasi ("Saya Sudah Transfer" / "Simulasikan Scan" / "Konfirmasi Pembayaran Kasir") → **overlay loading** spinner + teks *"Memproses pembayaran..."* (1–1,5 detik).
7. **Hasil** — layar/modal sukses (animasi centang) + **Struk**:
   - Simpan transaksi ke localStorage, tandai tagihan lunas, toast sukses.
   - Tombol: **Cetak** (`window.print()`), **Unduh PDF** (jsPDF), **Kembali ke Beranda**, **Lihat Riwayat**.

### Status transaksi
| Status | Kapan |
|---|---|
| `pending` | Kode VA/QRIS/kasir sudah dibuat, belum dibayar |
| `success` | Pembayaran disimulasikan berhasil |
| `expired` | Timer QRIS habis / kode kasir kedaluwarsa |
| `failed` | (opsional) simulasi gagal acak ~5% untuk demo error handling |

---

## 10. Metode Pembayaran

### 10.1 Virtual Account
- Pilih bank: BCA, BNI, Mandiri, BRI, Permata.
- **Nomor VA unik**: `prefix bank (4–5 digit)` + `ID pelanggan / NIM / nomor HP (dipotong)` + `2 digit acak`, total 16 digit.
  Contoh BCA: `39012 532101234567 4` → ditampilkan berkelompok `3901 2532 1012 3456 74`.
- Tombol **Salin** (Clipboard API) + toast "Nomor VA disalin".
- Batas waktu bayar 24 jam (ditampilkan).
- **Instruksi transfer** per bank dalam accordion: ATM, Mobile Banking, Internet Banking.
- Tombol simulasi: **"Saya Sudah Transfer"**.

### 10.2 QRIS
- QR code dibuat dengan `qrcode.react` dari payload string, misal:
  `TITIPBAYAR|TRX-20261219-8F3K2A|252500|EXP:1766139693`.
- **Countdown 5 menit** (`useCountdown`), format `04:59`. Warna berubah merah di < 1 menit.
- Saat habis → QR di-blur + label "Kedaluwarsa" + tombol **Buat QR Baru**; status `expired`.
- Logo QRIS + daftar e-wallet pendukung (simulasi).
- Tombol simulasi: **"Simulasikan Scan & Bayar"**.

### 10.3 Bayar di Teller / Kasir
- **Kode pembayaran** 12 karakter, misal `TB-7K3P-9QX2` (huruf + angka, tanpa karakter ambigu `0/O`, `1/I`).
- Berlaku 2×24 jam.
- **Daftar lokasi** (card): nama, alamat, jam operasional, (opsional) link "Lihat di peta".
- Langkah: datang ke kasir → sebutkan kode → bayar tunai → simpan struk.
- Tombol simulasi: **"Konfirmasi Pembayaran di Kasir"**.

### 10.4 Biaya Admin (simulasi)
| Metode | Biaya |
|---|---|
| Virtual Account | Rp4.000 |
| QRIS | 0,7% (dibulatkan) |
| Teller/Kasir | Rp2.500 |

---

## 11. Validasi Form

Disimpan di `utils/validators.js`, dipakai lewat hook `useFormValidation`.

| Field | Aturan | Regex | Pesan error |
|---|---|---|---|
| ID PLN | 12 digit angka | `/^\d{12}$/` | "ID pelanggan PLN harus 12 digit angka" |
| No. PDAM | 8–12 digit angka | `/^\d{8,12}$/` | "Nomor PDAM harus 8–12 digit angka" |
| ID Internet | 8–12 digit angka | `/^\d{8,12}$/` | "ID pelanggan harus 8–12 digit angka" |
| Kode Seminar | 8–12 alfanumerik | `/^[A-Z0-9]{8,12}$/i` | "Kode referensi 8–12 huruf/angka" |
| NIM | 12 digit angka | `/^\d{12}$/` | "NIM harus 12 digit angka" |
| Kode Tagihan SPP | 15 digit angka | `/^\d{15}$/` | "Kode tagihan harus 15 digit angka" |
| No. HP | 10–13 digit, awalan 08 | `/^08\d{8,11}$/` | "Nomor HP harus diawali 08 dan 10–13 digit" |
| Prefix HP | Terdaftar di provider | lookup 4 digit awal | "Prefix nomor tidak dikenali" |
| Nominal custom | 5.000 – 1.000.000, kelipatan 1.000 | — | "Nominal minimal Rp5.000, kelipatan Rp1.000" |
| Metode bayar | Wajib dipilih | — | "Pilih metode pembayaran" |
| Bank VA | Wajib bila metode VA | — | "Pilih bank tujuan" |

Perilaku:
- **Real-time**: validasi saat mengetik setelah field pernah di-*blur* (agar tidak langsung merah saat mulai mengetik).
- **On submit**: validasi semua field, fokus otomatis ke field pertama yang error.
- Input angka memakai `inputMode="numeric"` (keyboard angka di mobile) dan menyaring karakter non-angka.
- Penghitung karakter kecil (misal `8/12`) di bawah input.
- Error ditampilkan di bawah input dengan ikon + `aria-describedby` + `aria-invalid="true"`.
- Field valid diberi border hijau + ikon centang.

---

## 12. Komponen UX Pendukung

| Fitur | Implementasi |
|---|---|
| **Loading — tombol** | Tombol disabled + spinner + teks berubah ("Mengecek...") |
| **Loading — konten** | `Skeleton` card saat cek tagihan / daftar cicilan |
| **Loading — proses bayar** | `ProcessingOverlay` layar penuh: spinner + "Memproses pembayaran..." + cegah klik ganda |
| **Toast** | `ToastContext` dengan `showToast({ type, title, message })`; tipe `success`/`error`/`info`/`warning`; auto-hilang 4 detik, bisa ditutup, maks 3 tampil, `aria-live="polite"` |
| **Modal** | Komponen `Modal` via React Portal: fokus terperangkap (focus trap), tutup dengan `Esc` / klik backdrop, kembalikan fokus ke pemicu |
| **Konfirmasi** | `ConfirmModal` untuk bayar, hapus riwayat, reset data, keluar halaman saat transaksi pending |
| **Struk** | Komponen `Receipt`: logo, ID transaksi, waktu, rincian, metode, total, status LUNAS, catatan "Transaksi simulasi" |
| **Cetak** | `window.print()` + `@media print` yang hanya menampilkan `.receipt` (sembunyikan nav, tombol, toast) |
| **Unduh PDF** | `utils/receiptPdf.js` dengan jsPDF, nama file `struk-TRX-xxxx.pdf` |
| **Empty state** | Ilustrasi + teks + CTA saat riwayat kosong / filter tanpa hasil |
| **Dark mode** | Tailwind `darkMode: 'class'`, default mengikuti `prefers-color-scheme`, tersimpan di localStorage |
| **Format angka** | `Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })` |
| **Format tanggal** | `Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' })` |

Contoh CSS cetak:
```css
@media print {
  body * { visibility: hidden; }
  .receipt, .receipt * { visibility: visible; }
  .receipt { position: absolute; inset: 0; box-shadow: none; }
  .no-print { display: none !important; }
}
```

---

## 13. Accessibility

- **Semantic HTML**: `<header>`, `<nav>`, `<main>`, `<section>`, `<aside>`, `<footer>`, `<table>` dengan `<caption>` & `<th scope>`.
- Satu `<h1>` per halaman; judul halaman (`document.title`) diperbarui per route.
- Link **"Lewati ke konten utama"** (skip link).
- Semua input punya `<label>`; error terhubung via `aria-describedby`.
- Tab kategori memakai pola ARIA **tabs** (`role="tablist"`, `role="tab"`, `aria-selected`, navigasi panah kiri/kanan).
- Pilihan provider/nominal/metode memakai **radio group** (bisa dipilih dengan keyboard).
- Modal: `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, focus trap, `Esc` untuk tutup.
- Toast & status loading memakai `aria-live` (`polite` untuk info, `assertive` untuk error).
- Countdown QRIS: diumumkan per menit saja (bukan tiap detik) agar tidak mengganggu screen reader.
- Navigasi aktif memakai `aria-current="page"`.
- Fokus terlihat jelas (`focus-visible:ring-2 ring-primary`).
- Ikon dekoratif `aria-hidden="true"`; tombol ikon saja diberi `aria-label`.
- Status tidak hanya dibedakan dengan warna (selalu ada teks "Lunas"/"Belum Lunas").

---

## 14. Edge Case

| Kasus | Penanganan |
|---|---|
| NIM tidak terdaftar | Error inline "NIM tidak ditemukan" + toast error; daftar cicilan dikosongkan |
| Kode tagihan tidak ditemukan | Error inline "Kode tagihan tidak terdaftar" |
| ID pelanggan tidak ditemukan | Error inline + saran "Periksa kembali nomor Anda" |
| Membayar tagihan yang sudah lunas | Card menampilkan badge **LUNAS**, tombol bayar diganti info "Tagihan sudah dibayar pada {tanggal}"; checkbox cicilan lunas disabled |
| Semua cicilan sudah lunas | Pesan "Semua tagihan semester ini sudah lunas 🎉" |
| Nomor HP tidak valid | Error real-time; tombol lanjut disabled |
| Prefix HP tidak dikenali | Peringatan dan provider tidak terpilih otomatis |
| Provider manual ≠ prefix | Peringatan "Nomor ini terdeteksi sebagai {provider}" + opsi ganti |
| Bayar tanpa memilih metode | Error inline pada grup metode + fokus ke grup + toast |
| Metode VA tanpa memilih bank | Error "Pilih bank tujuan" |
| Klik bayar berkali-kali | Tombol disabled selama proses (cegah double submit) |
| QRIS kedaluwarsa | Status `expired`, tombol bayar nonaktif, tawarkan buat QR baru |
| Refresh saat transaksi pending | Transaksi pending dipulihkan dari `titipbayar:pending` |
| Hapus riwayat | Modal konfirmasi; jika riwayat kosong, tombol disabled |
| localStorage rusak / penuh | `try/catch`, reset ke default + toast peringatan |
| Route tidak dikenal | Halaman 404 dengan tombol kembali |
| Input berisi spasi / tanda hubung | Dibersihkan otomatis (`trim`, hapus non-digit untuk field angka) |

---

## 15. Daftar Komponen

### Layout
`Layout`, `Header`, `Sidebar` (desktop), `BottomNav` (mobile), `ThemeToggle`, `SkipLink`

### UI dasar
`Button` (variant: primary/secondary/ghost/danger, prop `loading`), `Input`, `Select`, `Checkbox`, `RadioCard`, `Card`, `Badge`, `Tabs`, `Modal`, `ConfirmModal`, `Spinner`, `Skeleton`, `Toast`/`ToastContainer`, `EmptyState`, `Stepper`, `Accordion`, `CopyButton`

### Pembayaran (dipakai ulang)
`PaymentFlow` (mengatur langkah), `PaymentSummary`, `PaymentMethodPicker`, `BankPicker`, `VirtualAccountPanel`, `QrisPanel`, `TellerPanel`, `ProcessingOverlay`, `SuccessScreen`, `Receipt`

### Fitur
`BalanceCard`, `QuickAccessGrid`, `PromoCarousel`, `RecentTransactions`, `BillCheckForm`, `BillResultCard`, `StudentInfoCard`, `InstallmentTable`, `InstallmentCardList`, `BillCodeResult`, `PhoneInput`, `ProviderGrid`, `NominalGrid`, `PackageList`, `HistoryFilter`, `HistoryTable`, `SpendingChart`

### Kontrak `PaymentFlow`
Agar semua kategori memakai alur yang sama:
```jsx
<PaymentFlow
  order={{
    category: 'pln',
    title: 'Tagihan Listrik PLN',
    customerId: '532101234567',
    customerName: 'Budi Santoso',
    items: [{ label: 'Tagihan Pokok', amount: 245000 }, { label: 'Denda', amount: 5000 }],
    subtotal: 250000,
  }}
  onSuccess={(trx) => dispatch({ type: 'MARK_BILL_PAID', payload: { kategori: 'pln', id: trx.customerId } })}
/>
```

---

## 16. Rencana Pengerjaan

| Tahap | Pekerjaan | Hasil |
|---|---|---|
| 1. Setup | Vite + React, Tailwind, Router, ESLint/Prettier, Git repo | Proyek berjalan |
| 2. UI statis | Layout (sidebar/bottom nav), komponen UI dasar, tema warna, dark mode | Kerangka semua halaman |
| 3. Data & utils | `data/*.js`, `format.js`, `validators.js`, `generators.js`, `fakeApi.js` | Data dummy & fungsi siap pakai |
| 4. State | `AppContext`, `ToastContext`, `useLocalStorage` | Data tersimpan saat refresh |
| 5. Alur bayar | `PaymentFlow` + 3 metode + konfirmasi + loading + struk | Alur lengkap reusable |
| 6. Bayar Tagihan | 4 kategori, cek tagihan, sudah lunas | Fitur A selesai |
| 7. Biaya Kuliah | Cek NIM, tabel cicilan, multi-select, total, cek kode tagihan | Fitur B selesai |
| 8. Pulsa & Paket | Deteksi provider, nominal, paket, preview | Fitur C selesai |
| 9. Riwayat | Tabel, filter, hapus, grafik, detail struk | Riwayat selesai |
| 10. Dashboard & opsional | Saldo, quick access, promo, profil, FAQ | Halaman pendukung |
| 11. Polishing | Aksesibilitas, animasi, print, PDF, uji responsif & edge case | Siap demo |
| 12. Dokumentasi & deploy | README, screenshot, deploy GitHub Pages/Netlify, video demo | Deliverables |

---

## 17. Checklist Pengujian

**Fungsional**
- [ ] Setiap dari 5 ID PLN, 3 PDAM, 3 Internet, 3 Seminar menampilkan data benar
- [ ] Ketiga metode (VA, QRIS, Kasir) bisa menyelesaikan transaksi
- [ ] Nomor VA berbeda untuk tiap transaksi; tombol salin berfungsi
- [ ] Countdown QRIS 5 menit berjalan & kedaluwarsa dengan benar
- [ ] Ketiga NIM menampilkan 6–8 cicilan; total berubah sesuai checkbox
- [ ] Cek kode tagihan menampilkan `kode | deskripsi | semester | status`
- [ ] Cicilan yang sudah dibayar berubah menjadi "Lunas" (juga setelah refresh)
- [ ] Deteksi provider dari prefix untuk 6 provider
- [ ] Nominal custom tervalidasi
- [ ] Transaksi muncul di Riwayat & Dashboard; filter & pencarian bekerja
- [ ] Hapus riwayat dengan konfirmasi
- [ ] Cetak struk hanya menampilkan struk; unduh PDF berhasil

**Edge case** — semua baris di [bagian 14](#14-edge-case).

**Responsif** (Chrome DevTools)
- [ ] 360×640 (Android kecil), 390×844 (iPhone), 768×1024 (tablet), 1366×768 & 1920×1080 (desktop)
- [ ] Tidak ada scroll horizontal; tabel berubah ke card list di mobile

**Aksesibilitas**
- [ ] Seluruh alur bisa diselesaikan **hanya dengan keyboard**
- [ ] Lighthouse Accessibility ≥ 90
- [ ] Kontras warna lolos di light & dark mode

---

## 18. Pemetaan ke Rubrik Penilaian

| Aspek (Bobot) | Yang Dikerjakan |
|---|---|
| **Fungsionalitas (35%)** | 5 halaman wajib + 2 opsional, alur SPP multi-select & cek kode tagihan, 3 metode pembayaran, localStorage, semua edge case |
| **UI/UX (25%)** | Tema teal konsisten, mobile-first, sidebar/bottom nav, skeleton & spinner, toast, modal konfirmasi, stepper, struk |
| **Kode JavaScript (20%)** | Struktur modular (data/utils/services/context/components), reducer terpusat, validator terpisah, komentar JSDoc, ESLint |
| **Kreativitas (10%)** | Dark mode, animasi halus, export PDF, grafik Chart.js, deteksi provider otomatis, bottom sheet mobile, ekspor CSV |
| **Dokumentasi (10%)** | README lengkap + screenshot desktop & mobile + link demo + video demo |

---

## 19. Rencana README

```
# TitipBayar
Deskripsi singkat aplikasi.

## Demo
Link GitHub Pages / Netlify + video demo.

## Tech Stack
React, Vite, Tailwind CSS, React Router, qrcode.react, jsPDF, Chart.js.

## Cara Menjalankan
1. npm install
2. npm run dev → buka http://localhost:5173
(atau buka hasil build di folder dist/ / link demo)

## Fitur
Daftar fitur yang sudah diimplementasikan (checklist).

## Data Uji Coba
Tabel nomor PLN, PDAM, Internet, Seminar, NIM, kode tagihan, dan nomor HP contoh.

## Screenshot
Desktop & mobile untuk setiap halaman.

## Struktur Folder
## Catatan
Semua transaksi hanya simulasi, tanpa uang sungguhan & tanpa API nyata.
```
