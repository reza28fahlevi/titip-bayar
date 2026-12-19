---
name: "TitipBayar Material Design System"
description: "Sistem desain Material Design 3 profesional bernuansa teal untuk aplikasi web pembayaran tagihan, SPP kuliah, dan pulsa TitipBayar."
---

## Overview

TitipBayar adalah platform pembayaran digital untuk kebutuhan harian dan pendidikan—mulai dari tagihan PLN, PDAM, internet, seminar, biaya kuliah/SPP, hingga isi pulsa dan paket data. Antarmuka mengusung pendekatan **Material Design profesional** yang mengutamakan kejelasan hierarki informasi, keterbacaan angka transaksi, dan efisiensi alur kerja. Setiap elemen dirancang agar terasa tepercaya, tenang, dan mudah dipindai tanpa dekorasi yang mengganggu tugas utama pengguna.

## Colors

Palet warna berakar pada **Teal** sebagai warna utama yang merepresentasikan keandalan finansial dan ketenangan. Permukaan menggunakan sistem kontainer bertingkat khas Material 3 (`surface`, `surface-container-low`, `surface-container-lowest`) untuk memisahkan area navigasi, kartu ringkasan, dan daftar transaksi secara halus. Warna status fungsional (hijau untuk lunas/berhasil, kuning-amber untuk menunggu/peringatan, dan merah untuk gagal/terlambat) dipisahkan dari warna merek dan selalu dipasangkan dengan ikon atau label teks.

Mode bawaan adalah **Mode Terang (Light Mode)**, dengan dukungan penuh **Mode Gelap (Dark Mode)** yang dapat diubah melalui tombol tema di header.

```yaml
colors:
  success: "#166534"
  on-success: "#FFFFFF"
  success-container: "#DCFCE7"
  on-success-container: "#14532D"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#78350F"
  light:
    primary: "#005050"
    on-primary: "#FFFFFF"
    primary-container: "#006A6A"
    on-primary-container: "#97E7E6"
    secondary: "#476363"
    on-secondary: "#FFFFFF"
    secondary-container: "#C9E9E8"
    on-secondary-container: "#183535"
    tertiary: "#70371A"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#8D4E2F"
    on-tertiary-container: "#FFCFBA"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F7FAF9"
    on-background: "#181C1C"
    surface: "#F7FAF9"
    surface-dim: "#D7DBDA"
    surface-bright: "#F7FAF9"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F1F4F3"
    surface-container: "#EBEEEE"
    surface-container-high: "#E6E9E8"
    surface-container-highest: "#E0E3E2"
    on-surface: "#181C1C"
    surface-variant: "#DAE5E4"
    on-surface-variant: "#3E4948"
    outline: "#6E7979"
    outline-variant: "#BEC9C8"
    inverse-surface: "#2D3131"
    inverse-on-surface: "#EEF1F0"
    inverse-primary: "#84D4D3"
  dark:
    primary: "#84D4D3"
    on-primary: "#003737"
    primary-container: "#006A6A"
    on-primary-container: "#97E7E6"
    secondary: "#AECCCC"
    on-secondary: "#183535"
    secondary-container: "#2F4C4B"
    on-secondary-container: "#C9E9E8"
    tertiary: "#FFB694"
    on-tertiary: "#542106"
    tertiary-container: "#8D4E2F"
    on-tertiary-container: "#FFCFBA"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#101414"
    on-background: "#E0E3E2"
    surface: "#101414"
    surface-dim: "#101414"
    surface-bright: "#363A3A"
    surface-container-lowest: "#0B0F0F"
    surface-container-low: "#181C1C"
    surface-container: "#1C2020"
    surface-container-high: "#272B2B"
    surface-container-highest: "#313635"
    on-surface: "#E0E3E2"
    surface-variant: "#3E4948"
    on-surface-variant: "#BEC9C8"
    outline: "#889392"
    outline-variant: "#3E4948"
    inverse-surface: "#E0E3E2"
    inverse-on-surface: "#2D3131"
    inverse-primary: "#006A6A"
```

## Typography

Tipografi memadukan **Wix Madefor Display** untuk judul dan angka saldo agar terasa modern dan tegas, **Instrument Sans** untuk teks antarmuka dan label navigasi yang bersih, serta **Red Hat Mono** untuk ID pelanggan, nomor Virtual Account, kode pembayaran, dan nomor transaksi. Angka nominal dan tanggal menggunakan `tabular-nums` agar kolom tabel dan daftar transaksi sejajar sempurna.

```yaml
typography:
  display-lg:
    fontFamily: "Wix Madefor Display"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Wix Madefor Display"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Wix Madefor Display"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Wix Madefor Display"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.15px
  title-lg:
    fontFamily: "Wix Madefor Display"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "Red Hat Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Pada tampilan desktop (`>= 1024px`), aplikasi menggunakan kerangka **Sidebar tetap 240px** di sebelah kiri yang berisi logo, navigasi utama (Beranda, Tagihan, Kuliah, Pulsa, Riwayat), navigasi sekunder (Profil, Bantuan), dan kartu saldo mini di bagian bawah. Area konten utama memiliki header atas yang sticky serta kontainer terpusat dengan lebar maksimal **1152px** (`max-w-6xl`). Ritme spasi mengikuti skala kelipatan **8px** (dengan langkah mikro 4px).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 32px
  page-margin: 24px
```

## Elevation & Depth

Hierarki kedalaman mengikuti prinsip **Material 3 Tonal Elevation**: permukaan dasar menggunakan `surface` (`#F7FAF9`), sidebar dan kontainer sekunder menggunakan `surface-container-low` (`#F1F4F3`), dan kartu konten utama menggunakan `surface-container-lowest` (`#FFFFFF`) dengan garis tepi tipis `outline-variant` (`1px`) serta bayangan lembut `shadow-sm` pada kartu interaktif atau elemen melayang (modal, dropdown, toast). Kartu saldo utama menggunakan gradien teal (`primary` ke `primary-container`) untuk menjadi titik fokus utama di Beranda.

## Shapes

Bentuk antarmuka menggunakan sudut membulat yang konsisten: **16px (`rounded-lg`)** untuk kartu konten dan panel utama, **12px (`rounded-md`)** untuk tombol aksi standar, input formulir, dan item navigasi sidebar, serta **9999px (`rounded-full`)** untuk chip status, badge, avatar, dan kontrol kapsul.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Animasi bersifat cepat, fungsional, dan tidak mengganggu alur pembayaran. Perubahan status hover dan fokus berlangsung instan (`100ms`), sedangkan kemunculan panel, modal, atau pergantian slide promo menggunakan kurva deselerasi Material (`cubic-bezier(0.2, 0, 0, 1)`). Semua transisi hanya menganimasikan `transform`, `opacity`, dan warna, serta menghormati `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

Bahasa antarmuka menggunakan **Bahasa Indonesia** yang lugas, ramah, dan profesional.
- **Kapitalisasi:** Sentence case untuk judul halaman, label form, dan tombol aksi; Title Case hanya untuk nama merek dan kategori layanan utama (PLN, PDAM, SPP).
- **Label tombol:** Menggunakan frasa kata kerja yang jelas sesuai hasil tindakan (contoh: *Cek Tagihan*, *Bayar Sekarang*, *Top Up*, *Lihat semua*).
- **Format angka & tanggal:** Nominal rupiah ditulis tanpa spasi setelah `Rp` dengan pemisah titik ribuan (contoh: `Rp5.000.000`, `-Rp252.500`). Tanggal menggunakan format singkat Indonesia (`19 Des 2026, 10.21`).
- **State kosong & error:** Menyampaikan alasan singkat dan satu tindakan lanjutan yang jelas tanpa menyalahkan pengguna.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **List** → `@components/list.html` — `list-single`, `list-two-line`, `list-leading-icon`, `list-trailing-action`, `list-interactive`, `list-interactive-2`
