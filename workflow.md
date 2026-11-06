# workflow.md: Alur Kerja Coding Agent (Kas Kelas Digitech)

Dokumen ini mengatur **urutan kerja**: desain dulu di Figma lewat FigCraft, lalu kode Next.js, satu langkah per waktu, setiap langkah punya commit dan tag supaya bisa dikembalikan.

Rujukan lain:

- Fitur dan perilaku: PRD Website Kas Kelas (bab 6, 9, 10, 13).
- Visual, token, komponen, microcopy: `DESAIN.md`.
- Jika instruksi bertabrakan, urutannya: perintah terbaru dari user, lalu `workflow.md` untuk proses, `DESAIN.md` untuk tampilan, PRD untuk fitur.

---

## 1. Aturan emas

1. **Satu langkah, satu waktu.** Selesaikan langkah, laporkan, lalu berhenti dan tunggu user menulis `lanjut`. Jangan mengerjakan langkah berikutnya sendiri.
2. **Satu langkah = satu branch + commit kecil + satu tag.** Tanpa tag, langkah dianggap belum selesai.
3. **Jangan lanjut jika build merah.** `lint`, `typecheck`, dan `build` harus hijau sebelum merge.
4. **Rahasia tidak pernah masuk Git.** `SUPABASE_SERVICE_ROLE_KEY` hanya dipakai di server dan tidak boleh berawalan `NEXT_PUBLIC_`.
5. **Tetap di cakupan langkah.** Jangan mengubah file di luar tujuan langkah. Temuan di luar cakupan ditulis di laporan, bukan diperbaiki diam-diam.
6. **Jangan menebak aset identitas.** Logo dan dua warna Digitech (navy dan merah) sudah ditetapkan di `DESAIN.md` bab 2, diambil dari logo resmi. Pakai apa adanya. Jika butuh versi logo lain (SVG, transparan), minta ke user.
7. **Jangan edit migration lama.** Perubahan database selalu file migration baru.
8. **Tanya jika ambigu**, terutama soal nominal kas, tanggal mulai kas, nama kelas, dan hak akses.

---

## 2. Persiapan sebelum mulai

Agent memeriksa daftar ini dan meminta user melengkapi yang kurang.

- [ ] Node.js versi LTS terbaru, `git`, dan akun GitHub dengan repo kosong `kas-kelas`.
- [ ] Proyek Supabase sudah dibuat (URL dan anon key siap, service role key disimpan user, tidak ditempel di chat).
- [ ] Figma Desktop terpasang, file Figma kosong bernama `Kas Kelas Digitech`.
- [ ] FigCraft terpasang dan terhubung (bab 3).
- [x] Logo Digitech resmi sudah diterima (PNG berlatar putih, hanya lambang). Minta SVG atau PNG transparan jika ada.
- [ ] Jawaban untuk pertanyaan terbuka PRD: nominal kas per minggu, tanggal mulai, nama kelas.

---

## 3. Menyiapkan FigCraft

Ada dua proyek berbeda bernama FigCraft. Workflow ini ditulis untuk **FigCraft sebagai plugin Figma + server MCP**, yang membuat dan memeriksa desain lewat bahasa natural dan bisa menyinkronkan token DTCG ke variabel Figma. Jika yang dipakai adalah FigCraft editor desain berbasis Rust, langkah D0 dan D5 disesuaikan dengan daftar tool yang tersedia.

Pemasangan dari sumber (versi plugin belum ada di npm atau komunitas Figma saat dokumen ini ditulis, cek ulang di repo):

```bash
git clone https://github.com/DivikWu/figcraft.git
cd figcraft
npm install
npm run build
```

Di Figma Desktop: `Plugins` > `Development` > `Import plugin from manifest`, lalu pilih `manifest.json` dari repo hasil clone.

Konfigurasi MCP di IDE atau agent (ganti `cwd` dengan path absolut hasil clone):

```json
{
  "mcpServers": {
    "figcraft": {
      "command": "node",
      "args": ["dist/mcp-server/index.js"],
      "cwd": "/path/absolut/ke/figcraft"
    }
  }
}
```

Buka plugin FigCraft di Figma. Plugin dan server MCP tersambung otomatis lewat relay lokal, dan plugin menampilkan status koneksi.

**Aturan agent:** sebelum D1, tampilkan daftar tool MCP yang tersedia dan catat nama tool untuk lima tugas: buat frame, ubah node, sinkron token atau variabel, lint desain, ekspor gambar. Jangan menebak nama tool.

---

## 4. Peta fase

| Fase | Isi | Tag |
|---|---|---|
| A. Desain | D0 sampai D6 di Figma lewat FigCraft | `design-D0` sampai `design-D6` |
| B. Kode | Langkah 0 sampai 13 di Next.js + Supabase | `step-XX-nama`, rilis `v1.0.0` |

Fase A selesai dan disetujui user sebelum Langkah 4a dimulai. Langkah 0 sampai 3 (setup proyek dan database) boleh berjalan paralel dengan Fase A bila user meminta.

---

## 5. Fase A: Desain di Figma (FigCraft)

Semua berkas desain yang masuk repo ada di folder `design/`: `tokens.json`, `handoff.md`, `screens/`.

| Langkah | Tujuan | Pekerjaan | Selesai jika | Commit dan tag |
|---|---|---|---|---|
| D0 | Koneksi | Cek koneksi plugin, daftar tool, buat 4 halaman Figma: `Foundations`, `Components`, `Public`, `Admin` | Agent bisa membuat dan membaca satu frame uji, lalu menghapusnya | `chore(design): verify figcraft connection` / `design-D0` |
| D1 | Token | Simpan `design/tokens.json` dari `DESAIN.md` bab 13, sinkronkan ke variabel Figma (warna, spasi, radius), jalankan diff untuk memastikan sama | Variabel di Figma sama dengan `tokens.json`, tidak ada selisih | `feat(design): add design tokens` / `design-D1` |
| D2 | Komponen | Buat komponen bab 6: Button, Input, Badge status, Kartu status, Kartu ringkasan, Segmented control, Tabel (baris), Navigasi (3 bentuk), Dialog, Toast, Skeleton. Semua dengan Auto Layout, variabel token, dan varian state | Tiap komponen punya state lengkap dan tidak memakai nilai mentah | `feat(design): add base components` / `design-D2` |
| D3 | Layar publik | Buat 5 layar Public bab 7 di tiga lebar (390, 768, 1280), pakai komponen D2 dan teks bab 11 | 15 frame ada, nama frame sesuai `Area/Layar/Perangkat-Lebar` | `feat(design): add public screens` / `design-D3` |
| D4 | Layar admin | Buat layar Admin bab 7 di tiga lebar, urutan: Login, Dashboard (Minggu, Bulan, Tahun), Mahasiswa, Pembayaran, Tunggakan, Pengaturan, Menu Unduh Laporan | Semua layar lengkap di 3 lebar | `feat(design): add admin screens` / `design-D4` |
| D5 | Lint dan perbaikan | Jalankan lint desain di setiap halaman (ikatan token, auto layout, penamaan, kontras), perbaiki temuan, catat sisa | Laporan lint nol temuan atau sisa yang dijelaskan | `fix(design): resolve lint findings` / `design-D5` |
| D6 | Handoff | Ekspor gambar layar ke `design/screens/`, tulis `design/handoff.md` (daftar frame, peta komponen Figma ke file kode, catatan beda format token) | User menyetujui desain | `docs(design): add handoff` / `design-D6` |

**Aturan Fase A**

- Tiap layar dibuat dari komponen D2, bukan digambar ulang.
- Satu layar dikerjakan lalu diperiksa (ekspor gambar dan lihat hasilnya) sebelum layar berikutnya.
- Jika desain ternyata melanggar `DESAIN.md` bab 14 atau checklist bab 15, perbaiki sebelum lapor.
- Tampilkan ke user maksimal 3 gambar layar per laporan (mobile, tablet, desktop dari satu layar).

---

## 6. Fase B: Kode (Next.js + Supabase)

Urutan mengikuti PRD bab 13. Langkah 4 dipecah dua agar token dan komponen dasar terpisah dari halaman.

| Langkah | Nama | Tag | Pesan commit utama | Env baru | Selesai jika |
|---|---|---|---|---|---|
| 0 | Init proyek | `step-00-init` | `chore: init next.js project` | - | `npm run dev` dan `npm run build` berhasil |
| 1 | Struktur folder | `step-01-structure` | `chore: setup folder structure and env template` | `APP_TIMEZONE` | `.env.local` tidak muncul di `git status` |
| 2 | Koneksi Supabase | `step-02-supabase` | `feat: add supabase client helpers` | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Halaman uji berhasil memanggil Supabase (lalu dihapus) |
| 3 | Skema database | `step-03-database` | `feat(db): add initial schema, rls policies, and seed` | - | Anon key ditolak membaca `students` |
| 4a | Token dan UI kit | `step-04a-ui-kit` | `feat(ui): add design tokens and base components` | - | Komponen sama dengan Figma D2 di 3 lebar |
| 4b | Halaman publik (dummy) | `step-04b-public-ui` | `feat(ui): add public status check page with mock data` | - | Semua state tampil benar di 390, 768, 1280 |
| 5 | Logika cek status | `step-05-public-check` | `feat: connect status check to supabase` | `SUPABASE_SERVICE_ROLE_KEY` | Data seed memberi Lunas dan Menunggak benar |
| 6 | Auth admin | `step-06-admin-auth` | `feat(auth): add admin login and route protection` | - | `/admin` tanpa login dialihkan, non-admin ditolak |
| 7 | Kelola mahasiswa | `step-07-students` | `feat(admin): add student management` | - | Tambah, ubah, nonaktifkan berjalan, NIM unik |
| 8 | Catat pembayaran | `step-08-payments` | `feat(admin): add payment recording` | - | Pembayaran baru langsung mengubah status publik |
| 9 | Dashboard rekap | `step-09-dashboard` | `feat(dashboard): add weekly, monthly, yearly recap` | - | Total sama dengan hitungan manual data seed |
| 10 | Ekspor laporan | `step-10-export` | `feat(report): export recap to excel, word, and pdf` | - | Tiga file terbuka normal, total sama dengan dashboard |
| 11 | Tunggakan dan pengaturan | `step-11-arrears` | `feat(admin): add arrears list, csv export, and kas settings` | - | Daftar tunggakan benar, pengaturan tersimpan |
| 12 | Hardening | `step-12-hardening` | `test: add tests and security hardening` | - | Test lulus, RLS ditinjau, Lighthouse mobile baik |
| 13 | Deploy dan rilis | `v1.0.0` | `chore: release v1.0.0` | Env yang sama di Vercel | Smoke test URL produksi lulus |

**Aturan desain ke kode**

- Mulai Langkah 4a dengan menyalin `design/tokens.json` ke `globals.css` (`DESAIN.md` bab 13) dan memuat font lewat `next/font`.
- Nama komponen kode sama dengan nama komponen Figma (contoh: `Button`, `StatusBadge`, `StatusCard`, `SummaryCard`).
- Dilarang hex mentah, ukuran piksel acak, dan radius acak di komponen. Pakai token Tailwind dari `@theme`.
- Simpan logo di `public/brand/logo-mark.png`, tampilkan lewat `next/image` setinggi 32 px di header bersama teks `Kas Kelas`. Merah brand hanya untuk logo, penanda navigasi aktif, dan garis hari ini di grafik (lihat `DESAIN.md` bab 2).
- Semua teks UI diambil dari `src/lib/copy.ts` (sumber: `DESAIN.md` bab 11).
- Setelah selesai tiap halaman, bandingkan dengan gambar di `design/screens/` pada 390, 768, 1280 px. Perbedaan dilaporkan atau diperbaiki.

**Aturan kode**

- TypeScript `strict`, tanpa `any`.
- Server Components secara default. `"use client"` hanya untuk bagian interaktif.
- Input divalidasi di server dengan `zod`. Query selalu berparameter.
- Cek status publik hanya lewat Server Action yang memakai service role dan mengembalikan data satu mahasiswa saja.
- Struktur folder mengikuti PRD bab 9. File baru di luar struktur dijelaskan di laporan.

---

## 7. Siklus kerja tiap langkah

Berlaku untuk D0 sampai D6 dan Langkah 0 sampai 13.

1. **Baca.** PRD bagian terkait, `DESAIN.md`, dan pastikan `git status` bersih serta berada di `main` yang terbaru.
2. **Rencana singkat.** Maksimal 10 baris: apa yang dibuat, file yang disentuh, risiko. Untuk langkah berisiko (database, auth, deploy), tunggu persetujuan user.
3. **Buat branch.**
   ```bash
   git switch main && git pull
   git switch -c step/05-public-check
   ```
4. **Kerjakan kecil-kecil.** Commit per unit logis dengan format Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `test:`).
5. **Verifikasi.**
   ```bash
   npm run lint
   npx tsc --noEmit
   npm run build
   npm test --if-present
   ```
   Lalu cek manual di lebar 390, 768, 1280 px (untuk langkah UI).
6. **Tinjau diff.**
   ```bash
   git diff main --stat
   git grep -n "SUPABASE_SERVICE_ROLE_KEY" -- ':!.env.example'
   ```
   Hasil `git grep` hanya boleh berisi file server. Tidak ada `.env.local` atau kunci di diff.
7. **Merge dan beri tag.**
   ```bash
   git switch main
   git merge --no-ff step/05-public-check
   git tag -a step-05-public-check -m "Langkah 5: cek status terhubung ke Supabase"
   git push origin main --follow-tags
   ```
8. **Laporan ke user** (format bab 10), lalu berhenti dan tunggu `lanjut`.

---

## 8. Environment dan rahasia

| Variabel | Mulai | Di mana | Catatan |
|---|---|---|---|
| `APP_TIMEZONE` | Langkah 1 | `.env.local`, Vercel | Isi `Asia/Jakarta` |
| `NEXT_PUBLIC_SUPABASE_URL` | Langkah 2 | `.env.local`, Vercel | Aman dibaca browser |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Langkah 2 | `.env.local`, Vercel | Aman dibaca browser, dilindungi RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | Langkah 5 | `.env.local`, Vercel | **Rahasia.** Hanya server |

Aturan:

- `.env.local` masuk `.gitignore`. `.env.example` di-commit berisi nama variabel tanpa nilai.
- Jangan menempelkan kunci rahasia di chat, laporan, atau commit message.
- Jika kunci terlanjur bocor: hentikan kerja, beri tahu user, minta user mengganti (rotate) kunci di Supabase, lalu perbarui `.env.local` dan Vercel.
- Setiap langkah yang menambah env wajib memperbarui `.env.example` di commit yang sama.

---

## 9. Rollback

Titik aman = tag. Jangan memakai perintah yang menghapus riwayat tanpa izin user.

| Situasi | Perintah |
|---|---|
| Lihat titik aman | `git tag` |
| Lihat kondisi di langkah tertentu (aman, hanya melihat) | `git checkout step-05-public-check` |
| Kembali ke cabang utama | `git switch main` |
| Batalkan satu commit bermasalah, riwayat tetap | `git revert <hash>` |
| Kembalikan branch ke langkah tertentu (menghapus perubahan sesudahnya, **minta izin user dulu**) | `git reset --hard step-05-public-check` |
| Buang perubahan yang belum di-commit | `git restore .` (minta izin user dulu) |

**Memilih cara pemulihan**

- Masalah kecil dan penyebabnya jelas: perbaiki ke depan dengan commit `fix:`.
- Masalah luas atau penyebab belum jelas: `git revert` atau kembali ke tag terakhir yang hijau.
- Sebelum `reset --hard`, buat cadangan: `git branch backup/sebelum-reset`.

**Database**

- Setiap migration punya file pembatalan (contoh `0002_down.sql`).
- Ekspor atau backup data sebelum migration yang mengubah atau menghapus kolom.
- Jangan menjalankan migration ke database produksi tanpa persetujuan user.

---

## 10. Format laporan akhir langkah

Singkat dan sama setiap kali:

```text
Langkah <kode>: <nama> selesai.

Dibuat
- <3 sampai 5 poin hasil, bukan daftar file>

Cara cek
- <langkah yang bisa dilakukan user, termasuk URL lokal>

Env
- <variabel baru, atau: tidak ada>

Titik aman
- Tag: <nama-tag> (kembali dengan: git checkout <nama-tag>)

Catatan
- <temuan di luar cakupan, keputusan yang perlu user, atau: tidak ada>

Ketik "lanjut" untuk Langkah <berikutnya>.
```

---

## 11. Definition of Done

**Per langkah**

- [ ] Tujuan langkah tercapai dan kriteria "Selesai jika" terpenuhi.
- [ ] `lint`, `typecheck`, `build` hijau (dan test jika ada).
- [ ] Tidak ada rahasia di diff, `.env.example` diperbarui bila perlu.
- [ ] Untuk langkah UI: sesuai Figma di 390, 768, 1280 px dan checklist `DESAIN.md` bab 15.
- [ ] Merge ke `main`, tag dibuat dan di-push.
- [ ] Laporan akhir langkah dikirim.

**Proyek**

- [ ] Mahasiswa bisa cek status dengan nama dan NIM tanpa login.
- [ ] Hanya admin bendahara yang bisa membuka `/admin`.
- [ ] Dashboard menampilkan rekap minggu, bulan, tahun dan angkanya sama dengan data.
- [ ] Laporan bisa diunduh sebagai Excel, Word, dan PDF.
- [ ] Tampilan rapi di mobile, tablet, dan desktop.
- [ ] Tag `v1.0.0` ada dan URL produksi lulus smoke test.

---

## 12. Pertanyaan yang harus diajukan ke user (jangan ditebak)

1. SVG atau PNG transparan untuk logo (berkas saat ini berlatar putih), dan konfirmasi bahwa warna hasil sampel logo (navy `#012061`, biru `#2F5596`, merah `#FE0002` dan `#A40022`) sudah final.
2. Nominal kas per minggu dan tanggal mulai kas.
3. Nama kelas dan angkatan yang tampil di header dan laporan.
4. Format NIM (jumlah digit) untuk validasi.
5. Apakah pengeluaran kas perlu masuk versi 1.0 (default: tidak, fase 2).
6. Email akun bendahara untuk dimasukkan ke tabel `admins`.

---

## 13. Prompt awal untuk coding agent

Tempel ini sebagai pesan pertama ke agent:

```text
Kamu adalah coding agent untuk proyek Kas Kelas Digitech.

Baca tiga dokumen ini sampai habis sebelum bertindak:
1. PRD Website Kas Kelas (fitur dan perilaku)
2. DESAIN.md (visual, token, komponen, microcopy)
3. workflow.md (urutan kerja, commit, tag, rollback)

Aturan utama:
- Kerjakan satu langkah per waktu, mulai dari D0 (Fase A).
- Setiap langkah: branch sendiri, commit kecil, lulus lint, typecheck, build, lalu merge dan beri tag.
- Pakai logo di public/brand/ dan warna dari DESAIN.md bab 2 apa adanya. Jika butuh versi logo lain, tanyakan padaku.
- Jangan pernah memasukkan rahasia ke Git atau chat.
- Setelah selesai satu langkah, kirim laporan sesuai format bab 10 lalu berhenti dan tunggu aku menulis "lanjut".

Mulai dengan bab 2 workflow.md (persiapan): periksa daftarnya dan tanyakan apa yang kurang.
```
