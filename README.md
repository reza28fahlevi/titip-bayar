# TitipBayar

Aplikasi web **simulasi pembayaran** tagihan PLN, PDAM, internet, seminar/event, **biaya kuliah (SPP)**, serta **pulsa & paket data**. Dibangun sebagai Single Page Application dengan **React JS**, responsif untuk desktop dan mobile, tanpa backend — semua data tersimpan di **localStorage** browser.

> ⚠️ Semua transaksi hanya simulasi. Tidak ada uang sungguhan, tidak ada API atau database nyata.

Dokumen perancangan: [rancangan.md](rancangan.md) · [rancangan-tampilan.md](rancangan-tampilan.md) · mockup per halaman di folder [rancangan-tampilan/](rancangan-tampilan/).

---

## Demo

- Link demo: _(isi setelah deploy ke GitHub Pages / Netlify)_
- Video demo: _(opsional)_

## Tech Stack

| Kategori | Teknologi |
|---|---|
| Framework UI | React 18 + Vite 5 |
| Routing | React Router v6 (`HashRouter`, aman untuk GitHub Pages) |
| Styling | Tailwind CSS 3 dengan token **Material Design 3** (CSS variable, light & dark) |
| Ikon & font | Material Symbols, Wix Madefor Display, Instrument Sans, Red Hat Mono (Google Fonts) |
| State | Context API + `useReducer`, disimpan otomatis ke `localStorage` |
| QRIS | `qrcode.react` |
| Struk PDF | `jsPDF` (dimuat hanya saat dibutuhkan) |
| Grafik | `Chart.js` + `react-chartjs-2` |

## Cara Menjalankan

Butuh **Node.js 18+** dan koneksi internet (untuk font & ikon dari Google Fonts).

```bash
npm install       # pasang dependensi
npm run dev       # mode pengembangan → buka http://localhost:5173
```

Build untuk produksi / deploy:

```bash
npm run build     # hasil di folder dist/
npm run preview   # coba hasil build → http://localhost:4173
```

Folder `dist/` bisa langsung diunggah ke GitHub Pages atau Netlify (konfigurasi `base: './'` dan `HashRouter` sudah disiapkan).

### Deploy dengan Docker + Caddy

Project sudah dilengkapi `Dockerfile` (multi-stage: build Node 20 → serve Nginx alpine), `nginx.conf`, dan `docker-compose.yml` (container `titip-bayar`, tanpa `ports:`, limit memori 64 MB, jaringan eksternal `proxy-net`).

```bash
cd ~/apps
git clone https://github.com/username/titip-bayar.git titip-bayar
cd titip-bayar
docker compose up -d --build
```

Tambahkan ke `~/apps/proxy/Caddyfile`, lalu reload Caddy:

```caddyfile
titipbayar.domainkamu.com {
    reverse_proxy titip-bayar:80
}
```

```bash
docker exec -w /etc/caddy caddy-proxy caddy reload
```

Update kode: `git pull && docker compose up -d --build`. Cek error: `docker logs titip-bayar --tail 50`.

## Fitur

### Halaman
- [x] **Beranda** — saldo (bisa disembunyikan), top up, promo carousel (auto-slide, swipe, keyboard), 8 akses cepat layanan, ringkasan bulan ini, 5 transaksi terakhir
- [x] **Bayar Tagihan** — tab PLN, PDAM, Internet, Seminar/Event; cek tagihan; rincian + denda + jatuh tempo
- [x] **Biaya Kuliah / SPP** — cek dengan NIM (daftar cicilan, pilih beberapa sekaligus, total otomatis, progres lunas) dan cek kode tagihan 15 digit
- [x] **Isi Pulsa & Paket** — deteksi provider otomatis dari prefix, 6 provider, nominal + nominal custom, paket data per provider, halaman Periksa Pesanan
- [x] **Riwayat Transaksi** — statistik, grafik per kategori & per bulan, pencarian, filter (kategori, status, metode, rentang tanggal), urutan, paginasi, ekspor CSV, hapus semua
- [x] **Detail Transaksi** — struk, cetak, unduh PDF, bagikan, bayar lagi, lanjutkan pembayaran yang masih menunggu
- [x] **Profil** (opsional) — fake login, ubah profil, top up, mode gelap, sembunyikan saldo, reset data, keluar
- [x] **Bantuan / FAQ** (opsional) — pencarian, filter kategori, accordion, data uji coba (klik untuk salin)
- [x] **Halaman 404**

### Alur pembayaran (dipakai semua layanan)
`Input → Validasi → Rincian → Pilih metode → Konfirmasi → Instruksi & proses → Struk`

- [x] **Virtual Account** — pilih bank (BCA, BNI, Mandiri, BRI, Permata), nomor VA unik 16 digit, tombol salin, instruksi per kanal (ATM / mobile / internet banking), batas 24 jam
- [x] **QRIS** — QR code asli (`qrcode.react`), hitung mundur **5 menit**, progress bar, QR kedaluwarsa + **Buat QR Baru**
- [x] **Bayar di Teller / Kasir** — kode bayar (tanpa karakter ambigu), langkah, daftar 5 lokasi, batas 48 jam
- [x] **Saldo TitipBayar** (tambahan) — tanpa biaya admin, memotong saldo, validasi saldo tidak cukup
- [x] Biaya admin otomatis (VA Rp4.000 · QRIS 0,7% · Kasir Rp2.500 · Saldo Rp0)
- [x] Transaksi berstatus **Menunggu** tersimpan dan bisa dilanjutkan dari Riwayat walau halaman di-refresh; otomatis **Kedaluwarsa** setelah batas waktu

### UX & teknis
- [x] Responsif mobile-first: **sidebar** di desktop, **bottom navigation** di mobile, tabel → kartu di mobile, modal → **bottom sheet** di mobile, bar total *sticky* di mobile
- [x] Validasi real-time + saat submit (regex), pesan error di bawah input, fokus ke field yang salah
- [x] Loading state: spinner tombol, skeleton, overlay "Memproses pembayaran…" (mencegah klik ganda)
- [x] Toast notifikasi (sukses, error, info, peringatan)
- [x] Modal konfirmasi (bayar, hapus riwayat, reset data, keluar)
- [x] Struk bisa dicetak (`window.print()` + `@media print`) dan diunduh PDF (`jsPDF`)
- [x] **Mode gelap** mengikuti sistem, bisa diubah, tersimpan
- [x] Aksesibilitas: HTML semantik, skip link, ARIA tabs/dialog/switch/radiogroup, `aria-live`, focus trap modal, navigasi keyboard, `prefers-reduced-motion`

### Edge case yang ditangani
NIM / kode tagihan / ID pelanggan tidak terdaftar · membayar tagihan yang sudah lunas · nomor HP tidak valid / prefix tidak dikenal / provider tidak cocok · bayar tanpa memilih metode atau bank · saldo tidak cukup · QRIS kedaluwarsa · klik bayar berkali-kali · hapus riwayat (dengan konfirmasi) · data localStorage rusak · route tidak dikenal (404).

## Data Uji Coba

| Layanan | Nomor | Keterangan |
|---|---|---|
| PLN | `532101234567` | Terlambat, ada denda |
| PLN | `532109876543`, `532111122233`, `532144455566` | Belum lunas |
| PLN | `532177788899` | Sudah lunas |
| PDAM | `1002003001`, `1002003002` | Belum lunas (yang kedua ada denda) |
| PDAM | `1002003003` | Sudah lunas |
| Internet | `122334455667`, `122334455668`, `122334455669` | Belum lunas |
| Seminar | `SMNR2026A01`, `WKSP2026B07` | Belum lunas |
| Seminar | `CONF2026X99` | Sudah lunas |
| NIM | `202310000001` | 8 cicilan, 3 lunas |
| NIM | `202310000002` | 7 cicilan, 1 lunas |
| NIM | `202210000015` | 6 cicilan, 3 lunas |
| NIM | `202110000007` | Semua lunas |
| Kode tagihan SPP | `986248962486438` | Tagihan UTS · Semester 20252 · Belum Lunas |
| No. HP | `081234567890` (Telkomsel), `081712345678` (XL), `085612345678` (Indosat), `089912345678` (Tri), `088112345678` (Smartfren), `083812345678` (Axis) | |

Data lengkap ada di [src/data/](src/data/). Status "lunas" hasil pembayaran disimpan di localStorage — gunakan **Profil › Reset Data Aplikasi** untuk mengulang dari awal.

## Screenshot

| Desktop | Mobile |
|---|---|
| ![Beranda desktop](docs/screenshots/desktop-beranda.png) | ![Beranda mobile](docs/screenshots/mobile-beranda.png) |
| ![Virtual Account](docs/screenshots/desktop-virtual-account.png) | ![Tagihan mobile](docs/screenshots/mobile-tagihan.png) |
| ![Riwayat](docs/screenshots/desktop-riwayat.png) | ![SPP mobile](docs/screenshots/mobile-spp.png) |
| ![Struk](docs/screenshots/desktop-struk.png) | ![QRIS mobile](docs/screenshots/mobile-qris.png) |

## Struktur Folder

```
src/
├── main.jsx, App.jsx, index.css   # entry, route, token warna + CSS cetak
├── data/          # data simulasi: tagihan, SPP, pulsa, bank & lokasi kasir, konten
├── context/       # AppContext (reducer + localStorage), ThemeContext, ToastContext
├── hooks/         # useCountdown, useCompletePayment, useCopy, useDocumentTitle, ...
├── services/      # fakeApi.js — simulasi request dengan jeda 800–1500 ms
├── utils/         # format, validators, generators, payment, categories, receipt (PDF)
├── components/
│   ├── layout/    # Layout, Sidebar, Header, BottomNav
│   ├── ui/        # Button, TextField, Tabs, Modal, Badge, Stepper, Skeleton, ...
│   ├── payment/   # PaymentFlow, MethodPicker, Instructions, Receipt, ...
│   └── features/  # TopUpModal, SpendingCharts, MobileActionBar
└── pages/         # Dashboard, BayarTagihan, BiayaKuliah, PulsaPaket, Riwayat,
                   # DetailTransaksi, Profil, Bantuan, NotFound
```

## Kunci localStorage

| Key | Isi |
|---|---|
| `titipbayar:state` | user, saldo, transaksi, status tagihan yang sudah dibayar, pengaturan |
| `titipbayar:theme` | `light` / `dark` |
