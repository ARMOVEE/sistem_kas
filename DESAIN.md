# DESAIN.md: Sistem Desain Kas Kelas Digitech

Dokumen ini adalah sumber kebenaran visual untuk coding agent (FigCraft di Figma dan kode Next.js). Baca seluruhnya sebelum membuat frame, komponen, atau halaman.

- Perilaku fitur: lihat PRD.
- Urutan kerja, commit, dan rollback: lihat `workflow.md`.
- Jika Figma dan kode berbeda tampilan, Figma menang untuk visual. Jika berbeda perilaku, PRD menang.

---

## 1. Arah desain

**Produk.** Web app kas kelas untuk mahasiswa Digitech University (Universitas Teknologi Digital, Bandung). Dua pengguna:

- Mahasiswa: tanpa login, mengisi nama dan NIM, melihat status Lunas atau Menunggak.
- Bendahara: login, mencatat pembayaran, membaca rekap mingguan, bulanan, tahunan, mengunduh laporan.

**Tugas utama layar**

- Mahasiswa tahu statusnya dalam kurang dari 10 detik, dari HP.
- Bendahara mencatat pembayaran dalam 3 langkah dan membaca rekap tanpa menghitung ulang.

**Gaya.** Minimalis dan tenang. Banyak ruang kosong, dua warna identitas Digitech (navy dominan, merah sebagai aksen kecil), angka rupiah sebagai pusat perhatian.

**Satu hal yang paling diingat.** Kartu status di halaman publik: besar, terbaca sekilas dari jarak lengan. Elemen lain sengaja diam supaya kartu ini menonjol.

**Prinsip**

1. Status dulu, hiasan nanti.
2. Dua warna identitas dengan porsi jelas: navy dominan (sekitar 90% elemen berwarna), merah hanya aksen kecil. Hijau, amber, dan merah error hanya muncul untuk makna status.
3. Ruang kosong dan perbedaan ukuran teks membentuk struktur, bukan garis dan kotak di mana-mana.
4. Angka uang selalu tabular dan rata kanan di tabel.
5. Desain mobile dulu (390 px), lalu tablet (768 px), lalu desktop (1280 px).

---

## 2. Warna

### Sumber warna

Warna diambil dengan mengambil sampel piksel dari berkas logo resmi Digitech yang diberikan user (lambang heksagon: atap merah, badan biru). Logo punya dua warna identitas:

| Bagian logo | Hex | Token |
|---|---|---|
| Biru tua (badan kiri, pilar) | `#012061` | brand.600 |
| Biru terang (sisi kanan badan) | `#2F5596` | brand.500 |
| Merah terang (atap kanan) | `#FE0002` | red.500 |
| Merah tua (atap kiri) | `#A40022` | red.700 |

Catatan berkas logo: PNG 399 x 501 px, berlatar putih (bukan transparan), hanya lambang tanpa tulisan. Minta user SVG atau PNG transparan sebelum logo dipakai di atas warna selain putih.

Jika logo resmi berubah, ubah hanya token `brand` dan `red` di `design/tokens.json`, lalu sinkronkan ulang. Semua komponen memakai token. Dilarang memakai hex mentah di komponen.

### Aturan dua warna

- **Navy dominan.** Tombol utama, link, item terpilih, seri grafik utama, dan angka penting.
- **Merah = aksen kecil**, kurang dari sekitar 5% area layar, dan **hanya** untuk tiga hal: (1) lambang logo, (2) penanda item navigasi aktif (bar 3 px), (3) garis penanda hari ini di grafik.
- **Merah brand dilarang** untuk teks, ikon status, pesan error, tombol hapus, atau latar. Merah dicadangkan untuk identitas supaya tidak tertukar dengan makna status.
- Status punya warna sendiri: Lunas hijau, Menunggak amber, error dan hapus merah `danger` (lebih redup dari merah brand).

### Palet inti

| Token | Hex | Pakai untuk |
|---|---|---|
| brand.600 (utama) | `#012061` | Tombol utama, link, item terpilih, seri grafik utama |
| brand.700 | `#011A4D` | Hover tombol utama, teks di atas brand.50 |
| brand.800 | `#01133A` | Pressed |
| brand.500 | `#2F5596` | Focus ring, ikon aktif, biru terang logo |
| brand.400 | `#5F83BE` | Seri grafik pembanding |
| brand.200 | `#B9CBE8` | Isi halus pada data (bukan grafik, kontras rendah) |
| brand.100 | `#DDE6F5` | Ring fokus input (3 px), tanda pilihan |
| brand.50 | `#F0F4FB` | Latar item terpilih, hover navigasi |
| red.500 | `#FE0002` | Aksen kecil: penanda navigasi aktif, garis hari ini |
| red.700 | `#A40022` | Hanya untuk lambang logo |
| neutral.0 | `#FFFFFF` | Kartu, input, dialog |
| neutral.25 | `#F7F9FC` | Latar halaman |
| neutral.100 | `#EEF1F6` | Isi halus (skeleton, tombol nonaktif) |
| neutral.200 | `#E1E6EE` | Border kartu dan pemisah |
| neutral.300 | `#C5CCD8` | Border tombol sekunder |
| neutral.400 | `#98A2B3` | Placeholder dan ikon nonaktif (bukan teks penting) |
| neutral.450 | `#858FA3` | Border input dan kontrol (kontras UI 3:1) |
| neutral.500 | `#667085` | Teks sekunder |
| neutral.700 | `#344054` | Teks isi tabel |
| neutral.900 | `#1A2233` | Teks utama |
| success.700 / .50 / .200 | `#067647` / `#ECFDF3` / `#ABEFC6` | Teks / latar / border status Lunas |
| warning.700 / .50 / .200 | `#B54708` / `#FFFAEB` / `#FEDF89` | Teks / latar / border status Menunggak |
| danger.700 / .50 / .200 | `#B42318` / `#FEF3F2` / `#FECDCA` | Teks / latar / border error dan hapus |

Informasi netral memakai brand.50 dan brand.700.

### Token semantik (dipakai komponen)

| Token | Nilai |
|---|---|
| surface.page | neutral.25 |
| surface.card | neutral.0 |
| surface.subtle | neutral.100 |
| border.default | neutral.200 |
| border.strong | neutral.450 |
| text.primary | neutral.900 |
| text.secondary | neutral.500 |
| text.inverse | neutral.0 |
| action.primary | brand.600 (hover brand.700, pressed brand.800) |
| action.focus | brand.500 |
| accent.mark | red.500 (dekoratif saja, lihat aturan dua warna) |
| selected.bg / selected.text | brand.50 / brand.700 |
| status.success.* | success.50 / .200 / .700 |
| status.warning.* | warning.50 / .200 / .700 |
| status.danger.* | danger.50 / .200 / .700 (error dan hapus, bukan status kas) |

### Kontras (dihitung, rumus WCAG)

| Pasangan | Rasio | Syarat |
|---|---|---|
| Putih di atas brand.600 | 15,2:1 | 4,5:1 lulus |
| Putih di atas brand.700 | 16,7:1 | lulus |
| brand.700 di atas brand.50 | 15,2:1 | lulus |
| brand.500 di atas putih (ring fokus, ikon) | 7,3:1 | 3:1 lulus |
| neutral.900 di atas neutral.25 | 15,1:1 | lulus |
| neutral.500 di atas putih | 5,0:1 | lulus |
| neutral.500 di atas neutral.25 | 4,7:1 | lulus |
| success.700 di atas success.50 | 5,4:1 | lulus |
| warning.700 di atas warning.50 | 5,2:1 | lulus |
| danger.700 di atas danger.50 | 6,1:1 | lulus |
| neutral.450 (border input) di atas putih | 3,3:1 | 3:1 untuk komponen UI, lulus |
| brand.400 (seri pembanding) di atas putih | 3,8:1 | 3:1 untuk grafik, lulus |
| red.500 di atas putih | 4,0:1 | cukup untuk penanda grafis, **tidak** untuk teks |
| neutral.400 di atas putih | 2,6:1 | **tidak boleh** untuk teks yang harus dibaca |
| brand.200 di atas putih | 1,6:1 | **tidak boleh** untuk grafik atau teks |

Jika token brand diganti, hitung ulang tabel ini sebelum merge.

### Warna grafik

- Seri utama: brand.600.
- Seri pembanding (periode lalu): brand.400. Jangan brand.200, terlalu pucat.
- Lunas lawan menunggak: success.700 dan warning.700, hanya jika keduanya muncul di grafik yang sama.
- Garis penanda hari ini: 1,5 px red.500.
- Dilarang palet pelangi. Grid grafik neutral.100, label sumbu neutral.500.

---

## 3. Tipografi

**Font tunggal: Plus Jakarta Sans** (Google Fonts). Dipilih karena bentuknya bersih, ramah untuk teks Bahasa Indonesia, dan terbaca di layar kecil. Muat lewat `next/font/google`.

```ts
import { Plus_Jakarta_Sans } from "next/font/google";

export const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});
```

Fallback: `ui-sans-serif, system-ui, sans-serif`.

**Angka uang.** Aktifkan `font-variant-numeric: tabular-nums` lewat kelas `.num`. Uji di browser bahwa angka 1 dan 8 sama lebar. Jika font tidak mendukung angka tabular, pakai Inter khusus untuk kelas `.num`.

### Skala

| Peran | Mobile | Desktop | Berat | Catatan |
|---|---|---|---|---|
| display | 32/40 | 44/52 | 700 | Judul status (Lunas, Menunggak). Letter-spacing -0,02em |
| h1 | 24/32 | 30/38 | 600 | Judul halaman |
| h2 | 20/28 | 22/30 | 600 | Judul seksi |
| h3 | 16/24 | 16/24 | 600 | Judul kartu |
| body | 16/24 | 16/24 | 400 | Minimal 16 px di input mobile (mencegah zoom iOS) |
| body-sm | 14/20 | 14/20 | 400 | Teks bantu, isi tabel |
| caption | 12/16 | 12/16 | 500 | Label kecil, sumbu grafik |
| numeric-lg | 28/36 | 36/44 | 700 | Angka di kartu ringkasan, tabular |

Aturan:

- Sentence case di semua teks. **Dilarang huruf kapital semua untuk label.**
- Hierarki dibuat lewat ukuran dan berat, bukan lewat warna acak.
- Panjang baris teks bacaan maksimal 65 karakter.
- Tidak ada label kecil di atas judul (eyebrow) kecuali berisi informasi nyata.

---

## 4. Spasi, radius, elevasi

**Spasi.** Basis 4 px. Skala: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64. Jarak antar seksi 32 (mobile) dan 48 (desktop). Padding kartu 16 (mobile) dan 24 (desktop).

**Radius.** Berbeda sesuai peran, bukan satu radius untuk semua.

| Token | Nilai | Dipakai untuk |
|---|---|---|
| radius.sm | 6 | Chip kecil, checkbox |
| radius.md | 10 | Tombol, input, item navigasi |
| radius.lg | 16 | Kartu, dialog, bottom sheet |
| radius.full | 999 | Badge status, segmented control |

**Elevasi.**

- Kartu di halaman: tanpa bayangan, cukup border 1 px `border.default`.
- Hanya elemen melayang (dialog, dropdown, toast, bottom sheet) yang boleh bayangan: `0 8px 24px rgba(1, 41, 112, 0.12)`.
- Dilarang gradien dan bayangan dekoratif.

---

## 5. Layout dan breakpoint

| Perangkat | Lebar kerja | Frame desain | Kolom | Margin | Gutter | Tailwind |
|---|---|---|---|---|---|---|
| Mobile | 360 sampai 639 | **390** | 4 | 16 | 16 | default |
| Tablet | 640 sampai 1023 | **768** | 8 | 32 | 24 | `sm`, `md` |
| Desktop | 1024 ke atas | **1280** | 12 | 48 | 24 | `lg`, `xl` |

- Halaman publik: konten maksimal 1120 px, dipusatkan.
- Admin desktop: sidebar 240 px, konten fluid dengan maksimal 1200 px.
- Target sentuh minimal 44 x 44 px.
- Rata teks: kiri. Pemusatan hanya untuk form publik dan status kosong.
- Tidak ada scroll horizontal di halaman. Tabel lebar berubah menjadi daftar di mobile (lihat bab 8).

---

## 6. Komponen

Setiap komponen dibuat di Figma dengan Auto Layout, variabel token, dan varian state. Nama komponen sama persis dengan nama file kode.

### Button

| Varian | Isi | Hover | Pressed |
|---|---|---|---|
| primary | latar brand.600, teks putih | brand.700 | brand.800 |
| secondary | latar putih, border neutral.300, teks neutral.900 | latar neutral.25 | neutral.100 |
| ghost | tanpa latar, teks brand.600 | brand.50 | brand.100 |
| destructive | latar danger.700, teks putih | gelapkan 8% | gelapkan 14% |

- Tinggi 48 (mobile) dan 40 (desktop), radius.md, teks 14/600.
- Fokus: ring 2 px brand.500, offset 2 px.
- Disabled: latar neutral.100, teks neutral.400.
- Loading: spinner menggantikan label, lebar tombol tetap.

### Input

- Tinggi 48 (mobile) dan 44 (desktop), border `border.strong`, radius.md, teks 16.
- Label selalu terlihat di atas input. Placeholder bukan pengganti label.
- Fokus: border brand.600 dan ring 3 px brand.100.
- Error: border danger.700, pesan di bawah dengan ikon, teks danger.700, 14 px.
- Teks bantu: 14 px, text.secondary.

### Badge status

Bentuk pill, ikon 16 px dan teks 14/600. Status tidak boleh hanya dibedakan lewat warna.

| Status | Latar | Border | Teks | Ikon |
|---|---|---|---|---|
| Lunas | success.50 | success.200 | success.700 | check-circle |
| Menunggak | warning.50 | warning.200 | warning.700 | alert-circle |

### Kartu status (halaman publik)

Komponen paling menonjol di seluruh aplikasi.

- Latar seluruh kartu memakai tint status (success.50 atau warning.50), border sesuai status, radius.lg.
- Atas: nama mahasiswa (h3) dan NIM (body-sm, text.secondary).
- Tengah: judul status `display` memakai teks status. Contoh: `Lunas` atau `Menunggak Rp 15.000`. Ikon 28 px di kiri judul.
- Bawah: tiga baris rincian (Total wajib, Sudah bayar, Tunggakan), label kiri dan angka kanan (tabular).
- Di bawah kartu: daftar 5 pembayaran terakhir (tanggal kiri, nominal kanan).
- Desktop: kartu dua kolom (status kiri, rincian kanan). Mobile: satu kolom.

### Kartu ringkasan (dashboard)

Latar putih, border neutral.200, radius.lg. Isi: angka `numeric-lg`, label `caption` text.secondary, perubahan dari periode lalu (opsional, teks kecil). Tanpa ikon dekoratif.

### Segmented control (Minggu, Bulan, Tahun)

Pill tinggi 40. Pilihan aktif: latar brand.600 dan teks putih. Tidak aktif: transparan, teks neutral.700. Di sampingnya tombol panah untuk pindah periode dan label periode (contoh: `3 sampai 9 Nov 2026`).

### Tabel data

- Header: latar neutral.25, teks 14/600 text.secondary, tinggi 44.
- Baris: tinggi 52, pemisah border.default, hover neutral.25, tanpa zebra.
- Kolom uang: rata kanan, tabular, berat 500.
- Mobile: tiap baris menjadi item daftar (nama dan nominal di baris pertama, tanggal dan catatan di baris kedua).

### Grafik batang pemasukan

- Seri utama brand.600, pembanding brand.400, radius atas batang 4. Garis penanda hari ini red.500 (1,5 px).
- Sumbu dan label neutral.500, 12 px. Grid neutral.100.
- Tooltip bergaya dialog kecil (putih, border, bayangan elevasi).
- Keadaan kosong: teks `Belum ada pembayaran di periode ini.` dan tombol `Catat pembayaran`.

### Navigasi admin

| Perangkat | Bentuk |
|---|---|
| Desktop | Sidebar 240 px, ikon dan label |
| Tablet | Rail 72 px, hanya ikon (label muncul sebagai tooltip) |
| Mobile | Bottom bar 4 item: Dashboard, Mahasiswa, Pembayaran, Lainnya (Tunggakan, Pengaturan, Keluar) |

Item aktif: latar selected.bg, teks selected.text, dan penanda bar 3 px red.500 di sisi kiri item (desktop dan tablet) atau di atas ikon (mobile). Item lain: neutral.700.

### Menu Unduh laporan

Tombol sekunder `Unduh laporan` dengan ikon download dan panah. Isi menu: `Excel (.xlsx)`, `Word (.docx)`, `PDF (.pdf)`, masing-masing dengan ikon format. Status loading per item. Toast `Laporan diunduh.` setelah selesai.

### Dialog, bottom sheet, toast

- Dialog: lebar 480, radius.lg, bayangan elevasi, tombol utama di kanan. Di mobile berubah menjadi bottom sheet dengan pegangan atas.
- Toast: pojok kanan bawah (desktop) atau atas (mobile), hilang otomatis 4 detik, bisa ditutup.
- Konfirmasi hapus memakai tombol destructive dan menyebut data yang dihapus.

### Skeleton dan state kosong

Skeleton memakai neutral.100 tanpa animasi berlebihan (pulse lembut 1,5 detik, dimatikan saat reduced motion). Setiap state kosong berisi satu kalimat penjelasan dan satu tombol aksi.

---

## 7. Layar, wireframe, penamaan frame

### Penamaan frame di Figma

Format: `Area/Layar/Perangkat-Lebar`. Contoh: `Public/Home/Mobile-390`, `Admin/Dashboard-Bulan/Desktop-1280`. Satu halaman Figma per area: `Foundations`, `Components`, `Public`, `Admin`.

### Daftar layar (masing-masing dibuat di 3 perangkat)

| Area | Layar |
|---|---|
| Public | Home (form), Hasil-Lunas, Hasil-Menunggak, Tidak-ditemukan, Terlalu-banyak-percobaan |
| Admin | Login, Dashboard-Minggu, Dashboard-Bulan, Dashboard-Tahun, Mahasiswa (daftar dan dialog tambah atau ubah), Pembayaran (daftar dan dialog catat), Tunggakan, Pengaturan, Menu-Unduh-Laporan |

Urutan pengerjaan: Public dulu, baru Admin.

### Wireframe: Public Home (mobile 390)

```text
+------------------------------+
| [logo Digitech]              |  header 56
|                              |
| Cek status kas kelas         |  h1
| Masukkan nama dan NIM        |  body-sm, text.secondary
| sesuai data kampus.          |
|                              |
| Nama lengkap                 |
| [__________________________] |
| NIM                          |
| [__________________________] |
|                              |
| [        Cek status        ] |  primary, lebar penuh
|                              |
| Data hanya dipakai untuk     |
| mencocokkan status kas.      |
+------------------------------+
```

### Wireframe: Hasil Menunggak (mobile 390)

```text
+------------------------------+
| < Cek lagi                   |
|                              |
| +--------------------------+ |
| | Rani Putri               | |  contoh data fiktif
| | NIM 10120001             | |
| |                          | |
| | (!) Menunggak Rp 15.000  | |  display, tint warning.50
| | 3 minggu belum terbayar  | |
| |                          | |
| | Total wajib    Rp 40.000 | |
| | Sudah bayar    Rp 25.000 | |
| | Tunggakan      Rp 15.000 | |
| +--------------------------+ |
|                              |
| Pembayaran terakhir          |
| 3 Nov 2026         Rp 5.000  |
| 27 Okt 2026        Rp 5.000  |
+------------------------------+
```

### Wireframe: Hasil (desktop 1280)

```text
+--------------------------------------------------------------+
| [logo Digitech]                                              |
|                                                              |
|            +----------------------------------------+        |
|            | Rani Putri                             |        |
|            | NIM 10120001                           |        |
|            |                                        |        |
|            | (!) Menunggak      | Total wajib  Rp 40.000      |
|            | Rp 15.000          | Sudah bayar  Rp 25.000      |
|            | 3 minggu belum     | Tunggakan    Rp 15.000      |
|            +----------------------------------------+        |
|            Pembayaran terakhir (5)                           |
+--------------------------------------------------------------+
```

### Wireframe: Admin Dashboard (desktop 1280)

```text
+-----------+--------------------------------------------------+
| [logo]    | Dashboard        (Minggu|Bulan|Tahun) [Unduh laporan v]
|           | <  3 sampai 9 Nov 2026  >                        |
| Dashboard |                                                  |
| Mahasiswa | [Pemasukan] [Transaksi] [Lunas] [Menunggak]      |
| Pembayaran| Rp 250.000   50         38      12               |
| Tunggakan |                                                  |
| Pengaturan| [ Grafik pemasukan per hari ] [ Transaksi terbaru]|
|           |                                                  |
| Keluar    |                                                  |
+-----------+--------------------------------------------------+
```

### Wireframe: Admin Dashboard (mobile 390)

```text
+------------------------------+
| Dashboard      [Unduh v]     |  app bar
| (Minggu | Bulan | Tahun)     |
| <   3 sampai 9 Nov 2026   >  |
| [Pemasukan ] [Transaksi ]    |  kartu 2 x 2
| [Lunas     ] [Menunggak ]    |
| [ Grafik pemasukan       ]   |
| Transaksi terbaru            |
| Rani P.   3 Nov     Rp 5.000 |
|                       (+)    |  tombol Catat pembayaran
+------------------------------+
| Dash | Mhs | Bayar | Lainnya |  bottom bar
+------------------------------+
```

---

## 8. Perilaku responsif

| Elemen | Mobile (di bawah 640) | Tablet (640 sampai 1023) | Desktop (1024 ke atas) |
|---|---|---|---|
| Halaman publik | Satu kolom, tombol lebar penuh | Satu kolom, lebar maksimal 560 | Hasil dua kolom |
| Navigasi admin | Bottom bar 4 item | Rail ikon 72 px | Sidebar 240 px |
| Kartu ringkasan | 2 x 2 | 4 x 1 | 4 x 1 |
| Grafik | Tinggi 220, sumbu minimal | Tinggi 280 | Tinggi 320, panel transaksi di samping |
| Tabel | Daftar item | Tabel 5 kolom | Tabel penuh, header lengket |
| Form pembayaran | Bottom sheet, satu kolom | Dialog 480 | Dialog 480 |
| Tombol aksi utama | Tombol melayang kanan bawah | Di app bar | Di app bar |
| Tipografi | Skala mobile | Skala desktop | Skala desktop |

---

## 9. Interaksi dan motion

- Hover dan fokus: transisi 120 sampai 150 ms, `ease-out`.
- **Satu momen animasi saja:** kartu status muncul setelah pengecekan (opasitas 0 ke 1, geser 8 px ke 0, 200 ms).
- Dilarang animasi masuk per seksi, efek parallax, dan hover mengangkat kartu.
- Hormati `prefers-reduced-motion`: matikan animasi dan ganti dengan perubahan instan.
- Loading: tombol berubah ke state loading, bukan spinner layar penuh.
- Aksi menghapus selalu lewat dialog konfirmasi.

---

## 10. Aksesibilitas

- Kontras teks minimal 4,5:1 dan komponen UI minimal 3:1 (lihat tabel bab 2).
- Fokus keyboard selalu terlihat (ring brand.500).
- Tag `<html lang="id">`.
- Setiap input punya `<label>`. Error dihubungkan lewat `aria-describedby` dan `role="alert"`.
- Status memakai ikon dan teks, bukan warna saja.
- Target sentuh minimal 44 x 44 px.
- Grafik punya ringkasan teks (contoh: `Total pemasukan minggu ini Rp 250.000`) dan tabel data yang bisa dibaca screen reader.
- Uji di zoom 200% dan lebar 320 px tanpa ada konten terpotong.

---

## 11. Microcopy (Bahasa Indonesia)

Aturan: sentence case, kata kerja aktif, tanpa tanda seru, tanpa emoji, error menyebut apa yang terjadi dan apa yang harus dilakukan. Aksi memakai nama yang sama di seluruh alur (tombol `Catat pembayaran` menghasilkan toast `Pembayaran tercatat.`).

| Konteks | Teks |
|---|---|
| Judul halaman publik | Cek status kas kelas |
| Subjudul | Masukkan nama dan NIM sesuai data kampus. |
| Label | Nama lengkap, NIM |
| Tombol | Cek status |
| Loading | Memeriksa data... |
| Hasil lunas | Lunas. Semua iuran sampai minggu ini sudah terbayar. |
| Hasil menunggak | Menunggak Rp 15.000. 3 minggu belum terbayar. Bayar ke bendahara, lalu cek lagi. |
| Tidak ditemukan | Data tidak ditemukan. Periksa kembali nama dan NIM. |
| Terlalu banyak percobaan | Terlalu banyak percobaan. Coba lagi dalam 1 menit. |
| Error umum | Gagal memuat data. Coba lagi. |
| Login admin | Masuk sebagai bendahara |
| Login gagal | Email atau kata sandi salah. |
| Catat pembayaran | Tombol: Catat pembayaran. Toast: Pembayaran tercatat. |
| Hapus pembayaran | Judul: Hapus pembayaran? Isi: Pembayaran Rp 5.000 atas nama Rani Putri akan dihapus dan tidak bisa dikembalikan. Tombol: Hapus, Batal. |
| Unduh laporan | Menu: Excel (.xlsx), Word (.docx), PDF (.pdf). Toast: Laporan diunduh. |
| Kosong (dashboard) | Belum ada pembayaran di periode ini. Tombol: Catat pembayaran |
| Kosong (tunggakan) | Tidak ada tunggakan. Semua mahasiswa aktif sudah lunas. |

**Format.** Uang: `Rp 5.000`. Tanggal: `6 November 2026` atau singkat `6 Nov 2026`. Periode: `3 sampai 9 Nov 2026`. Zona waktu Asia/Jakarta.

Simpan semua teks UI di `src/lib/copy.ts` agar mudah diubah.

---

## 12. Ikon dan aset

- Ikon: `lucide-react`, ukuran 20 px (16 px di badge), garis 1,75 px, warna mengikuti teks.
- Ikon yang dipakai: `CheckCircle2` (lunas), `AlertCircle` (menunggak), `Search`, `Download`, `Plus`, `LayoutDashboard`, `Users`, `Wallet`, `FileText`, `Settings`, `LogOut`, `ChevronLeft`, `ChevronRight`.
- Logo Digitech (lambang heksagon, tanpa tulisan): simpan di `public/brand/logo-mark.png` (atau `.svg` jika user memberikannya). Di header tampil setinggi 32 (mobile) dan 36 (desktop), di sebelah teks `Kas Kelas` (600, text.primary). Ruang bebas minimal 25% lebar lambang. Jangan diwarnai ulang, diputar, diregangkan, atau diberi efek.
- Berkas logo saat ini berlatar putih. Pakai hanya di atas putih atau neutral.25 sampai user memberikan versi transparan atau SVG. Favicon dan ikon aplikasi dibuat dari lambang yang sama setelah versi persegi tersedia.
- Tanpa ilustrasi dekoratif dan tanpa foto stok.

---

## 13. Design tokens

### `design/tokens.json` (format DTCG, untuk sinkron ke variabel Figma)

Jika FigCraft menolak format nilai dimensi (string `"4px"`), sesuaikan ke format yang diterima dan catat perubahannya di `design/handoff.md`.

```json
{
  "color": {
    "$type": "color",
    "brand": {
      "50":  { "$value": "#F0F4FB" },
      "100": { "$value": "#DDE6F5" },
      "200": { "$value": "#B9CBE8" },
      "400": { "$value": "#5F83BE" },
      "500": { "$value": "#2F5596", "$description": "Biru terang logo (sampel piksel)." },
      "600": { "$value": "#012061", "$description": "Biru tua logo (sampel piksel). Aksen utama." },
      "700": { "$value": "#011A4D" },
      "800": { "$value": "#01133A" }
    },
    "red": {
      "500": { "$value": "#FE0002", "$description": "Merah terang logo. Aksen kecil dan dekoratif saja, bukan untuk teks, status, atau error." },
      "700": { "$value": "#A40022", "$description": "Merah tua logo. Hanya untuk lambang." }
    },
    "neutral": {
      "0":   { "$value": "#FFFFFF" },
      "25":  { "$value": "#F7F9FC" },
      "100": { "$value": "#EEF1F6" },
      "200": { "$value": "#E1E6EE" },
      "300": { "$value": "#C5CCD8" },
      "400": { "$value": "#98A2B3" },
      "450": { "$value": "#858FA3" },
      "500": { "$value": "#667085" },
      "700": { "$value": "#344054" },
      "900": { "$value": "#1A2233" }
    },
    "success": {
      "50":  { "$value": "#ECFDF3" },
      "200": { "$value": "#ABEFC6" },
      "700": { "$value": "#067647" }
    },
    "warning": {
      "50":  { "$value": "#FFFAEB" },
      "200": { "$value": "#FEDF89" },
      "700": { "$value": "#B54708" }
    },
    "danger": {
      "50":  { "$value": "#FEF3F2" },
      "200": { "$value": "#FECDCA" },
      "700": { "$value": "#B42318" }
    },
    "surface": {
      "page":   { "$value": "{color.neutral.25}" },
      "card":   { "$value": "{color.neutral.0}" },
      "subtle": { "$value": "{color.neutral.100}" }
    },
    "border": {
      "default": { "$value": "{color.neutral.200}" },
      "strong":  { "$value": "{color.neutral.450}" }
    },
    "text": {
      "primary":   { "$value": "{color.neutral.900}" },
      "secondary": { "$value": "{color.neutral.500}" },
      "inverse":   { "$value": "{color.neutral.0}" }
    },
    "action": {
      "primary": { "$value": "{color.brand.600}" },
      "hover":   { "$value": "{color.brand.700}" },
      "pressed": { "$value": "{color.brand.800}" },
      "focus":   { "$value": "{color.brand.500}" }
    },
    "accent": {
      "mark": { "$value": "{color.red.500}" }
    }
  },
  "space": {
    "$type": "dimension",
    "1": { "$value": "4px" },
    "2": { "$value": "8px" },
    "3": { "$value": "12px" },
    "4": { "$value": "16px" },
    "5": { "$value": "20px" },
    "6": { "$value": "24px" },
    "8": { "$value": "32px" },
    "10": { "$value": "40px" },
    "12": { "$value": "48px" },
    "16": { "$value": "64px" }
  },
  "radius": {
    "$type": "dimension",
    "sm":   { "$value": "6px" },
    "md":   { "$value": "10px" },
    "lg":   { "$value": "16px" },
    "full": { "$value": "999px" }
  },
  "font": {
    "family": { "$type": "fontFamily", "sans": { "$value": "Plus Jakarta Sans" } },
    "weight": {
      "$type": "fontWeight",
      "regular":  { "$value": 400 },
      "medium":   { "$value": 500 },
      "semibold": { "$value": 600 },
      "bold":     { "$value": 700 }
    }
  }
}
```

### `src/app/globals.css` (Tailwind v4, bawaan `create-next-app` terbaru)

Jika proyek memakai Tailwind v3, pindahkan nilai yang sama ke `tailwind.config.ts`.

```css
@import "tailwindcss";

@theme {
  --font-sans: var(--font-jakarta), ui-sans-serif, system-ui, sans-serif;

  --color-brand-50: #f0f4fb;
  --color-brand-100: #dde6f5;
  --color-brand-200: #b9cbe8;
  --color-brand-400: #5f83be;
  --color-brand-500: #2f5596;
  --color-brand-600: #012061;
  --color-brand-700: #011a4d;
  --color-brand-800: #01133a;

  --color-red-500: #fe0002;
  --color-red-700: #a40022;

  --color-neutral-0: #ffffff;
  --color-neutral-25: #f7f9fc;
  --color-neutral-100: #eef1f6;
  --color-neutral-200: #e1e6ee;
  --color-neutral-300: #c5ccd8;
  --color-neutral-400: #98a2b3;
  --color-neutral-450: #858fa3;
  --color-neutral-500: #667085;
  --color-neutral-700: #344054;
  --color-neutral-900: #1a2233;

  --color-success-50: #ecfdf3;
  --color-success-200: #abefc6;
  --color-success-700: #067647;
  --color-warning-50: #fffaeb;
  --color-warning-200: #fedf89;
  --color-warning-700: #b54708;
  --color-danger-50: #fef3f2;
  --color-danger-200: #fecdca;
  --color-danger-700: #b42318;

  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 16px;
}

body {
  background: var(--color-neutral-25);
  color: var(--color-neutral-900);
}

.num {
  font-variant-numeric: tabular-nums;
}

@media (prefers-reduced-motion: reduce) {
  * {
    animation: none !important;
    transition: none !important;
  }
}
```

---

## 14. Hindari

- Gradien, bayangan di setiap kartu, atau semua elemen berradius sama.
- Huruf kapital semua, label kecil di atas judul, penomoran 01 / 02 / 03 yang bukan urutan sungguhan.
- Menekankan satu kata di judul dengan warna atau cetak miring.
- Memakai merah brand (red.500, red.700) untuk teks, ikon status, error, tombol hapus, atau latar, atau menaikkan porsinya di atas sekitar 5% layar. Hijau dan amber hanya untuk status.
- Grafik pelangi atau grafik 3D.
- Emoji di antarmuka, ilustrasi stok, dan ikon dekoratif tanpa fungsi.
- Placeholder sebagai pengganti label.
- Memusatkan semua teks. Rata kiri adalah default.
- Hex mentah di komponen. Selalu pakai token.
- Mengubah, mewarnai ulang, atau menggambar ulang logo Digitech.

---

## 15. Checklist QA desain

Agent mencentang sebelum menutup langkah desain atau UI:

- [ ] Semua warna, spasi, radius, dan font terikat ke token (tidak ada nilai mentah).
- [ ] Setiap layar ada di 3 perangkat (390, 768, 1280) dan tidak ada scroll horizontal.
- [ ] Kontras sesuai tabel bab 2 (hitung ulang jika warna berubah).
- [ ] Fokus keyboard terlihat di semua kontrol.
- [ ] Status Lunas dan Menunggak memakai ikon dan teks.
- [ ] Angka uang tabular dan rata kanan di tabel.
- [ ] State lengkap: default, hover, fokus, disabled, loading, error, kosong.
- [ ] Teks UI sesuai bab 11 dan berasal dari `copy.ts`.
- [ ] Hanya satu momen animasi (kartu status) dan `prefers-reduced-motion` dihormati.
- [ ] Merah brand hanya muncul di logo, penanda navigasi aktif, dan garis hari ini di grafik.
- [ ] Tidak ada pola dari bab 14.
