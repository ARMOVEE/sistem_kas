# Website Kas Kelas Mahasiswa (Kelas C3.25)

Aplikasi web pengelolaan uang kas kelas mahasiswa **C3.25** berdasarkan Product Requirements Document (PRD) Versi 1.0.

## Fitur Utama

1. **Cek Status Pembayaran Publik (`/`)**
   - Mahasiswa cukup memasukkan **Nama Lengkap** dan **NIM/NPM** tanpa perlu login.
   - Menampilkan status **Lunas** atau **Menunggak**, rincian minggu berjalan, total kewajiban, total dibayar, sisa tunggakan (atau bayar di muka), serta 5 riwayat pembayaran terakhir.
   - Dilengkapi validasi server (`zod`), *rate limiting* per IP, dan pesan kesalahan generik untuk mencegah penebakan NIM.

2. **Dashboard Rekap Bendahara (`/admin/dashboard`)**
   - Toggle rekap berdasarkan **Minggu**, **Bulan**, dan **Tahun** (zona waktu `Asia/Jakarta`) beserta navigasi periode sebelumnya/berikutnya.
   - Kartu ringkasan: Total Pemasukan Periode, Jumlah Transaksi, Mahasiswa Lunas, Mahasiswa Menunggak, dan Total Tunggakan.
   - Grafik interaktif pemasukan per hari (mode minggu), per minggu (mode bulan), dan per bulan (mode tahun).

3. **Ekspor Laporan Resmi (`/api/admin/reports/export`)**
   - Unduh laporan sesuai periode dashboard dalam 3 format:
     - **Excel (`.xlsx`)**: 3 Sheet (Ringkasan, Transaksi, Tunggakan) lengkap dengan rumus `SUM`.
     - **Word (`.docx`)**: Dokumen resmi dengan kop kelas C3.25, tabel rekap, dan kolom tanda tangan bendahara.
     - **PDF (`.pdf`)**: Dokumen siap cetak/bagikan ke grup kelas.

4. **Kelola Data Mahasiswa (`/admin/students`)**
   - Sudah dilengkapi data awal **36 mahasiswa Kelas C3.25**.
   - Tambah, ubah, aktif/nonaktifkan mahasiswa, dan impor dari file CSV.

5. **Catat Pembayaran (`/admin/payments`)**
   - Input pembayaran kas mahasiswa, pencarian transaksi, filter rentang tanggal, koreksi transaksi, dan hapus dengan dialog konfirmasi.

6. **Daftar Tunggakan & Pengaturan Kas (`/admin/arrears` & `/admin/settings`)**
   - Daftar lengkap mahasiswa yang menunggak beserta ekspor CSV.
   - Pengaturan nominal kas mingguan (default `Rp 5.000`) dan tanggal mulai perhitungan kas (`2 November 2026`).

## Cara Menjalankan

```bash
npm install
npm run dev
```

Buka `http://127.0.0.1:3000` di browser.

### Mode Database (Supabase Cloud vs Simulasi Lokal)
- **Mode Simulasi Lokal (Otomatis jika `.env.local` belum memiliki URL Supabase)**:
  - Data disimpan secara lokal di `.local-db.json` (otomatis terisi 36 mahasiswa kelas C3.25 dari `ABSEN MAHASISWA C3.25.pdf`).
  - Login Admin Bendahara menggunakan akun lokal yang ditampilkan pada petunjuk halaman `/admin/login` (atau yang diatur melalui `LOCAL_ADMIN_EMAIL` dan `LOCAL_ADMIN_PASSWORD` di `.env.local`).
- **Mode Produksi (Supabase Cloud)**:
  1. Buat project baru di Supabase.
  2. Jalankan file SQL di `supabase/migrations/0001_init.sql` dan `supabase/migrations/0002_dashboard_functions.sql` pada SQL Editor Supabase.
  3. Jalankan `supabase/seed.sql` untuk mengisi 36 mahasiswa kelas C3.25.
  4. Isi `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, dan `SUPABASE_SERVICE_ROLE_KEY` di `.env.local`.

