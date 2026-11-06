# Website Kas Kelas Mahasiswa (Kelas C3.25)

Aplikasi web pengelolaan dan transparansi uang kas kelas mahasiswa **C3.25 Manajemen (Digitech University)** berdasarkan panduan desain FigCraft (`DESAIN.md`) dan spesifikasi kebutuhan PRD Versi 1.0.

## Fitur Utama

1. **Cek Status Pembayaran Publik (`/`)**
   - Mahasiswa cukup memasukkan **Nama Lengkap** dan **NIM/NPM** tanpa perlu login.
   - Menampilkan status **Lunas** atau **Menunggak**, rincian minggu berjalan, total kewajiban, total dibayar, sisa tunggakan (atau bayar di muka), serta 5 riwayat pembayaran terakhir.
   - Dilengkapi validasi server (`zod`), *rate limiting* per IP, dan pesan kesalahan generik untuk mencegah eksfiltrasi data.

2. **Dashboard Rekap Bendahara (`/admin/dashboard`)**
   - Kontrol rekap periode: **Minggu**, **Bulan**, dan **Tahun** (zona waktu `Asia/Jakarta`) beserta navigasi periode.
   - 4 Kartu ringkasan tabular: Total pemasukan kas, Transaksi pembayaran, Mahasiswa lunas, dan Mahasiswa menunggak.
   - Grafik interaktif pemasukan per hari (mode minggu), per minggu (mode bulan), dan per bulan (mode tahun) dengan indikator garis merah penanda hari ini.

3. **Ekspor Laporan Resmi (`/api/admin/reports/export`)**
   - Unduh laporan kas resmi dalam 3 format:
     - **Excel (`.xlsx`)**: 3 sheet (Ringkasan, Transaksi, Tunggakan) lengkap dengan rumus `SUM`.
     - **Word (`.docx`)**: Dokumen resmi dengan kop kelas C3.25, tabel rekap, dan kolom tanda tangan bendahara.
     - **PDF (`.pdf`)**: Dokumen siap cetak atau dibagikan ke grup kelas.

4. **Kelola Data Mahasiswa (`/admin/students`)**
   - Dilengkapi basis data awal **36 mahasiswa Kelas C3.25**.
   - Tambah data mahasiswa, ubah nama/NIM, aktif/nonaktifkan status mahasiswa, dan impor massal dari file CSV.

5. **Catat Pembayaran (`/admin/payments`)**
   - Input setoran kas mahasiswa, pencarian transaksi, filter periode (Semua, Bulan ini, Minggu ini), koreksi transaksi, dan hapus pembayaran dengan dialog konfirmasi.

6. **Daftar Tunggakan & Pengaturan Kas (`/admin/arrears` & `/admin/settings`)**
   - Daftar mahasiswa yang memiliki tunggakan beserta filter durasi dan ekspor CSV.
   - Pengaturan nominal kas mingguan (default `Rp 5.000`), tanggal mulai perhitungan kas (`2 November 2026`), nama kelas, dan nama kampus.

---

## Panduan Instalasi & Menjalankan Aplikasi

### Kebutuhan Sistem
- Node.js versi 18 ke atas (direkomendasikan Node.js 20+)
- npm atau pnpm

```bash
npm install
npm run dev
```

Buka `http://127.0.0.1:3000` pada peramban web.

---

## Konfigurasi Lingkungan (Environment Variables)

Salin `.env.example` ke `.env.local`:

```bash
cp .env.example .env.local
```

| Variabel | Deskripsi | Diperlukan |
|---|---|---|
| `APP_TIMEZONE` | Zona waktu aplikasi (isi `Asia/Jakarta`) | Ya |
| `NEXT_PUBLIC_SUPABASE_URL` | URL proyek Supabase | Ya (mode cloud) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Kunci anonim publik Supabase | Ya (mode cloud) |
| `SUPABASE_SERVICE_ROLE_KEY` | Kunci rahasia service role Supabase (hanya server) | Ya (mode cloud) |
| `LOCAL_ADMIN_EMAIL` | Email akun bendahara mode lokal | Opsional |
| `LOCAL_ADMIN_PASSWORD` | Kata sandi akun bendahara mode lokal | Opsional |

---

## Database & Migrasi (Supabase)

1. Buat proyek baru di [Supabase Cloud](https://supabase.com).
2. Jalankan berkas migrasi SQL secara berurutan di SQL Editor Supabase:
   - `supabase/migrations/0001_init.sql` (Skema tabel & RLS dasar)
   - `supabase/migrations/0002_dashboard_functions.sql` (Fungsi agregasi rekap kas)
   - `supabase/migrations/0003_rls_hardening.sql` (Pengerasan izin eksekusi SQL)
3. Jalankan `supabase/seed.sql` untuk memuat data awal 36 mahasiswa C3.25.
4. Buat akun bendahara di menu **Authentication > Users**, lalu salin UID user tersebut ke tabel `admins`.

---

## Menjalankan Pengujian (Testing) & Build Produksi

```bash
# Menjalankan unit test otomatis (Vitest)
npm test

# Menjalankan pengecekan tipe TypeScript
npm run lint

# Kompilasi aplikasi produksi Next.js
npm run build
```

---

## Panduan Penerapan ke Vercel (Deployment)

1. Unggah kode ke repositori Git (GitHub / GitLab / Bitbucket).
2. Buat proyek baru di [Vercel Dashboard](https://vercel.com) dan hubungkan dengan repositori.
3. Masukkan Environment Variables di menu Project Settings > Environment Variables:
   - `APP_TIMEZONE=Asia/Jakarta`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
4. Tekan tombol **Deploy**.
5. Pada dashboard Supabase Auth, tambahkan URL domain Vercel ke daftar **Site URL** dan **Redirect URLs**.
