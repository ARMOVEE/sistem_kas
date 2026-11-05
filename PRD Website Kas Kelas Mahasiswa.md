# PRD: Website Kas Kelas Mahasiswa

Product Requirements Document · Versi 1.0 · 5 November 2026 · Disusun untuk: Bendahara Kelas

## 1. Ringkasan Produk

Website Kas Kelas adalah aplikasi web untuk mengelola uang kas kelas. Bendahara mencatat pembayaran dan memantau rekap pemasukan lewat dashboard (mingguan, bulanan, tahunan). Mahasiswa cukup membuka website, mengisi nama dan NIM, lalu sistem mencocokkan dengan database dan menampilkan status: Lunas atau Menunggak. Mahasiswa tidak perlu login.

**Tech stack:** Next.js (App Router, TypeScript), Supabase (PostgreSQL + Auth), Tailwind CSS, ExcelJS + docx + pdfmake untuk ekspor laporan, deploy ke Vercel.

## 2. Latar Belakang dan Masalah

- Pencatatan kas manual (buku atau chat grup) mudah hilang dan sulit direkap.
- Mahasiswa sering bertanya ke bendahara apakah sudah bayar atau belum.
- Bendahara butuh rekap cepat per minggu, bulan, dan tahun tanpa menghitung ulang.

## 3. Tujuan dan Non-Tujuan

**Tujuan**

- Mahasiswa bisa cek status kas sendiri kapan saja dalam kurang dari 10 detik.
- Bendahara punya satu tempat resmi untuk mencatat pemasukan, melihat rekap, dan mengunduh laporan dalam Word, Excel, dan PDF.
- Struktur kode rapi, bertahap, dan setiap langkah bisa dikembalikan (rollback) lewat Git.

**Non-tujuan (versi 1.0)**

- Pembayaran online (payment gateway atau QRIS otomatis).
- Login untuk mahasiswa.
- Pencatatan pengeluaran kas (masuk daftar fase 2).
- Dukungan banyak kelas atau banyak bendahara dengan peran berbeda.

**Indikator keberhasilan**

- 100% data mahasiswa kelas sudah ada di database sebelum rilis.
- Rekap dashboard sama dengan catatan manual bendahara (selisih Rp 0).
- Halaman cek status terbuka di bawah 2 detik pada koneksi seluler biasa.

## 4. Pengguna dan Hak Akses

| Peran | Deskripsi | Login | Akses |
| --- | --- | --- | --- |
| Mahasiswa (publik) | Anggota kelas yang ingin cek status kas | Tidak | Halaman cek status saja |
| Admin Bendahara | Pengelola kas kelas | Ya (email + password) | Dashboard, data mahasiswa, pembayaran, pengaturan |

Halaman `/admin/*` hanya bisa diakses admin bendahara. Pengunjung biasa akan diarahkan ke halaman login.

## 5. Asumsi (bisa diubah sebelum pengerjaan)

- Kas dikumpulkan **mingguan** dengan nominal default **Rp 5.000 per minggu**, bisa diubah di pengaturan.
- Ada **tanggal mulai kas** yang menjadi acuan perhitungan tunggakan.
- Pembayaran dilakukan tunai atau transfer, lalu **dicatat manual** oleh bendahara.
- Satu admin awal (bendahara). Admin lain bisa ditambah lewat tabel `admins`.
- Zona waktu: Asia/Jakarta. Minggu dihitung mulai hari Senin.

## 6. Kebutuhan Fungsional

### 6.1 Cek Status Pembayaran (Publik)

- Halaman utama `/` berisi form **Nama** dan **NIM**.
- Validasi: nama wajib diisi, NIM hanya angka dengan panjang sesuai format kampus.
- Pencocokan: NIM harus sama persis, nama dicocokkan tanpa membedakan huruf besar kecil dan spasi berlebih.
- Jika cocok, sistem menampilkan: nama, NIM, **status (Lunas / Menunggak)**, total wajib, total dibayar, sisa tunggakan, jumlah minggu belum terbayar, dan 5 riwayat pembayaran terakhir.
- Jika tidak cocok, tampilkan pesan umum: Data tidak ditemukan, periksa kembali nama dan NIM. Pesan tidak boleh membocorkan apakah NIM atau nama yang salah.
- Tidak ada login, tidak ada data pengunjung yang disimpan.
- Ada pembatasan percobaan (rate limit) untuk mencegah tebak-tebakan NIM.

**Rumus status**

```text
minggu_berjalan = floor((hari_ini - tanggal_mulai) / 7) + 1   (minimal 0)
total_wajib     = minggu_berjalan x nominal_mingguan
total_dibayar   = jumlah seluruh pembayaran mahasiswa
tunggakan       = max(total_wajib - total_dibayar, 0)
status          = Lunas jika tunggakan = 0, selain itu Menunggak
```

Jika total dibayar melebihi total wajib, tampilkan informasi bayar di muka.

### 6.2 Autentikasi Admin

- Login di `/admin/login` memakai Supabase Auth (email + password).
- Akun harus terdaftar di tabel `admins`. Akun Supabase yang bukan admin tetap ditolak.
- Proteksi berlapis: middleware, pengecekan di layout server, dan Row Level Security di database.
- Tombol logout dan sesi otomatis berakhir sesuai pengaturan Supabase.

### 6.3 Dashboard Rekap (khusus Admin)

- Toggle periode: **Minggu**, **Bulan**, **Tahun**, dengan tombol pindah ke periode sebelumnya atau berikutnya.
- Kartu ringkasan: total pemasukan periode, jumlah transaksi, jumlah mahasiswa lunas, jumlah mahasiswa menunggak, total tunggakan.
- Grafik pemasukan: per hari (mode minggu), per minggu (mode bulan), per bulan (mode tahun).
- Tabel transaksi terbaru pada periode yang dipilih.
- Semua angka dihitung di database (fungsi SQL atau view) agar konsisten dan cepat.

### 6.4 Kelola Data Mahasiswa

- Tambah, ubah, dan nonaktifkan mahasiswa (nama, NIM). NIM harus unik.
- Mahasiswa yang dinonaktifkan tidak ikut perhitungan tunggakan, tetapi riwayatnya tetap tersimpan.
- Opsional: impor daftar mahasiswa dari CSV.

### 6.5 Catat Pembayaran

- Form: pilih mahasiswa, nominal, tanggal bayar, catatan.
- Daftar transaksi dengan pencarian dan filter tanggal.
- Koreksi atau hapus transaksi wajib lewat dialog konfirmasi.

### 6.6 Tunggakan dan Pengaturan

- Daftar mahasiswa yang menunggak beserta nominalnya, bisa diekspor ke CSV.
- Pengaturan kas: nominal mingguan dan tanggal mulai.

### 6.7 Ekspor Laporan (Word, Excel, PDF)

Bendahara bisa mengunduh laporan rekap dari dashboard dalam tiga format. Excel dan Word bisa diedit dan diperbarui lagi, PDF dipakai sebagai arsip atau untuk dibagikan.

| Format | Bisa diedit | Library usulan | Isi dan kegunaan |
| --- | --- | --- | --- |
| Excel (.xlsx) | Ya | `exceljs` | Sheet Ringkasan, Transaksi, dan Tunggakan. Total memakai rumus SUM agar tetap benar saat baris diubah. |
| Word (.docx) | Ya | `docx` | Laporan resmi dengan kop, tabel, dan kolom tanda tangan bendahara. |
| PDF (.pdf) | Tidak | `pdfmake` | Tata letak sama dengan Word, untuk arsip atau dibagikan ke grup. |

- Tombol **Unduh Laporan** di dashboard dengan pilihan format Excel, Word, atau PDF.
- Isi laporan mengikuti periode yang sedang dipilih di dashboard (minggu, bulan, atau tahun).
- Setiap laporan memuat: judul dan nama kelas, periode, tanggal cetak, ringkasan (total pemasukan, jumlah transaksi, mahasiswa lunas dan menunggak, total tunggakan), tabel transaksi (tanggal, nama, NIM, nominal, catatan), dan tabel daftar tunggakan.
- Data diambil dari fungsi SQL yang sama dengan dashboard, sehingga angka di file selalu sama dengan angka di layar.
- Nama file dibuat otomatis, contoh `laporan-kas_bulan-2026-11.xlsx`.
- File dibuat di server saat diminta lewat `/api/admin/reports/export` dengan parameter `format` (xlsx, docx, atau pdf), `period` (week, month, atau year), dan `date`, lalu langsung diunduh tanpa disimpan di server.
- Hanya admin yang bisa memanggil endpoint ini (cek sesi dan tabel `admins`). Permintaan tanpa login ditolak dengan status 401 atau 403.
- Opsional (fase 2): riwayat laporan yang pernah diunduh disimpan di Supabase Storage.

**Kriteria selesai:** ketiga file terbuka normal di Excel, Word, dan pembaca PDF, total di file sama dengan dashboard, dan laporan satu tahun terunduh dalam kurang dari 10 detik.

### Prioritas Fitur (MoSCoW)

| Fitur | Prioritas |
| --- | --- |
| Cek status publik (nama + NIM) | Must |
| Login admin dan proteksi halaman | Must |
| Dashboard rekap minggu, bulan, tahun | Must |
| Ekspor laporan ke Word, Excel, dan PDF | Must |
| Kelola mahasiswa dan catat pembayaran | Must |
| Daftar tunggakan dan export CSV | Should |
| Impor mahasiswa dari CSV | Could |
| Pencatatan pengeluaran dan saldo kas | Won't (fase 2) |

## 7. Alur Pengguna

**Mahasiswa:** buka website → isi nama dan NIM → klik Cek Status → sistem memvalidasi dan mencocokkan data → tampil kartu status Lunas atau Menunggak beserta rinciannya.

**Bendahara:** buka `/admin/login` → login → masuk dashboard → catat pembayaran yang baru diterima → dashboard otomatis memperbarui rekap → lihat daftar tunggakan dan unduh laporan (Excel, Word, atau PDF) bila perlu.

## 8. Arsitektur

- **Frontend dan backend:** Next.js App Router. Server Components untuk halaman, Server Actions untuk aksi form.
- **Database:** Supabase PostgreSQL dengan Row Level Security aktif di semua tabel.
- **Cek status publik:** berjalan sepenuhnya di server memakai service role key. Browser tidak pernah mengakses tabel `students` atau `payments` secara langsung.
- **Admin:** memakai Supabase Auth dan sesi cookie lewat `@supabase/ssr`.
- **Hosting:** Vercel untuk aplikasi, Supabase Cloud untuk database.

## 9. Struktur Folder Next.js

```text
kas-kelas/
├─ src/
│  ├─ app/
│  │  ├─ (public)/
│  │  │  ├─ page.tsx                 # form cek status
│  │  │  └─ actions.ts               # server action checkStatus
│  │  ├─ admin/
│  │  │  ├─ login/page.tsx
│  │  │  ├─ (protected)/
│  │  │  │  ├─ layout.tsx            # cek sesi + role admin
│  │  │  │  ├─ dashboard/page.tsx
│  │  │  │  ├─ students/page.tsx
│  │  │  │  ├─ payments/page.tsx
│  │  │  │  ├─ arrears/page.tsx
│  │  │  │  └─ settings/page.tsx
│  │  ├─ api/
│  │  │  └─ admin/reports/export/route.ts   # unduh laporan Excel, Word, PDF
│  │  ├─ layout.tsx
│  │  └─ not-found.tsx
│  ├─ components/
│  │  ├─ ui/                         # button, input, badge, card
│  │  ├─ public/                     # StatusForm, StatusCard
│  │  └─ admin/                      # Sidebar, SummaryCards, IncomeChart, ExportButton
│  ├─ lib/
│  │  ├─ supabase/                   # client.ts, server.ts, admin.ts
│  │  ├─ kas/                        # calculateStatus.ts, period.ts
│  │  ├─ export/                     # report-data.ts, excel.ts, word.ts, pdf.ts
│  │  ├─ validators/                 # skema zod
│  │  └─ utils/                      # format rupiah, tanggal
│  ├─ types/                         # tipe database dan domain
│  └─ middleware.ts                  # proteksi /admin
├─ supabase/
│  ├─ migrations/                    # 0001_init.sql, 0002_...
│  └─ seed.sql
├─ .env.example                      # di-commit, tanpa nilai rahasia
├─ .env.local                        # TIDAK di-commit
└─ README.md
```

## 10. Desain Database (Supabase)

```sql
create table students (
  id uuid primary key default gen_random_uuid(),
  nim text not null unique,
  full_name text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table payments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references students(id) on delete restrict,
  amount integer not null check (amount > 0),
  paid_at date not null default current_date,
  note text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table kas_settings (
  id smallint primary key default 1 check (id = 1),
  weekly_amount integer not null default 5000,
  start_date date not null,
  updated_at timestamptz not null default now()
);

create table admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create index idx_payments_paid_at on payments (paid_at);
create index idx_payments_student on payments (student_id);
```

**Row Level Security**

- RLS diaktifkan di semua tabel.
- Tidak ada policy untuk role `anon`, sehingga akses langsung dari browser ditolak.
- Policy admin: izinkan semua operasi jika `exists (select 1 from admins where user_id = auth.uid())`.
- Cek status publik memakai service role di server, hanya mengembalikan data milik satu mahasiswa yang cocok.

**Rekap dashboard:** fungsi SQL `get_income_summary(period, ref_date)` memakai `date_trunc` pada zona waktu Asia/Jakarta untuk menghasilkan total dan data grafik per hari, minggu, atau bulan.

## 11. Keamanan dan Privasi

- `SUPABASE_SERVICE_ROLE_KEY` hanya dipakai di server dan tidak boleh memakai awalan `NEXT_PUBLIC_`.
- Rate limit pada cek status, misalnya maksimal 10 percobaan per menit per IP.
- Pesan error generik agar tidak bisa dipakai menebak NIM.
- Respons publik hanya berisi data milik mahasiswa yang dicari, tidak pernah daftar mahasiswa lain.
- Validasi input di sisi server dengan zod, query selalu memakai parameter (bukan string mentah).
- Seluruh halaman memakai HTTPS (otomatis dari Vercel).
- Catatan: karena tanpa login, NIM berfungsi sebagai kunci sederhana. Untuk keamanan lebih, versi lanjut bisa menambah PIN pendek per mahasiswa.

## 12. Kebutuhan Non-Fungsional dan UI

- **Mobile-first:** mayoritas mahasiswa membuka dari HP.
- **Bahasa:** Indonesia. Format uang `Rp 5.000`, tanggal `5 November 2026`.
- **Performa:** halaman publik ringan dan tanpa library berat.
- **Aksesibilitas:** label form jelas, kontras warna baik, status tidak hanya dibedakan lewat warna (ada teks Lunas atau Menunggak).
- **Keandalan:** semua aksi punya state loading, error, dan sukses yang jelas.

## 13. Rencana Pengerjaan Bertahap

### Aturan Kerja Git

1. Setiap langkah dikerjakan di branch `step/NN-nama` dari `main`.
2. Setelah checklist langkah lulus, merge ke `main`, lalu beri **tag** `step-NN-nama`.
3. Pesan commit memakai format Conventional Commits (`feat:`, `fix:`, `chore:`, `test:`).
4. Jangan lanjut ke langkah berikutnya sebelum `npm run build` sukses.
5. `.env.local` masuk `.gitignore`. Yang di-commit hanya `.env.example` berisi nama variabel tanpa nilai.

### Variabel Environment

| Variabel | Dipakai mulai | Catatan |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Langkah 2 | Aman dibaca browser |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Langkah 2 | Aman dibaca browser, dilindungi RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | Langkah 5 | **Rahasia**, hanya server |
| `APP_TIMEZONE` | Langkah 1 | Isi `Asia/Jakarta` |

### Langkah 0: Inisialisasi Proyek

- **Pekerjaan:** jalankan `npx create-next-app@latest kas-kelas` (TypeScript, ESLint, Tailwind, App Router, folder `src`, alias `@/*`), `git init`, lalu push ke GitHub.
- **Env:** belum ada.
- **Commit:** `chore: init next.js project`
- **Tag:** `step-00-init`
- **Cek:** `npm run dev` berjalan dan `npm run build` sukses.

### Langkah 1: Struktur Folder dan Standar Kode

- **Pekerjaan:** buat kerangka folder sesuai bab 9, pasang Prettier, buat `.env.example` dan README singkat.
- **Env:** `.env.example` berisi nama semua variabel, `APP_TIMEZONE=Asia/Jakarta`.
- **Commit:** `chore: setup folder structure and env template`
- **Tag:** `step-01-structure`
- **Cek:** `.env.local` tidak muncul di `git status`.

### Langkah 2: Koneksi Supabase

- **Pekerjaan:** buat project Supabase, install `@supabase/supabase-js` dan `@supabase/ssr`, buat helper `client.ts`, `server.ts`, dan `admin.ts` di `src/lib/supabase/`.
- **Env:** isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` di `.env.local`.
- **Commit:** `feat: add supabase client helpers`
- **Tag:** `step-02-supabase`
- **Cek:** halaman uji berhasil memanggil Supabase tanpa error (hapus halaman uji setelahnya).

### Langkah 3: Skema Database

- **Pekerjaan:** simpan SQL bab 10 di `supabase/migrations/0001_init.sql` lengkap dengan RLS dan index. Buat `supabase/seed.sql` berisi 5 mahasiswa dummy dan beberapa pembayaran. Jalankan di Supabase.
- **Env:** tidak ada.
- **Commit:** `feat(db): add initial schema, rls policies, and seed`
- **Tag:** `step-03-database`
- **Cek:** tabel muncul di Supabase, dan request memakai anon key ke tabel `students` ditolak.

### Langkah 4: UI Cek Status (Data Dummy)

- **Pekerjaan:** halaman `/` dengan komponen `StatusForm`, `StatusCard`, dan `StatusBadge`. Lengkapi state loading, error, dan hasil. Belum terhubung database.
- **Env:** tidak ada.
- **Commit:** `feat(ui): add public status check page with mock data`
- **Tag:** `step-04-public-ui`
- **Cek:** tampilan rapi di layar HP dan desktop.

### Langkah 5: Logika Cek Status (Server)

- **Pekerjaan:** skema zod untuk nama dan NIM, fungsi `calculateStatus` di `src/lib/kas/` beserta unit test, Server Action `checkStatus` memakai admin client, rate limit, dan pesan error generik.
- **Env:** tambahkan `SUPABASE_SERVICE_ROLE_KEY` (server only).
- **Commit:** `feat: connect status check to supabase`
- **Tag:** `step-05-public-check`
- **Cek:** data seed memberi hasil Lunas dan Menunggak yang benar, data salah memberi pesan generik. **Milestone 1: fitur mahasiswa selesai.**

### Langkah 6: Autentikasi Admin

- **Pekerjaan:** buat akun bendahara di Supabase Auth, masukkan ke tabel `admins`, buat `/admin/login`, `middleware.ts`, pengecekan role di layout `(protected)`, dan tombol logout.
- **Env:** tidak ada tambahan.
- **Commit:** `feat(auth): add admin login and route protection`
- **Tag:** `step-06-admin-auth`
- **Cek:** `/admin/dashboard` tanpa login diarahkan ke login, dan akun non-admin ditolak.

### Langkah 7: Layout Admin dan Kelola Mahasiswa

- **Pekerjaan:** sidebar admin, daftar mahasiswa, form tambah dan ubah, nonaktifkan mahasiswa, validasi NIM unik.
- **Env:** tidak ada.
- **Commit:** `feat(admin): add student management`
- **Tag:** `step-07-students`

### Langkah 8: Catat Pembayaran

- **Pekerjaan:** form pembayaran, daftar transaksi dengan filter, koreksi dan hapus dengan konfirmasi.
- **Env:** tidak ada.
- **Commit:** `feat(admin): add payment recording`
- **Tag:** `step-08-payments`
- **Cek:** pembayaran baru langsung mengubah status di halaman publik.

### Langkah 9: Dashboard Rekap

- **Pekerjaan:** migration `0002_dashboard_functions.sql` berisi fungsi `get_income_summary`, kartu ringkasan, grafik (recharts), toggle Minggu, Bulan, Tahun, dan navigasi periode.
- **Env:** tidak ada.
- **Commit:** `feat(dashboard): add weekly, monthly, yearly recap`
- **Tag:** `step-09-dashboard`
- **Cek:** total dashboard sama dengan hitungan manual dari data seed. **Milestone 2: fitur bendahara selesai.**

### Langkah 10: Ekspor Laporan (Word, Excel, PDF)

- **Pekerjaan:** install `exceljs`, `docx`, dan `pdfmake`. Buat `src/lib/export/` (`report-data.ts`, `excel.ts`, `word.ts`, `pdf.ts`) dan route `src/app/api/admin/reports/export/route.ts` yang berjalan di runtime Node.js dan memeriksa role admin. Tambahkan tombol Unduh Laporan di dashboard.
- **Env:** tidak ada.
- **Commit:** `feat(report): export recap to excel, word, and pdf`
- **Tag:** `step-10-export`
- **Cek:** ketiga file terbuka tanpa error, total sama dengan dashboard, akses tanpa login ditolak.

### Langkah 11: Tunggakan dan Pengaturan Kas

- **Pekerjaan:** halaman daftar tunggakan, export CSV, dan halaman pengaturan nominal serta tanggal mulai.
- **Env:** tidak ada.
- **Commit:** `feat(admin): add arrears list, csv export, and kas settings`
- **Tag:** `step-11-arrears`

### Langkah 12: Hardening dan Pengujian

- **Pekerjaan:** review ulang RLS, tambah test untuk `calculateStatus` dan periode, error boundary, halaman `not-found`, metadata, cek Lighthouse mobile.
- **Env:** tidak ada.
- **Commit:** `test: add tests and security hardening`
- **Tag:** `step-12-hardening`

### Langkah 13: Deploy dan Rilis

- **Pekerjaan:** hubungkan repo ke Vercel, isi environment variables di Vercel, atur Site URL di Supabase Auth, lakukan smoke test di URL produksi.
- **Env di Vercel:** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `APP_TIMEZONE`.
- **Commit:** `chore: release v1.0.0`
- **Tag:** `v1.0.0`

## 14. Cara Rollback Jika Web Rusak

| Situasi | Perintah |
| --- | --- |
| Lihat daftar titik aman | `git tag` |
| Lihat kondisi di langkah tertentu (aman) | `git checkout step-05-public-check` |
| Batalkan satu commit bermasalah tanpa hapus riwayat | `git revert <hash-commit>` |
| Kembalikan seluruh branch ke langkah tertentu (hati-hati, menghapus perubahan setelahnya) | `git reset --hard step-05-public-check` |
| Kembali ke cabang utama | `git checkout main` |

**Rollback database**

- Jangan mengedit file migration lama. Perubahan baru selalu dibuat sebagai file migration baru (`0003_...`).
- Untuk setiap migration, simpan juga SQL pembatalannya (misalnya `0002_down.sql`).
- Aktifkan backup di Supabase dan ekspor data sebelum migration besar.
- Jika API key bocor atau salah, ganti (rotate) key di Supabase lalu perbarui env di `.env.local` dan Vercel.

## 15. Definition of Done

- Fitur sesuai kriteria di bab 6 dan lolos checklist langkahnya.
- `npm run lint`, `npm run build`, dan test lulus.
- Tidak ada rahasia di repository (cek `git log` dan `.env.example`).
- Halaman admin tidak bisa dibuka tanpa login admin.
- Commit dan tag langkah sudah dibuat sebelum lanjut ke langkah berikutnya.

## 16. Risiko dan Mitigasi

| Risiko | Dampak | Mitigasi |
| --- | --- | --- |
| NIM ditebak orang luar | Status kas mahasiswa terlihat | Rate limit, pesan error generik, opsi PIN di versi lanjut |
| Service role key bocor | Seluruh data terbuka | Hanya di server, tidak pakai `NEXT_PUBLIC_`, rotate bila bocor |
| Salah input pembayaran | Rekap tidak akurat | Dialog konfirmasi, fitur koreksi, kolom `created_by` |
| Perubahan merusak aplikasi | Web tidak bisa dipakai | Branch per langkah, tag, rollback sesuai bab 14 |
| Aturan kas berubah | Perhitungan tunggakan salah | Nominal dan tanggal mulai disimpan di `kas_settings` |

## 17. Pertanyaan Terbuka

- Berapa nominal kas per minggu dan kapan tanggal mulai kas yang resmi?
- Apakah kas bisa dibayar di muka untuk beberapa minggu sekaligus (diasumsikan boleh)?
- Apakah pengeluaran kas perlu dicatat pada versi pertama atau cukup di fase 2?
- Berapa jumlah mahasiswa dan apakah data awalnya sudah ada dalam bentuk Excel atau CSV?
