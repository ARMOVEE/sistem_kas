# Handoff Desain Kas Kelas Digitech (Langkah D6)

Dokumen ini adalah panduan resmi handoff dari Fase A (Desain FigCraft) ke Fase B (Kode Next.js + Supabase) untuk aplikasi web **Kas Kelas Digitech University**.

**Status Desain:** Selesai Lengkap (D0 sampai D6 disetujui, hasil lint 0 temuan).  
**Berkas Desain:** [`design/kas-kelas-digitech.figcraft`](file:///d:/Sistem_Kas/design/kas-kelas-digitech.figcraft)  
**Tangkapan Layar:** [`design/screens/`](file:///d:/Sistem_Kas/design/screens/) (42 frame responsif + 4 visual foundations/komponen)  
**Laporan Lint QA:** [`design/lint-report.md`](file:///d:/Sistem_Kas/design/lint-report.md)

---

## 1. Daftar Lengkap Frame Layar (42 Frame Responsif)

Setiap layar dirancang presisi pada 3 breakpoint ukuran perangkat:
- **Mobile:** Lebar 390 px (skala tipografi mobile, navigasi bottom bar 64 px / FAB)
- **Tablet:** Lebar 768 px (skala tipografi desktop, navigasi icon rail 72 px, tabel 5 kolom)
- **Desktop:** Lebar 1280 px (skala tipografi desktop, navigasi sidebar 240 px, tata letak dua kolom)

### A. Layar Publik (Halaman `Public`, 15 Frame)
1. **`Public/Home`** (Form cek status kas kelas):
   - `Public/Home/Mobile-390` (`design/screens/Public__Home__Mobile-390.png`)
   - `Public/Home/Tablet-768` (`design/screens/Public__Home__Tablet-768.png`)
   - `Public/Home/Desktop-1280` (`design/screens/Public__Home__Desktop-1280.png`)
2. **`Public/Hasil-Lunas`** (Hasil status iuran lunas):
   - `Public/Hasil-Lunas/Mobile-390` (`design/screens/Public__Hasil-Lunas__Mobile-390.png`)
   - `Public/Hasil-Lunas/Tablet-768` (`design/screens/Public__Hasil-Lunas__Tablet-768.png`)
   - `Public/Hasil-Lunas/Desktop-1280` (`design/screens/Public__Hasil-Lunas__Desktop-1280.png`)
3. **`Public/Hasil-Menunggak`** (Hasil status menunggak iuran):
   - `Public/Hasil-Menunggak/Mobile-390` (`design/screens/Public__Hasil-Menunggak__Mobile-390.png`)
   - `Public/Hasil-Menunggak/Tablet-768` (`design/screens/Public__Hasil-Menunggak__Tablet-768.png`)
   - `Public/Hasil-Menunggak/Desktop-1280` (`design/screens/Public__Hasil-Menunggak__Desktop-1280.png`)
4. **`Public/Tidak-ditemukan`** (State error data mahasiswa tidak ditemukan):
   - `Public/Tidak-ditemukan/Mobile-390` (`design/screens/Public__Tidak-ditemukan__Mobile-390.png`)
   - `Public/Tidak-ditemukan/Tablet-768` (`design/screens/Public__Tidak-ditemukan__Tablet-768.png`)
   - `Public/Tidak-ditemukan/Desktop-1280` (`design/screens/Public__Tidak-ditemukan__Desktop-1280.png`)
5. **`Public/Terlalu-banyak-percobaan`** (State rate limiting rate limit 429):
   - `Public/Terlalu-banyak-percobaan/Mobile-390` (`design/screens/Public__Terlalu-banyak-percobaan__Mobile-390.png`)
   - `Public/Terlalu-banyak-percobaan/Tablet-768` (`design/screens/Public__Terlalu-banyak-percobaan__Tablet-768.png`)
   - `Public/Terlalu-banyak-percobaan/Desktop-1280` (`design/screens/Public__Terlalu-banyak-percobaan__Desktop-1280.png`)

### B. Layar Admin (Halaman `Admin`, 27 Frame)
1. **`Admin/Login`** (Form autentikasi bendahara):
   - `Admin/Login/Mobile-390` (`design/screens/Admin__Login__Mobile-390.png`)
   - `Admin/Login/Tablet-768` (`design/screens/Admin__Login__Tablet-768.png`)
   - `Admin/Login/Desktop-1280` (`design/screens/Admin__Login__Desktop-1280.png`)
2. **`Admin/Dashboard-Bulan`** (Dashboard rekapitulasi bulanan, default):
   - `Admin/Dashboard-Bulan/Mobile-390` (`design/screens/Admin__Dashboard-Bulan__Mobile-390.png`)
   - `Admin/Dashboard-Bulan/Tablet-768` (`design/screens/Admin__Dashboard-Bulan__Tablet-768.png`)
   - `Admin/Dashboard-Bulan/Desktop-1280` (`design/screens/Admin__Dashboard-Bulan__Desktop-1280.png`)
3. **`Admin/Dashboard-Minggu`** (Dashboard rekapitulasi mingguan):
   - `Admin/Dashboard-Minggu/Mobile-390` (`design/screens/Admin__Dashboard-Minggu__Mobile-390.png`)
   - `Admin/Dashboard-Minggu/Tablet-768` (`design/screens/Admin__Dashboard-Minggu__Tablet-768.png`)
   - `Admin/Dashboard-Minggu/Desktop-1280` (`design/screens/Admin__Dashboard-Minggu__Desktop-1280.png`)
4. **`Admin/Dashboard-Tahun`** (Dashboard rekapitulasi tahunan):
   - `Admin/Dashboard-Tahun/Mobile-390` (`design/screens/Admin__Dashboard-Tahun__Mobile-390.png`)
   - `Admin/Dashboard-Tahun/Tablet-768` (`design/screens/Admin__Dashboard-Tahun__Tablet-768.png`)
   - `Admin/Dashboard-Tahun/Desktop-1280` (`design/screens/Admin__Dashboard-Tahun__Desktop-1280.png`)
5. **`Admin/Mahasiswa`** (Daftar mahasiswa dan aksi tambah/ubah):
   - `Admin/Mahasiswa/Mobile-390` (`design/screens/Admin__Mahasiswa__Mobile-390.png`)
   - `Admin/Mahasiswa/Tablet-768` (`design/screens/Admin__Mahasiswa__Tablet-768.png`)
   - `Admin/Mahasiswa/Desktop-1280` (`design/screens/Admin__Mahasiswa__Desktop-1280.png`)
6. **`Admin/Pembayaran`** (Daftar riwayat transaksi dan catat pembayaran):
   - `Admin/Pembayaran/Mobile-390` (`design/screens/Admin__Pembayaran__Mobile-390.png`)
   - `Admin/Pembayaran/Tablet-768` (`design/screens/Admin__Pembayaran__Tablet-768.png`)
   - `Admin/Pembayaran/Desktop-1280` (`design/screens/Admin__Pembayaran__Desktop-1280.png`)
7. **`Admin/Tunggakan`** (Daftar mahasiswa menunggak dan ekspor CSV):
   - `Admin/Tunggakan/Mobile-390` (`design/screens/Admin__Tunggakan__Mobile-390.png`)
   - `Admin/Tunggakan/Tablet-768` (`design/screens/Admin__Tunggakan__Tablet-768.png`)
   - `Admin/Tunggakan/Desktop-1280` (`design/screens/Admin__Tunggakan__Desktop-1280.png`)
8. **`Admin/Pengaturan`** (Pengaturan nominal kas dan tanggal mulai):
   - `Admin/Pengaturan/Mobile-390` (`design/screens/Admin__Pengaturan__Mobile-390.png`)
   - `Admin/Pengaturan/Tablet-768` (`design/screens/Admin__Pengaturan__Tablet-768.png`)
   - `Admin/Pengaturan/Desktop-1280` (`design/screens/Admin__Pengaturan__Desktop-1280.png`)
9. **`Admin/Menu-Unduh-Laporan`** (State menu dropdown ekspor Excel, Word, PDF terbuka):
   - `Admin/Menu-Unduh-Laporan/Mobile-390` (`design/screens/Admin__Menu-Unduh-Laporan__Mobile-390.png`)
   - `Admin/Menu-Unduh-Laporan/Tablet-768` (`design/screens/Admin__Menu-Unduh-Laporan__Tablet-768.png`)
   - `Admin/Menu-Unduh-Laporan/Desktop-1280` (`design/screens/Admin__Menu-Unduh-Laporan__Desktop-1280.png`)

---

## 2. Pemetaan Komponen FigCraft ke Berkas Kode Next.js

Seluruh komponen pada halaman `Components` dipetakan 1:1 ke komponen React di folder `src/components/`:

| Nama Komponen FigCraft | Varian / State | Berkas Kode Target | Peran & Perilaku |
|---|---|---|---|
| `Button` | primary, secondary, destructive, ghost (mobile 48 px, desktop 40/44 px) | `src/components/ui/Button.tsx` | Tombol interaktif aksi utama, sekunder, dan destruktif. |
| `Input` | default, focus, error, disabled | `src/components/ui/Input.tsx` | Input teks dengan label di atas, teks error di bawah. |
| `StatusBadge` | Lunas (`success`), Menunggak (`warning`) | `src/components/public/StatusBadge.tsx` | Badge pill penanda status dengan ikon dan teks. |
| `StatusCard` | Lunas, Menunggak (single column mobile, two column desktop) | `src/components/public/StatusCard.tsx` | Kartu utama status iuran mahasiswa pada halaman publik. |
| `SummaryCard` | default (`withDelta=false`), dengan delta (`withDelta=true`) | `src/components/admin/SummaryCards.tsx` | Kartu metrik ringkasan dashboard (angka `numeric-lg`). |
| `SegmentedControl` | active Minggu, active Bulan, active Tahun | `src/components/admin/PeriodNav.tsx` | Kontrol pill untuk berpindah periode rekapitulasi. |
| `PeriodNav` | Tombol panah kiri/kanan dan teks label periode | `src/components/admin/PeriodNav.tsx` | Navigasi mundur/maju periode kalender kas. |
| `TableRow` | header, baris, hover | `src/components/ui/Table.tsx` | Baris tabel data pada layar Tablet dan Desktop. |
| `ListItem` | status Lunas, status Menunggak | `src/components/ui/ListItem.tsx` | Item daftar kartu padat pada layar Mobile. |
| `BarChart` | state default (2 seri batang), state empty | `src/components/admin/IncomeChart.tsx` | Grafik batang SVG pemasukan mingguan/bulanan. |
| `Sidebar` | Navigasi vertikal desktop 240 px | `src/components/admin/Sidebar.tsx` | Navigasi menu utama desktop dengan penanda merah 3 px. |
| `Rail` | Navigasi ikon tablet 72 px | `src/components/admin/Sidebar.tsx` (mode tablet) | Navigasi ringkas tablet dengan penanda merah 3 px. |
| `BottomBar` | Navigasi bawah mobile 64 px (4 item) | `src/components/admin/Sidebar.tsx` (mode mobile) | Navigasi sentuh mobile dengan penanda merah 3 px di atas ikon. |
| `ExportMenu` | state closed, state open (Excel, Word, PDF) | `src/components/admin/ExportButton.tsx` | Dropdown unduh laporan dengan opsi format dokumen. |
| `Dialog` | Modal konfirmasi / form popup (lebar 480 px) | `src/components/ui/Dialog.tsx` | Dialog desktop/tablet untuk tambah/ubah data dan konfirmasi hapus. |
| `BottomSheet` | Modal geser bawah mobile (lebar 390 px) | `src/components/ui/BottomSheet.tsx` | Form modal sentuh mobile pengganti Dialog. |
| `Toast` | Notifikasi umpan balik sukses/error (4 detik) | `src/components/ui/Toast.tsx` | Notifikasi melayang di pojok kanan bawah / atas. |
| `Skeleton` | Placeholder pemuatan konten (pulse lembut 1,5 detik) | `src/components/ui/Skeleton.tsx` | State loading tanpa layout shift. |
| `EmptyState` | Ilustrasi ikon, satu kalimat penjelasan, tombol aksi | `src/components/ui/EmptyState.tsx` | Tampilan saat tabel atau grafik tidak memiliki data. |
| `Header` | Logo mark Digitech + teks Kas Kelas | `src/components/ui/Header.tsx` | Bar navigasi atas aplikasi publik dan login. |

---

## 3. Catatan Format Token & Konvensi Styling

1. **Sinkronisasi Token (`design/tokens.json` ke Tailwind `@theme`):**
   - Nilai variabel di FigCraft bertipe `number` murni, sedangkan di `tokens.json` menggunakan format string DTCG (`"4px"`, `"16px"`).
   - Di Tailwind CSS v4 (`src/app/globals.css`), variabel diekspos sebagai custom properties di dalam `@theme`:
     ```css
     @theme {
       --color-brand-600: #012061;
       --color-brand-700: #011a4d;
       --color-red-500: #fe0002;
       --color-neutral-0: #ffffff;
       --color-neutral-25: #f7f9fc;
       --color-neutral-200: #e1e6ee;
       --color-neutral-500: #667085;
       --color-neutral-900: #1a2233;
       --color-success-50: #ecfdf3;
       --color-success-700: #067647;
       --color-warning-50: #fffaeb;
       --color-warning-700: #b54708;
       --color-danger-50: #fef3f2;
       --color-danger-700: #b42318;
       --radius-sm: 6px;
       --radius-md: 10px;
       --radius-lg: 16px;
     }
     ```
2. **Aturan Dua Warna (Two-Color Rule):**
   - **Biru Brand (`brand.600` / `#012061`):** Warna primer dominan (>90%) untuk app bar, tombol aksi utama, header kartu, teks judul, dan seri utama grafik.
   - **Merah Brand (`red.500` / `#fe0002`):** Sangat dibatasi (<5% area layar), hanya diperbolehkan pada:
     1. Logo mark Digitech University (aksen titik merah).
     2. Bar indikator navigasi aktif (garis tebal 3 px di sidebar/rail/bottombar).
     3. Garis penanda hari ini pada grafik batang (garis 1,5 px).
   - Dilarang keras memakai merah brand untuk tombol hapus, badge error, atau status menunggak. Status menunggak memakai `warning.700` (`#B54708`) dan aksi destruktif memakai `danger.700` (`#B42318`).
3. **Format Angka & Uang:**
   - Gunakan kelas utilitas CSS `.num` (`font-variant-numeric: tabular-nums`) pada semua nominal uang dan persentase agar angka sejajar secara vertikal.
   - Rata kanan untuk kolom uang pada tabel.
4. **Motion & Aksesibilitas:**
   - Transisi interaktif: 120 sampai 150 ms (`ease-out`).
   - Satu momen animasi masuk: kartu status publik saat hasil ditampilkan (200 ms).
   - Wajib menghormati `@media (prefers-reduced-motion: reduce)` dengan mematikan seluruh animasi dan transisi.

---

## 4. Sumber Microcopy Bahasa Indonesia

Seluruh teks antarmuka wajib diambil dari `src/lib/copy.ts` (merujuk `DESAIN.md` bab 11):
- Judul publik: `"Cek status kas kelas"`
- Subjudul publik: `"Masukkan nama dan NIM sesuai data kampus."`
- Tombol cek: `"Cek status"`
- Label hasil lunas: `"Lunas. Semua iuran sampai minggu ini sudah terbayar."`
- Label hasil menunggak: `"Menunggak Rp 15.000. 3 minggu belum terbayar. Bayar ke bendahara, lalu cek lagi."`
- Error tidak ditemukan: `"Data tidak ditemukan. Periksa kembali nama dan NIM."`
- Error rate limit: `"Terlalu banyak percobaan. Coba lagi dalam 1 menit."`
- Judul login admin: `"Masuk sebagai bendahara"`
- Tombol aksi admin: `"Catat pembayaran"`, toast: `"Pembayaran tercatat."`
- Unduh laporan: menu `"Excel (.xlsx)"`, `"Word (.docx)"`, `"PDF (.pdf)"`, toast: `"Laporan diunduh."`
- Format uang: `Rp 5.000`, `Rp 250.000`, `Rp 12.450.000` (zona waktu Asia/Jakarta).
- **Hard Gate R-02:** Tanpa karakter em dash (tanda pisah panjang).

---

## 5. Rencana Transisi ke Fase B (Kode Next.js + Supabase)

Dengan selesainya Fase A (D0 sampai D6), tahapan implementasi kode berikutnya (Fase B) mengikuti urutan PRD bab 13 dan workflow bab 6:
- **Langkah 4a:** Token dan UI kit (`step-04a-ui-kit`) menyelaraskan `tokens.json` ke `globals.css` dan membuat komponen dasar UI.
- **Langkah 4b:** Halaman publik mock (`step-04b-public-ui`) merakit 5 state publik di 3 lebar.
- **Langkah 5:** Logika cek status publik terhubung ke Server Action Supabase (`step-05-public-check`).
- **Langkah 6:** Autentikasi bendahara dan proteksi route `/admin` (`step-06-admin-auth`).
- **Langkah 7:** Kelola data mahasiswa (`step-07-students`).
- **Langkah 8:** Catat pembayaran kas (`step-08-payments`).
- **Langkah 9:** Dashboard rekapitulasi mingguan, bulanan, tahunan (`step-09-dashboard`).
- **Langkah 10:** Ekspor laporan Excel, Word, PDF (`step-10-export`).
- **Langkah 11:** Daftar tunggakan dan pengaturan kas (`step-11-arrears`).
- **Langkah 12:** Hardening dan testing (`step-12-hardening`).
- **Langkah 13:** Rilis produksi v1.0.0 (`v1.0.0`).
