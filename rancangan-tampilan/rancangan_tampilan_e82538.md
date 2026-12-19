# Rancangan Tampilan per Menu — TitipBayar

> Dokumen pendamping [rancangan.md](rancangan.md). Berisi rancangan **wireframe**, isi, state, dan interaksi untuk **setiap menu**, dalam versi **Mobile** dan **Desktop**.
> Wireframe dibuat dalam bentuk teks (ASCII) sebagai acuan layout sebelum di-coding dengan React + Tailwind.

---

## Daftar Isi

0. [Kerangka Global (Layout, Navigasi, Toast, Modal)](#0-kerangka-global)
1. [Beranda / Dashboard](#1-beranda--dashboard)
2. [Bayar Tagihan (PLN, PDAM, Internet, Seminar)](#2-bayar-tagihan)
3. [Alur Pembayaran (dipakai semua menu)](#3-alur-pembayaran-dipakai-semua-menu)
4. [Biaya Kuliah / SPP](#4-biaya-kuliah--spp)
5. [Isi Pulsa & Paket Data](#5-isi-pulsa--paket-data)
6. [Riwayat Transaksi](#6-riwayat-transaksi)
7. [Detail Transaksi / Struk](#7-detail-transaksi--struk)
8. [Profil (opsional)](#8-profil-opsional)
9. [Bantuan / FAQ (opsional)](#9-bantuan--faq-opsional)
10. [Halaman 404](#10-halaman-404)
11. [Ringkasan State Tampilan](#11-ringkasan-state-tampilan)

**Legenda wireframe**

| Simbol | Arti |
|---|---|
| `[ Tombol ]` | Tombol |
| `[____________]` | Input teks |
| `( ) / (•)` | Radio belum / sudah dipilih |
| `☐ / ☑` | Checkbox belum / sudah dipilih |
| `▾` | Dropdown |
| `▓▓▓▓` | Skeleton loading |
| `⟳` | Spinner |
| `‹ ›` | Navigasi carousel / kembali |

---

## 0. Kerangka Global

### 0.1 Layout Mobile (< 1024px)

```
┌────────────────────────────────┐
│ ‹  Judul Halaman      🌙  (👤) │  ← Header sticky (tombol ‹ muncul di sub-halaman)
├────────────────────────────────┤
│                                │
│                                │
│        KONTEN HALAMAN          │  ← <main>, padding 16px, 1 kolom
│        (scroll vertikal)       │
│                                │
│                                │
├────────────────────────────────┤
│  🏠     🧾     🎓     📱    🕘  │  ← Bottom Navigation (fixed)
│Beranda Tagihan Kuliah Pulsa Riwayat
└────────────────────────────────┘
```

### 0.2 Layout Desktop (≥ 1024px)

```
┌──────────────┬──────────────────────────────────────────────────────────────┐
│  ◉ TitipBayar│  Judul Halaman                           🔍   🌙   (👤) Budi ▾│ ← Header
│              ├──────────────────────────────────────────────────────────────┤
│ ▌🏠 Beranda  │                                                              │
│  🧾 Tagihan  │                                                              │
│  🎓 Kuliah   │                 KONTEN HALAMAN                               │
│  📱 Pulsa    │                 (max-width 1152px, center)                   │
│  🕘 Riwayat  │                                                              │
│ ──────────── │                                                              │
│  👤 Profil   │                                                              │
│  ❓ Bantuan  │                                                              │
│              │                                                              │
│ ┌──────────┐ │                                                              │
│ │Saldo     │ │                                                              │
│ │Rp5.000.000│ │                                                              │
│ └──────────┘ │                                                              │
└──────────────┴──────────────────────────────────────────────────────────────┘
   Sidebar 240px (fixed)
```

| Elemen | Mobile | Desktop |
|---|---|---|
| Navigasi utama | Bottom nav 5 ikon + label | Sidebar kiri, menu aktif diberi garis kiri + latar `primary-soft` |
| Profil & Bantuan | Diakses dari ikon avatar di header (menu dropdown) | Ada di sidebar bagian bawah |
| Tema | Ikon 🌙/☀️ di header | Ikon 🌙/☀️ di header |
| Saldo mini | Tidak ada (ada di Beranda) | Kartu kecil di bawah sidebar |

### 0.3 Toast Notifikasi

```
Mobile (atas, lebar penuh)            Desktop (kanan atas, lebar 360px)
┌──────────────────────────────┐      ┌────────────────────────────────┐
│ ✅ Pembayaran berhasil     ✕ │      │ ✅ Pembayaran berhasil       ✕ │
│ TRX-20261219-8F3K2A          │      │ Struk tersimpan di Riwayat     │
└──────────────────────────────┘      └────────────────────────────────┘
```
Warna: hijau (sukses), merah (error), biru (info), kuning (peringatan). Hilang otomatis 4 detik.

### 0.4 Modal

```
Mobile: Bottom sheet                  Desktop: Dialog tengah
┌──────────────────────────────┐      ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░
│ ░░░░░░ (backdrop) ░░░░░░░░░░ │      ░░░┌─────────────────────────────┐░░░
│ ░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │      ░░░│ Judul Modal               ✕ │░░░
├──────────────────────────────┤      ░░░├─────────────────────────────┤░░░
│           ───                │      ░░░│ Isi modal                   │░░░
│ Judul Modal               ✕  │      ░░░│                             │░░░
│ Isi modal                    │      ░░░├─────────────────────────────┤░░░
│ [  Batal  ] [ Ya, Lanjut  ]  │      ░░░│        [ Batal ] [ Ya ]     │░░░
└──────────────────────────────┘      ░░░└─────────────────────────────┘░░░
```

---

## 1. Beranda / Dashboard

**Route:** `/` · **Tujuan:** ringkasan saldo, akses cepat ke semua layanan, promo, transaksi terakhir.

### 1.1 Mobile

```
┌────────────────────────────────┐
│ Hai, Budi 👋          🌙  (👤) │
├────────────────────────────────┤
│┌──────────────────────────────┐│
││ Saldo TitipBayar          👁 ││  ← Kartu saldo (gradien teal)
││ Rp5.000.000                  ││
││ [ + Top Up ]  [ 🕘 Riwayat ] ││
│└──────────────────────────────┘│
│                                │
│ Layanan                        │
│ ┌────┐ ┌────┐ ┌────┐ ┌────┐    │  ← Grid 4 kolom
│ │ ⚡ │ │ 💧 │ │ 🌐 │ │ 🎤 │    │
│ │PLN │ │PDAM│ │Inet│ │Smnr│    │
│ └────┘ └────┘ └────┘ └────┘    │
│ ┌────┐ ┌────┐ ┌────┐ ┌────┐    │
│ │ 🎓 │ │ 📱 │ │ 📶 │ │ 🕘 │    │
│ │SPP │ │Puls│ │Pakt│ │Rwyt│    │
│ └────┘ └────┘ └────┘ └────┘    │
│                                │
│ Promo                          │
│┌──────────────────────────────┐│
││ 🎉 Cashback 10% bayar PLN    ││  ← Carousel, geser kiri/kanan
││    pakai QRIS!          [›]  ││
│└──────────────────────────────┘│
│           ● ○ ○ ○              │
│                                │
│ Bulan Ini                      │
│┌─────────────┐┌──────────────┐│
││Pengeluaran  ││Transaksi     ││
││Rp1.245.000  ││7 kali        ││
│└─────────────┘└──────────────┘│
│                                │
│ Transaksi Terakhir  Lihat semua›│
│┌──────────────────────────────┐│
││⚡ PLN 532101234567  -Rp252.500││
││  19 Des 2026, 10.21   ✅Lunas││
│├──────────────────────────────┤│
││📱 Pulsa 0812xxxx    -Rp26.500 ││
││  18 Des 2026, 08.05   ✅Lunas││
│└──────────────────────────────┘│
├────────────────────────────────┤
│  🏠     🧾     🎓     📱    🕘  │
└────────────────────────────────┘
```

### 1.2 Desktop

```
┌──────────────┬───────────────────────────────────────────────────────────────┐
│  Sidebar     │ Hai, Budi 👋                                   🌙   (👤) Budi ▾│
│              ├───────────────────────────────────────────────────────────────┤
│              │ ┌──────────────────────────────┐ ┌──────────────────────────┐ │
│              │ │ Saldo TitipBayar          👁 │ │ 🎉 Cashback 10% bayar    │ │
│              │ │ Rp5.000.000                  │ │    PLN pakai QRIS!       │ │
│              │ │ [ + Top Up ] [ 🕘 Riwayat ]  │ │ ‹            ● ○ ○    › │ │
│              │ └──────────────────────────────┘ └──────────────────────────┘ │
│              │                                                               │
│              │ Layanan                                                       │
│              │ ┌──────┐┌──────┐┌──────┐┌──────┐┌──────┐┌──────┐┌──────┐┌──────┐│
│              │ │ ⚡PLN ││💧PDAM││🌐Inet││🎤Smnr││🎓 SPP││📱Puls││📶Pakt││🕘Rwyt││
│              │ └──────┘└──────┘└──────┘└──────┘└──────┘└──────┘└──────┘└──────┘│
│              │                                                               │
│              │ ┌───────────────┐┌───────────────┐ ┌─────────────────────────┐│
│              │ │Pengeluaran    ││Transaksi      │ │ Transaksi Terakhir   ›  ││
│              │ │bulan ini      ││bulan ini      │ │ ⚡ PLN     -Rp252.500 ✅ ││
│              │ │Rp1.245.000    ││7 kali         │ │ 📱 Pulsa   -Rp26.500  ✅ ││
│              │ └───────────────┘└───────────────┘ │ 🎓 SPP  -Rp2.504.000  ✅ ││
│              │                                    │ 💧 PDAM   -Rp87.000  ⏳ ││
│              │                                    └─────────────────────────┘│
└──────────────┴───────────────────────────────────────────────────────────────┘
```

### 1.3 Komponen & Interaksi

| Komponen | Isi / Perilaku |
|---|---|
| `BalanceCard` | Saldo dari state; ikon 👁 menyembunyikan nominal (`Rp••••••`), pilihan disimpan di localStorage |
| `QuickAccessGrid` | 8 tombol; klik → navigasi ke route terkait (misal PDAM → `/tagihan/pdam`, Paket → `/pulsa?tab=paket`) |
| `PromoCarousel` | 3–4 slide, auto-geser 5 detik, berhenti saat hover/fokus, tombol ‹ › dan titik bisa diakses keyboard |
| `StatCard` ×2 | Dihitung dari transaksi bulan berjalan berstatus `success` |
| `RecentTransactions` | 5 transaksi terbaru; klik item → `/riwayat/:id` |

| State | Tampilan |
|---|---|
| Belum ada transaksi | Area "Transaksi Terakhir" menampilkan empty state: "Belum ada transaksi. Yuk bayar tagihan pertamamu!" + `[ Bayar Tagihan ]` |
| Loading awal | Skeleton pada kartu saldo & daftar transaksi (300 ms, saat hydrate localStorage) |

---

## 2. Bayar Tagihan

**Route:** `/tagihan/:kategori` (`pln` · `pdam` · `internet` · `seminar`)

### 2.1 Mobile — Form Cek Tagihan

```
┌────────────────────────────────┐
│ ‹  Bayar Tagihan      🌙  (👤) │
├────────────────────────────────┤
│ ┌──────┬──────┬────────┬──────┐│  ← Tabs (bisa digeser horizontal)
│ │⚡ PLN│💧PDAM│🌐Inter.│🎤Smnr││
│ └▀▀▀▀▀▀┴──────┴────────┴──────┘│
│                                │
│  ① Data ─── ② Rincian ─── ③ Bayar ─── ④ Selesai   ← Stepper
│                                │
│ ID Pelanggan PLN               │
│ [ 5321 0123 4567          ✕ ]  │
│ 12/12 digit            ✔ Valid │
│                                │
│ Coba nomor contoh:             │
│ (532101234567) (532109876543)  │  ← Chip contoh (klik = isi otomatis)
│                                │
│ [       🔍 Cek Tagihan       ] │
│                                │
│ ℹ ID pelanggan tertera di      │
│   struk/kWh meter Anda.        │
├────────────────────────────────┤
│  🏠     🧾     🎓     📱    🕘  │
└────────────────────────────────┘
```

### 2.2 Mobile — Loading & Hasil

```
LOADING                                  HASIL (BELUM LUNAS)
┌────────────────────────────────┐      ┌────────────────────────────────┐
│ [ ⟳  Mengecek tagihan...     ] │      │ ┌────────────────────────────┐ │
│                                │      │ │ ⚡ Tagihan Listrik PLN      │ │
│ ┌────────────────────────────┐ │      │ │ ─────────────────────────  │ │
│ │ ▓▓▓▓▓▓▓▓▓▓▓▓               │ │      │ │ Nama      Budi Santoso     │ │
│ │ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓       │ │      │ │ ID        532101234567     │ │
│ │ ▓▓▓▓▓▓▓▓▓▓                 │ │      │ │ Tarif     R1/1300 VA       │ │
│ │ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓            │ │      │ │ Alamat    Jl. Melati 12,   │ │
│ │ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓   │ │      │ │           Bandung          │ │
│ └────────────────────────────┘ │      │ │ Periode   Desember 2026    │ │
└────────────────────────────────┘      │ │ Jth Tempo 20 Des 2026 ⚠    │ │
                                        │ │ ─────────────────────────  │ │
                                        │ │ Tagihan Pokok   Rp245.000  │ │
                                        │ │ Denda             Rp5.000  │ │ ← merah
                                        │ │ ─────────────────────────  │ │
                                        │ │ Total          Rp250.000   │ │ ← tebal
                                        │ └────────────────────────────┘ │
                                        │ [ Ubah Nomor ] [ Lanjut Bayar ›]│
                                        └────────────────────────────────┘
```

### 2.3 Tampilan Khusus per Kategori

| Kategori | Label input | Contoh placeholder | Field tambahan di hasil |
|---|---|---|---|
| ⚡ PLN | ID Pelanggan PLN | `532101234567` | Tarif/daya, periode, stand meter |
| 💧 PDAM | Nomor Pelanggan PDAM | `1002003001` | Wilayah, pemakaian (m³), periode |
| 🌐 Internet | ID Pelanggan Internet | `122334455667` | Provider (IndiHome/Biznet/First Media), paket, periode |
| 🎤 Seminar/Event | No. Referensi / Kode Booking | `SMNR2026A01` | Nama event, tanggal, lokasi, kategori tiket (keyboard teks, bukan angka) |

### 2.4 Desktop — Form & Hasil Berdampingan

```
┌──────────────┬───────────────────────────────────────────────────────────────┐
│  Sidebar     │ Bayar Tagihan                                                 │
│              ├───────────────────────────────────────────────────────────────┤
│              │ [⚡ PLN] [💧 PDAM] [🌐 Internet] [🎤 Seminar/Event]           │
│              │ ▀▀▀▀▀▀▀▀                                                      │
│              │  ① Data ──────── ② Rincian ──────── ③ Bayar ──────── ④ Selesai │
│              │                                                               │
│              │ ┌──────────────────────────────┐ ┌──────────────────────────┐ │
│              │ │ ID Pelanggan PLN             │ │ ⚡ Tagihan Listrik PLN   │ │
│              │ │ [ 532101234567          ✕ ]  │ │ Nama     Budi Santoso    │ │
│              │ │ 12/12 digit        ✔ Valid   │ │ Alamat   Jl. Melati 12   │ │
│              │ │                              │ │ Periode  Desember 2026   │ │
│              │ │ Contoh: (532101234567)       │ │ Jatuh tempo 20 Des 2026  │ │
│              │ │         (532109876543)       │ │ ──────────────────────── │ │
│              │ │                              │ │ Tagihan Pokok  Rp245.000 │ │
│              │ │ [     🔍 Cek Tagihan     ]   │ │ Denda            Rp5.000 │ │
│              │ │                              │ │ ──────────────────────── │ │
│              │ │ ℹ Panduan menemukan ID       │ │ Total          Rp250.000 │ │
│              │ └──────────────────────────────┘ │ [     Lanjut Bayar ›    ]│ │
│              │                                  └──────────────────────────┘ │
│              │                                   ↑ sebelum dicek: ilustrasi  │
│              │                                     "Masukkan ID untuk melihat│
│              │                                      tagihan"                 │
└──────────────┴───────────────────────────────────────────────────────────────┘
```

### 2.5 State Tampilan

| State | Tampilan |
|---|---|
| Awal | Input kosong, tombol Cek **disabled**, panel hasil berisi ilustrasi petunjuk |
| Mengetik tidak valid | Border merah + pesan "ID pelanggan PLN harus 12 digit angka" |
| Valid | Border hijau + ✔, tombol Cek aktif |
| Loading | Tombol `⟳ Mengecek tagihan...` disabled, skeleton di panel hasil |
| Tidak ditemukan | Card merah: "❌ Nomor pelanggan tidak ditemukan. Periksa kembali nomor Anda." + toast error |
| Sudah lunas | Card dengan stempel **LUNAS** hijau, teks "Tagihan Desember 2026 sudah dibayar pada 19 Des 2026", tombol bayar diganti `[ Lihat Struk ]` |
| Lewat jatuh tempo | Badge merah "Terlambat 3 hari" + baris denda |
| Ganti tab | Form & hasil di-reset, URL berubah (`/tagihan/pdam`) |

---

## 3. Alur Pembayaran (dipakai semua menu)

Dipakai oleh **Bayar Tagihan**, **Biaya Kuliah**, dan **Pulsa & Paket** lewat komponen `PaymentFlow`.

### 3.1 Pilih Metode Pembayaran

**Mobile**
```
┌────────────────────────────────┐
│ ‹  Pembayaran         🌙  (👤) │
├────────────────────────────────┤
│  ① Data ── ② Rincian ── ❸ Bayar ── ④ Selesai
│                                │
│ ┌──── Ringkasan ─────────────┐ │
│ │ ⚡ PLN · 532101234567      │ │
│ │ Budi Santoso               │ │
│ │ Total tagihan   Rp250.000  │ │
│ └────────────────────────────┘ │
│                                │
│ Pilih Metode Pembayaran        │
│ ┌────────────────────────────┐ │
│ │ (•) 🏦 Virtual Account     │ │ ← RadioCard terpilih (border teal)
│ │     Admin Rp4.000          │ │
│ │   Pilih bank:              │ │
│ │   [BCA] [BNI] [Mandiri]    │ │
│ │   [BRI] [Permata]          │ │
│ └────────────────────────────┘ │
│ ┌────────────────────────────┐ │
│ │ ( ) ▦ QRIS                 │ │
│ │     Admin 0,7% · semua     │ │
│ │     e-wallet               │ │
│ └────────────────────────────┘ │
│ ┌────────────────────────────┐ │
│ │ ( ) 🏪 Bayar di Kasir      │ │
│ │     Admin Rp2.500 · Kantor │ │
│ │     Pos, Indomaret, dll    │ │
│ └────────────────────────────┘ │
│                                │
├────────────────────────────────┤
│ Total Bayar         Rp254.000  │ ← Bar bawah sticky (di atas bottom nav)
│ [       Bayar Sekarang       ] │
└────────────────────────────────┘
```

**Desktop** — 2 kolom: kiri daftar metode, kanan panel ringkasan *sticky*.
```
┌──────────────┬───────────────────────────────────────────────────────────────┐
│  Sidebar     │ ‹ Kembali    Pembayaran                                       │
│              ├───────────────────────────────────────────────────────────────┤
│              │  ① Data ──────── ② Rincian ──────── ❸ Bayar ──────── ④ Selesai │
│              │ ┌───────────────────────────────────┐ ┌─────────────────────┐ │
│              │ │ Pilih Metode Pembayaran           │ │ Rincian Pembayaran  │ │
│              │ │ ┌───────────────────────────────┐ │ │ ⚡ PLN              │ │
│              │ │ │(•) 🏦 Virtual Account         │ │ │ 532101234567        │ │
│              │ │ │ [BCA][BNI][Mandiri][BRI][Perm]│ │ │ Budi Santoso        │ │
│              │ │ └───────────────────────────────┘ │ │ ─────────────────── │ │
│              │ │ ┌───────────────────────────────┐ │ │ Tagihan   Rp245.000 │ │
│              │ │ │( ) ▦ QRIS                     │ │ │ Denda       Rp5.000 │ │
│              │ │ └───────────────────────────────┘ │ │ Admin       Rp4.000 │ │
│              │ │ ┌───────────────────────────────┐ │ │ ─────────────────── │ │
│              │ │ │( ) 🏪 Bayar di Teller/Kasir   │ │ │ Total     Rp254.000 │ │
│              │ │ └───────────────────────────────┘ │ │ [  Bayar Sekarang  ]│ │
│              │ └───────────────────────────────────┘ └─────────────────────┘ │
└──────────────┴───────────────────────────────────────────────────────────────┘
```

| State | Tampilan |
|---|---|
| Belum pilih metode & klik Bayar | Grup metode diberi border merah + teks "Pilih metode pembayaran terlebih dahulu" + toast peringatan, fokus pindah ke grup |
| VA tanpa bank | Teks merah "Pilih bank tujuan" di bawah pilihan bank |
| Ganti metode | Biaya admin & total di ringkasan langsung diperbarui |

### 3.2 Modal Konfirmasi

```
┌──────────────────────────────────────┐
│ Konfirmasi Pembayaran              ✕ │
├──────────────────────────────────────┤
│ Anda akan membayar:                  │
│                                      │
│ Layanan    Tagihan Listrik PLN       │
│ ID         532101234567              │
│ Nama       Budi Santoso              │
│ Metode     Virtual Account BCA       │
│ ──────────────────────────────────── │
│ Total      Rp254.000                 │
│                                      │
│ ☐ Saya sudah memeriksa data di atas  │  ← wajib dicentang (opsional)
├──────────────────────────────────────┤
│        [ Batal ]   [ Ya, Bayar ]     │
└──────────────────────────────────────┘
```

### 3.3 Instruksi Pembayaran per Metode

**A. Virtual Account**
```
┌────────────────────────────────────────┐
│ 🏦 Virtual Account BCA      ⏳ Menunggu│
│ Bayar sebelum 20 Des 2026, 10.21 WIB   │
│ ┌────────────────────────────────────┐ │
│ │ Nomor Virtual Account              │ │
│ │ 3901 2532 1012 3456 74   [📋 Salin]│ │
│ └────────────────────────────────────┘ │
│ Total Bayar  Rp254.000       [📋 Salin]│
│                                        │
│ Cara Pembayaran                        │
│ ▸ ATM BCA                              │  ← Accordion
│ ▾ m-BCA (Mobile Banking)               │
│   1. Login m-BCA                       │
│   2. Pilih m-Transfer › BCA Virtual Acc│
│   3. Masukkan nomor VA di atas         │
│   4. Periksa nama & nominal, lalu OK   │
│ ▸ KlikBCA (Internet Banking)           │
│                                        │
│ [   ✅ Saya Sudah Transfer           ] │
│ [   Ganti Metode Pembayaran          ] │
└────────────────────────────────────────┘
```

**B. QRIS**
```
┌────────────────────────────────────────┐
│ ▦ QRIS                     ⏳ Menunggu │
│                                        │
│          ┌──────────────────┐          │
│          │ ▄▄▄▄▄ ▄ ▄▄ ▄▄▄▄▄ │          │
│          │ █   █ ▀█▄█ █   █ │          │
│          │ █▄▄▄█ ▄▀▄▀ █▄▄▄█ │          │  ← QR dari qrcode.react
│          │ ▄▄ ▄▄▀▄█▀▄▄ ▄ ▄▄ │          │
│          │ █▄▄▄█ █▀▄▀▄█▄▀█▄ │          │
│          └──────────────────┘          │
│          NMID: ID1026XXXXXXX           │
│                                        │
│     Selesaikan dalam   ⏱ 04:32         │  ← merah bila < 01:00
│     ████████████████░░░░               │  ← progress bar waktu
│                                        │
│ Total Bayar               Rp251.750    │
│ Didukung: GoPay · OVO · DANA ·         │
│           ShopeePay · LinkAja · m-bank │
│                                        │
│ [  📷 Simulasikan Scan & Bayar      ]  │
└────────────────────────────────────────┘

KEDALUWARSA
┌────────────────────────────────────────┐
│          ┌──────────────────┐          │
│          │ ░░░ (blur) ░░░░░ │          │
│          │   ⌛ Kedaluwarsa  │          │
│          └──────────────────┘          │
│  Waktu pembayaran habis.               │
│  [      🔄 Buat QR Baru          ]     │
└────────────────────────────────────────┘
```

**C. Bayar di Teller / Kasir**
```
┌────────────────────────────────────────┐
│ 🏪 Bayar di Kasir           ⏳ Menunggu│
│ ┌────────────────────────────────────┐ │
│ │ Kode Pembayaran                    │ │
│ │     TB-7K3P-9QX2        [📋 Salin] │ │
│ │ Berlaku s/d 21 Des 2026, 10.21 WIB │ │
│ └────────────────────────────────────┘ │
│ Total Bayar               Rp252.500    │
│                                        │
│ Langkah:                               │
│ 1. Datang ke lokasi pembayaran         │
│ 2. Sebutkan "Pembayaran TitipBayar"    │
│ 3. Tunjukkan kode pembayaran           │
│ 4. Bayar tunai & simpan struk          │
│                                        │
│ Lokasi Pembayaran                      │
│ ┌────────────────────────────────────┐ │
│ │ 📍 Kantor Pos Bandung              │ │
│ │ Jl. Asia Afrika No. 49, Bandung    │ │
│ │ 🕘 08.00–15.00 · Senin–Sabtu       │ │
│ ├────────────────────────────────────┤ │
│ │ 📍 Indomaret Dago                  │ │
│ │ Jl. Ir. H. Juanda No. 120          │ │
│ │ 🕘 24 jam                          │ │
│ ├────────────────────────────────────┤ │
│ │ 📍 Alfamart Buah Batu  ...         │ │
│ └────────────────────────────────────┘ │
│ [ ✅ Konfirmasi Pembayaran di Kasir  ] │
└────────────────────────────────────────┘
```
Di desktop, daftar lokasi tampil sebagai grid 2 kolom di samping kode pembayaran.

### 3.4 Proses (Loading)

```
┌────────────────────────────────┐
│ ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │
│ ░░░░┌──────────────────────┐░░ │
│ ░░░░│         ⟳            │░░ │  ← Overlay layar penuh, tidak bisa diklik
│ ░░░░│ Memproses pembayaran…│░░ │
│ ░░░░│ Jangan tutup halaman │░░ │
│ ░░░░└──────────────────────┘░░ │
│ ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │
└────────────────────────────────┘
```

### 3.5 Sukses + Struk

```
┌────────────────────────────────────────┐
│               ╭─────╮                  │
│               │  ✔  │  ← animasi       │
│               ╰─────╯                  │
│         Pembayaran Berhasil!           │
│            Rp254.000                   │
│                                        │
│ ┌────────── STRUK ───────────────────┐ │  ← area yang dicetak
│ │ ◉ TitipBayar      BUKTI PEMBAYARAN │ │
│ │ ────────────────────────────────── │ │
│ │ No. Transaksi  TRX-20261219-8F3K2A │ │
│ │ Tanggal        19 Des 2026 10.21   │ │
│ │ Layanan        Tagihan Listrik PLN │ │
│ │ ID Pelanggan   532101234567        │ │
│ │ Nama           Budi Santoso        │ │
│ │ Periode        Desember 2026       │ │
│ │ Metode         VA BCA              │ │
│ │ No. VA         3901253210123456 74 │ │
│ │ ────────────────────────────────── │ │
│ │ Tagihan                 Rp245.000  │ │
│ │ Denda                     Rp5.000  │ │
│ │ Biaya Admin               Rp4.000  │ │
│ │ TOTAL                   Rp254.000  │ │
│ │ ────────────────────────────────── │ │
│ │ Status: ✅ LUNAS                   │ │
│ │ *Transaksi simulasi, bukan bukti   │ │
│ │  pembayaran sah                    │ │
│ └────────────────────────────────────┘ │
│                                        │
│ [ 🖨 Cetak ]  [ ⬇ Unduh PDF ]          │
│ [ 🏠 Ke Beranda ] [ 🕘 Lihat Riwayat ] │
└────────────────────────────────────────┘
```
Desktop: struk di tengah (lebar 480px), tombol aksi berjajar di bawahnya.

---

## 4. Biaya Kuliah / SPP

**Route:** `/kuliah` · Dua tab: **Cek dengan NIM** dan **Cek Kode Tagihan**.

### 4.1 Mobile — Tab Cek NIM (form)

```
┌────────────────────────────────┐
│ ‹  Biaya Kuliah       🌙  (👤) │
├────────────────────────────────┤
│ ┌──────────────┬─────────────┐ │
│ │ Cek dengan NIM│ Kode Tagihan│ │
│ └▀▀▀▀▀▀▀▀▀▀▀▀▀▀┴─────────────┘ │
│                                │
│ NIM (Nomor Induk Mahasiswa)    │
│ [ 202310000001            ✕ ]  │
│ 12/12 digit            ✔ Valid │
│ Contoh: (202310000001)         │
│                                │
│ [ 🎓 Lihat Tagihan Semester  ] │
└────────────────────────────────┘
```

### 4.2 Mobile — Daftar Cicilan (card list)

```
┌────────────────────────────────┐
│ ┌────────────────────────────┐ │
│ │ (AF) Ahmad Fauzi           │ │  ← StudentInfoCard
│ │ NIM 202310000001           │ │
│ │ Teknik Informatika · 2023  │ │
│ │ Semester 20252 (Genap)     │ │
│ │ ████████░░░░  3/8 lunas    │ │  ← progress
│ └────────────────────────────┘ │
│                                │
│ ☐ Pilih semua yang belum lunas │
│                                │
│ ┌────────────────────────────┐ │
│ │ ☐ 1. SPP Ganjil 2025/2026  │ │  ← disabled (abu-abu)
│ │      Cicilan ke-1          │ │
│ │      Rp2.500.000   ✅ Lunas │ │
│ ├────────────────────────────┤ │
│ │ ☐ 2. SPP Ganjil 2025/2026  │ │
│ │      Cicilan ke-2          │ │
│ │      Rp2.500.000   ✅ Lunas │ │
│ ├────────────────────────────┤ │
│ │ ☑ 3. SPP Ganjil 2025/2026  │ │  ← terpilih (latar teal muda)
│ │      Cicilan ke-3          │ │
│ │      Jth tempo 10 Nov 2025 │ │
│ │      Rp2.500.000 🔴 Belum   │ │
│ ├────────────────────────────┤ │
│ │ ☑ 4. Biaya Praktikum       │ │
│ │      Rp750.000   🔴 Belum   │ │
│ ├────────────────────────────┤ │
│ │ ☐ 5. Tagihan UTS           │ │
│ │      986248962486438       │ │
│ │      Rp350.000   🔴 Belum   │ │
│ │ ...                        │ │
│ └────────────────────────────┘ │
├────────────────────────────────┤
│ 2 tagihan dipilih              │  ← bar sticky bawah
│ Total          Rp3.250.000     │
│ [     Bayar 2 Tagihan ›      ] │
└────────────────────────────────┘
```

### 4.3 Desktop — Tabel Cicilan + Panel Total

```
┌──────────────┬───────────────────────────────────────────────────────────────┐
│  Sidebar     │ Biaya Kuliah / SPP                                            │
│              ├───────────────────────────────────────────────────────────────┤
│              │ [ Cek dengan NIM ] [ Cek Kode Tagihan ]                       │
│              │ NIM [ 202310000001     ] [ 🎓 Lihat Tagihan Semester ]        │
│              │                                                               │
│              │ ┌──────────────────────────────────────────┐ ┌──────────────┐ │
│              │ │ (AF) Ahmad Fauzi · 202310000001          │ │ Ringkasan    │ │
│              │ │ Teknik Informatika · Semester 20252      │ │              │ │
│              │ │ ████████████░░░░░░░░  3 dari 8 lunas     │ │ Dipilih      │ │
│              │ ├──┬──┬──────────────────────┬─────────┬──────────┬────────┤ │ 2 tagihan    │ │
│              │ │☐ │No│ Deskripsi            │Jth Tempo│   Jumlah │ Status │ │              │ │
│              │ ├──┼──┼──────────────────────┼─────────┼──────────┼────────┤ │ Subtotal     │ │
│              │ │▫ │1 │SPP Ganjil 25/26 - C1 │10 Sep 25│2.500.000 │✅ Lunas│ │ Rp3.250.000  │ │
│              │ │▫ │2 │SPP Ganjil 25/26 - C2 │10 Okt 25│2.500.000 │✅ Lunas│ │              │ │
│              │ │☑ │3 │SPP Ganjil 25/26 - C3 │10 Nov 25│2.500.000 │🔴 Belum│ │ [ Bayar ›  ] │ │
│              │ │☑ │4 │Biaya Praktikum       │15 Nov 25│  750.000 │🔴 Belum│ │              │ │
│              │ │☐ │5 │Tagihan UTS           │20 Nov 25│  350.000 │🔴 Belum│ │ (sticky)     │ │
│              │ │☐ │6 │Tagihan UAS           │15 Jan 26│  350.000 │🔴 Belum│ └──────────────┘ │
│              │ │▫ │7 │Biaya Wisuda          │ 1 Feb 26│1.000.000 │✅ Lunas│                  │
│              │ │☐ │8 │Biaya Kegiatan Mhs    │ 1 Feb 26│  250.000 │🔴 Belum│                  │
│              │ └──┴──┴──────────────────────┴─────────┴──────────┴────────┘                  │
└──────────────┴───────────────────────────────────────────────────────────────┘
  ▫ = checkbox disabled (sudah lunas)
```

### 4.4 Tab Cek Kode Tagihan

```
┌────────────────────────────────────────────┐
│ Kode Tagihan                               │
│ [ 986248962486438                     ✕ ]  │
│ 15/15 digit                     ✔ Valid    │
│ [            🔍 Cek Kode Tagihan         ] │
│                                            │
│ ┌────────────────────────────────────────┐ │
│ │ 986248962486438 | Tagihan UTS |        │ │  ← format ringkas sesuai soal
│ │ Semester 20252 | 🔴 Belum Lunas        │ │
│ │ ────────────────────────────────────── │ │
│ │ Mahasiswa   Ahmad Fauzi                │ │
│ │ NIM         202310000001               │ │
│ │ Prodi       Teknik Informatika         │ │
│ │ Jatuh tempo 20 Nov 2025                │ │
│ │ Jumlah      Rp350.000                  │ │
│ │ [            Bayar Tagihan ›         ] │ │
│ └────────────────────────────────────────┘ │
└────────────────────────────────────────────┘
```
Desktop: form di kiri, kartu hasil di kanan (pola sama seperti Bayar Tagihan).

### 4.5 State Tampilan

| State | Tampilan |
|---|---|
| NIM tidak valid | "NIM harus 12 digit angka", tombol disabled |
| Loading | Skeleton kartu mahasiswa + 6 baris skeleton tabel |
| NIM tidak terdaftar | Empty state "🔍 NIM tidak ditemukan" + saran contoh NIM + toast error |
| Belum ada yang dipilih | Total `Rp0`, tombol "Bayar" disabled, teks "Pilih minimal 1 tagihan" |
| Semua lunas | Banner hijau "🎉 Semua tagihan semester ini sudah lunas", checkbox semua disabled |
| Kode tagihan sudah lunas | Kartu dengan status **✅ Lunas** + tanggal bayar, tombol bayar diganti `[ Lihat Struk ]` |
| Kode tidak ditemukan | "Kode tagihan tidak terdaftar" |
| Setelah bayar | Kembali ke daftar → cicilan yang dibayar berubah jadi ✅ Lunas, progress bar bertambah |

Rincian di halaman pembayaran menampilkan **daftar item** yang dipilih (bukan satu baris), dan struk mencantumkan setiap cicilan.

---

## 5. Isi Pulsa & Paket Data

**Route:** `/pulsa` (query `?tab=paket` untuk langsung ke tab paket)

### 5.1 Mobile

```
┌────────────────────────────────┐
│ ‹  Pulsa & Paket      🌙  (👤) │
├────────────────────────────────┤
│ Nomor HP                       │
│ [ (Tsel) 0812 3456 7890    ✕ ] │  ← logo provider muncul otomatis
│ ✔ Telkomsel terdeteksi         │
│                                │
│ Provider                       │
│ ┌────────┐┌────────┐┌────────┐ │  ← Grid 3 kolom
│ │▌Tsel ✔ ││   XL   ││Indosat │ │
│ └────────┘└────────┘└────────┘ │
│ ┌────────┐┌────────┐┌────────┐ │
│ │ Tri(3) ││Smartfrn││  Axis  │ │
│ └────────┘└────────┘└────────┘ │
│                                │
│ ┌──────────────┬─────────────┐ │
│ │    Pulsa     │ Paket Data  │ │
│ └▀▀▀▀▀▀▀▀▀▀▀▀▀▀┴─────────────┘ │
│ ┌─────────────┐┌─────────────┐ │  ← Grid 2 kolom nominal
│ │ 10.000      ││ 25.000    ✔ │ │
│ │ Rp11.500    ││ Rp26.500    │ │
│ └─────────────┘└─────────────┘ │
│ ┌─────────────┐┌─────────────┐ │
│ │ 50.000      ││ 100.000     │ │
│ │ Rp51.500    ││ Rp101.500   │ │
│ └─────────────┘└─────────────┘ │
│ ┌─────────────┐┌─────────────┐ │
│ │ 200.000     ││ ✎ Nominal   │ │
│ │ Rp201.500   ││   lain      │ │
│ └─────────────┘└─────────────┘ │
├────────────────────────────────┤
│ Pulsa 25.000 · Telkomsel       │  ← bar sticky
│ Total            Rp26.500      │
│ [         Lanjut ›           ] │
└────────────────────────────────┘
```

**Nominal custom** (setelah klik "✎ Nominal lain"):
```
│ Nominal lain                   │
│ [ Rp 75.000                  ] │
│ Min Rp5.000 · maks Rp1.000.000 │
│ · kelipatan Rp1.000            │
```

**Tab Paket Data**
```
│ ┌────────────────────────────┐ │
│ │ (•) Internet 5 GB          │ │
│ │     30 hari    Rp35.000    │ │
│ ├────────────────────────────┤ │
│ │ ( ) Internet 12 GB  🔥Laris │ │
│ │     30 hari    Rp65.000    │ │
│ ├────────────────────────────┤ │
│ │ ( ) Combo 25 GB + Nelpon   │ │
│ │     30 hari    Rp100.000   │ │
│ └────────────────────────────┘ │
```
Daftar paket berubah mengikuti provider yang dipilih.

### 5.2 Preview Sebelum Bayar

```
┌────────────────────────────────┐
│ Periksa Pesanan                │
│ ┌────────────────────────────┐ │
│ │ Nomor Tujuan 0812-3456-7890│ │
│ │ Provider     Telkomsel     │ │
│ │ Produk       Pulsa 25.000  │ │
│ │ Harga        Rp25.000      │ │
│ │ Biaya Layanan Rp1.500      │ │
│ │ ────────────────────────── │ │
│ │ Total        Rp26.500      │ │
│ └────────────────────────────┘ │
│ ⚠ Pastikan nomor sudah benar.  │
│   Pulsa tidak dapat dibatalkan.│
│ [ ‹ Ubah ] [ Pilih Pembayaran ›]│
└────────────────────────────────┘
```
Setelah ini → alur [bagian 3](#3-alur-pembayaran-dipakai-semua-menu).

### 5.3 Desktop

```
┌──────────────┬───────────────────────────────────────────────────────────────┐
│  Sidebar     │ Isi Pulsa & Paket Data                                        │
│              ├───────────────────────────────────────────────────────────────┤
│              │ ┌─────────────────────────────────────────┐ ┌───────────────┐ │
│              │ │ Nomor HP                                │ │ Ringkasan     │ │
│              │ │ [ (Tsel) 0812 3456 7890            ✕ ]  │ │               │ │
│              │ │ ✔ Telkomsel terdeteksi                  │ │ Nomor         │ │
│              │ │                                         │ │ 0812-3456-7890│ │
│              │ │ Provider                                │ │ Provider      │ │
│              │ │ [Tsel✔][XL][Indosat][Tri][Smartfren][Axis]│ │ Telkomsel     │ │
│              │ │                                         │ │ Produk        │ │
│              │ │ [ Pulsa ] [ Paket Data ]                │ │ Pulsa 25.000  │ │
│              │ │ ┌───────┐┌───────┐┌───────┐             │ │ ───────────── │ │
│              │ │ │10.000 ││25.000✔││50.000 │             │ │ Total         │ │
│              │ │ └───────┘└───────┘└───────┘             │ │ Rp26.500      │ │
│              │ │ ┌───────┐┌───────┐┌───────┐             │ │               │ │
│              │ │ │100.000││200.000││✎ Lain │             │ │ [ Lanjut › ]  │ │
│              │ │ └───────┘└───────┘└───────┘             │ └───────────────┘ │
│              │ └─────────────────────────────────────────┘   (sticky)        │
└──────────────┴───────────────────────────────────────────────────────────────┘
```

### 5.4 State Tampilan

| State | Tampilan |
|---|---|
| Nomor kosong | Grid provider & nominal tampil tapi tombol Lanjut disabled |
| Nomor tidak valid | "Nomor HP harus diawali 08 dan 10–13 digit" |
| Prefix tidak dikenal | ⚠ "Prefix nomor tidak dikenali, pilih provider secara manual" |
| Provider manual ≠ prefix | ⚠ "Nomor ini terdeteksi sebagai XL. Ganti ke XL?" `[ Ganti ]` |
| Nominal custom tidak valid | Pesan error di bawah input nominal |
| Belum pilih nominal/paket | Tombol Lanjut disabled, teks "Pilih nominal atau paket" |

---

## 6. Riwayat Transaksi

**Route:** `/riwayat`

### 6.1 Mobile

```
┌────────────────────────────────┐
│    Riwayat Transaksi  🌙  (👤) │
├────────────────────────────────┤
│ [ 🔍 Cari ID / nama / nomor  ] │
│ [Semua ▾] [Status ▾] [⚙ Filter]│  ← Filter lanjutan di bottom sheet
│                                │
│ ┌────────────┐┌──────────────┐ │
│ │Total keluar││Transaksi     │ │
│ │Rp3.528.000 ││12            │ │
│ └────────────┘└──────────────┘ │
│ ▸ Lihat Statistik              │  ← collapsible, isi grafik
│                                │
│ Desember 2026                  │  ← dikelompokkan per tanggal/bulan
│ ┌────────────────────────────┐ │
│ │ ⚡ Tagihan Listrik PLN     │ │
│ │ 532101234567 · VA BCA      │ │
│ │ 19 Des, 10.21   -Rp254.000 │ │
│ │                  ✅ Berhasil│ │
│ ├────────────────────────────┤ │
│ │ 🎓 SPP (2 tagihan)         │ │
│ │ 202310000001 · QRIS        │ │
│ │ 18 Des, 14.02 -Rp3.272.750 │ │
│ │                  ✅ Berhasil│ │
│ ├────────────────────────────┤ │
│ │ ▦ Pulsa Telkomsel 25.000   │ │
│ │ 0812xxxx7890 · QRIS        │ │
│ │ 17 Des, 09.12    -Rp26.500 │ │
│ │                ⌛ Kedaluwarsa│ │
│ └────────────────────────────┘ │
│                                │
│ [ 🗑 Hapus Semua Riwayat     ] │
├────────────────────────────────┤
│  🏠     🧾     🎓     📱    🕘  │
└────────────────────────────────┘
```

### 6.2 Desktop

```
┌──────────────┬───────────────────────────────────────────────────────────────┐
│  Sidebar     │ Riwayat Transaksi                [ ⬇ Ekspor CSV ] [ 🗑 Hapus ]│
│              ├───────────────────────────────────────────────────────────────┤
│              │ ┌─────────────┐┌─────────────┐┌───────────────┐┌─────────────┐│
│              │ │Total keluar ││Jumlah trx   ││Kategori teratas││Berhasil     ││
│              │ │Rp3.528.000  ││12           ││🎓 SPP          ││10 / 12      ││
│              │ └─────────────┘└─────────────┘└───────────────┘└─────────────┘│
│              │ ┌────────────────────────────┐ ┌─────────────────────────────┐│
│              │ │ Pengeluaran per Kategori   │ │ Pengeluaran per Bulan       ││
│              │ │      ╭───╮                 │ │  █                          ││
│              │ │     ( ◯  )  ■ SPP 71%      │ │  █  █        █              ││
│              │ │      ╰───╯  ■ PLN 14%      │ │  █  █  █  █  █              ││
│              │ │             ■ Lainnya 15%  │ │ Jul Agu Sep Okt Nov Des     ││
│              │ └────────────────────────────┘ └─────────────────────────────┘│
│              │                                                               │
│              │ [🔍 Cari...      ] [Kategori ▾] [Status ▾] [Metode ▾]          │
│              │ [Dari 📅 01/12/2026] [Sampai 📅 19/12/2026] [Urutkan: Terbaru ▾]│
│              │ ┌─────────────────┬──────────┬──────────┬──────┬──────────┬────────┬─────┐
│              │ │ ID Transaksi    │ Tanggal  │ Layanan  │Metode│    Total │ Status │Aksi │
│              │ ├─────────────────┼──────────┼──────────┼──────┼──────────┼────────┼─────┤
│              │ │TRX-20261219-8F3K│19/12 10.21│⚡ PLN    │VA BCA│ 254.000  │✅ Sukses│[👁] │
│              │ │TRX-20261218-2LQ9│18/12 14.02│🎓 SPP ×2 │QRIS  │3.272.750 │✅ Sukses│[👁] │
│              │ │TRX-20261217-X7M1│17/12 09.12│▦ Pulsa   │QRIS  │  26.500  │⌛ Expired│[👁] │
│              │ └─────────────────┴──────────┴──────────┴──────┴──────────┴────────┴─────┘
│              │ Menampilkan 1–10 dari 12        [‹] [1] [2] [›]               │
└──────────────┴───────────────────────────────────────────────────────────────┘
```

### 6.3 Filter (Bottom Sheet di Mobile)

```
┌────────────────────────────────┐
│             ───                │
│ Filter Transaksi            ✕  │
│ Kategori                       │
│ [Semua][PLN][PDAM][Internet]   │
│ [Seminar][SPP][Pulsa][Paket]   │  ← chip pilihan
│ Status                         │
│ [Semua][Berhasil][Menunggu]    │
│ [Kedaluwarsa]                  │
│ Metode                         │
│ [Semua][VA][QRIS][Kasir]       │
│ Tanggal                        │
│ [📅 Dari    ] [📅 Sampai     ] │
│ [ Reset ]  [ Terapkan Filter ] │
└────────────────────────────────┘
```

### 6.4 State Tampilan

| State | Tampilan |
|---|---|
| Riwayat kosong | Ilustrasi 🧾 + "Belum ada transaksi" + `[ Mulai Transaksi ]`; tombol Hapus & Ekspor disabled; grafik disembunyikan |
| Filter tanpa hasil | "Tidak ada transaksi yang cocok" + `[ Reset Filter ]` |
| Klik Hapus | Modal: "Hapus semua riwayat? Tindakan ini tidak bisa dibatalkan." `[ Batal ] [ 🗑 Hapus ]` → toast "Riwayat berhasil dihapus" |
| Transaksi pending | Badge ⏳ Menunggu + tombol "Lanjutkan Bayar" (kembali ke instruksi) |

---

## 7. Detail Transaksi / Struk

**Route:** `/riwayat/:id`

```
MOBILE                                   DESKTOP
┌────────────────────────────────┐      ┌──────────────┬────────────────────────────────┐
│ ‹  Detail Transaksi   🌙  (👤) │      │  Sidebar     │ ‹ Riwayat / TRX-20261219-8F3K2A │
├────────────────────────────────┤      │              ├────────────────────────────────┤
│        ✅ Berhasil             │      │              │      ┌──────────────────────┐   │
│        Rp254.000               │      │              │      │   STRUK (480px)      │   │
│ ┌──── STRUK ─────────────────┐ │      │              │      │   (sama dengan 3.5)  │   │
│ │ (isi sama dengan 3.5)      │ │      │              │      └──────────────────────┘   │
│ └────────────────────────────┘ │      │              │  [🖨 Cetak] [⬇ PDF] [📤 Bagikan]│
│ [ 🖨 Cetak ] [ ⬇ Unduh PDF ]   │      └──────────────┴────────────────────────────────┘
│ [ 🔁 Bayar Lagi ]              │
└────────────────────────────────┘
```

| Elemen | Perilaku |
|---|---|
| Cetak | `window.print()`, hanya area struk yang tercetak |
| Unduh PDF | jsPDF → `struk-TRX-20261219-8F3K2A.pdf` |
| Bayar Lagi | Isi ulang form menu terkait dengan nomor yang sama (khusus PLN/PDAM/Internet/Pulsa) |
| ID tidak ditemukan | "Transaksi tidak ditemukan" + `[ Kembali ke Riwayat ]` |

---

## 8. Profil (opsional)

**Route:** `/profil`

```
BELUM LOGIN                              SUDAH LOGIN
┌────────────────────────────────┐      ┌────────────────────────────────┐
│ ‹  Profil             🌙  (👤) │      │ ‹  Profil             🌙  (👤) │
├────────────────────────────────┤      ├────────────────────────────────┤
│         ◉ TitipBayar           │      │          ╭────╮                │
│  Masuk untuk menyimpan profil  │      │          │ BS │  Budi Santoso  │
│                                │      │          ╰────╯  budi@mail.com │
│ Nama Lengkap                   │      │ ┌────────────────────────────┐ │
│ [____________________________] │      │ │ Saldo Rp5.000.000 [+Top Up]│ │
│ Email                          │      │ └────────────────────────────┘ │
│ [____________________________] │      │ ✎ Ubah Profil               ›  │
│ Nomor HP                       │      │ 🌙 Mode Gelap          [ ●━ ]  │
│ [____________________________] │      │ 👁 Sembunyikan saldo   [ ━○ ]  │
│                                │      │ ❓ Bantuan & FAQ            ›  │
│ [          Masuk             ] │      │ ♻ Reset Data Aplikasi       ›  │ ← merah, pakai konfirmasi
│ *Login simulasi, tanpa password│      │ ↪ Keluar                    ›  │
└────────────────────────────────┘      └────────────────────────────────┘
```

**Modal Top Up**
```
┌──────────────────────────────┐
│ Top Up Saldo               ✕ │
│ [100rb][250rb][500rb][1jt]   │
│ Nominal lain [ Rp ________ ] │
│ [ Batal ] [ Top Up Sekarang ]│
└──────────────────────────────┘
```
Desktop: kartu profil di kiri (1/3), pengaturan di kanan (2/3).

| Interaksi | Hasil |
|---|---|
| Masuk | Validasi nama (min 3 huruf), email (format), HP (08…); simpan ke localStorage, toast "Selamat datang, Budi" |
| Reset Data | Konfirmasi → hapus semua key `titipbayar:*` → kembali ke Beranda |
| Keluar | Konfirmasi → `LOGOUT` (riwayat tetap tersimpan) |

---

## 9. Bantuan / FAQ (opsional)

**Route:** `/bantuan`

```
┌────────────────────────────────┐
│ ‹  Bantuan            🌙  (👤) │
├────────────────────────────────┤
│ [ 🔍 Cari pertanyaan...      ] │
│                                │
│ [Semua][Pembayaran][SPP][Pulsa]│
│                                │
│ ▾ Bagaimana cara bayar PLN?    │
│   1. Buka menu Tagihan › PLN   │
│   2. Masukkan ID pelanggan ... │
│ ▸ Berapa lama QRIS berlaku?    │
│ ▸ Kenapa tagihan saya "Lunas"? │
│ ▸ Bisa bayar beberapa cicilan  │
│   SPP sekaligus?               │
│ ▸ Cara mencetak struk?         │
│                                │
│ 📋 Data Uji Coba               │  ← tabel nomor contoh untuk demo
│ ┌────────────┬───────────────┐ │
│ │ PLN        │ 532101234567  │ │
│ │ PDAM       │ 1002003001    │ │
│ │ Internet   │ 122334455667  │ │
│ │ Seminar    │ SMNR2026A01   │ │
│ │ NIM        │ 202310000001  │ │
│ │ Kode SPP   │ 986248962486438│ │
│ │ No. HP     │ 081234567890  │ │
│ └────────────┴───────────────┘ │
│                                │
│ Masih butuh bantuan?           │
│ [ 💬 Chat CS ] [ ✉ Email ]     │  ← simulasi (toast info)
└────────────────────────────────┘
```
Desktop: daftar FAQ di kiri (2/3), kartu "Data Uji Coba" & kontak di kanan (1/3).

---

## 10. Halaman 404

```
┌────────────────────────────────┐
│                                │
│            🧭 404              │
│     Halaman tidak ditemukan    │
│  Sepertinya kamu tersesat.     │
│                                │
│   [ 🏠 Kembali ke Beranda ]    │
└────────────────────────────────┘
```

---

## 11. Ringkasan State Tampilan

Setiap menu wajib menangani state berikut:

| Menu | Kosong | Loading | Error | Sukses | Edge case khusus |
|---|---|---|---|---|---|
| Beranda | Belum ada transaksi | Skeleton saldo & list | localStorage rusak → toast | — | Saldo disembunyikan |
| Bayar Tagihan | Ilustrasi petunjuk | Spinner tombol + skeleton | ID tidak ditemukan | Kartu tagihan | Sudah lunas, lewat jatuh tempo |
| Pembayaran | — | Overlay "Memproses pembayaran..." | Belum pilih metode/bank | Layar sukses + struk | QRIS kedaluwarsa, klik ganda |
| Biaya Kuliah | Form saja | Skeleton tabel | NIM / kode tidak terdaftar | Tabel cicilan | Semua lunas, tidak ada yang dipilih |
| Pulsa & Paket | Tombol disabled | — | Nomor tidak valid | Preview pesanan | Prefix tak dikenal, provider tidak cocok |
| Riwayat | Empty state + CTA | Skeleton tabel | — | Tabel + grafik | Filter tanpa hasil, hapus semua |
| Detail | — | Skeleton struk | ID tidak ditemukan | Struk | Transaksi pending |
| Profil | Form login | Spinner tombol | Validasi form | Toast selamat datang | Reset data |

### Ukuran Uji Responsif per Menu

| Ukuran | Yang dicek |
|---|---|
| 360×640 | Bottom nav tidak menutupi tombol bayar, grid layanan 4 kolom muat, teks tidak terpotong |
| 390×844 | Bottom sheet modal, sticky bar total |
| 768×1024 | Form + hasil mulai 2 kolom, tabel tetap card list |
| 1366×768 | Sidebar + konten + panel ringkasan sticky tanpa scroll horizontal |
| 1920×1080 | Konten tetap terpusat (`max-w-6xl`), tidak melebar berlebihan |
