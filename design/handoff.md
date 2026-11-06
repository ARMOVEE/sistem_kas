# Handoff Desain Kas Kelas Digitech

Dokumen ini mencatat sinkronisasi token, struktur desain FigCraft, dan pemetaan ke kode Next.js (akan dilengkapi penuh pada Langkah D6).

## Catatan Format Token (Langkah D1)

1. **Nilai Dimensi (`space` dan `radius`):**
   - Di `design/tokens.json` (format DTCG), nilai dimensi ditulis sebagai string dengan satuan piksel (contoh: `"4px"`, `"10px"`, `"999px"`).
   - Di variabel FigCraft (koleksi `Space` dan `Radius`, mode `Light`), properti tata letak (`gap`, `paddingHorizontal`, `paddingVertical`, `cornerRadius`, `width`, `height`) mewajibkan variabel bertipe `number` tanpa satuan string. Oleh karena itu, nilai disinkronkan sebagai angka numerik murni (`4`, `8`, `12`, `16`, `20`, `24`, `32`, `40`, `48`, `64` untuk `Space`; `6`, `10`, `16`, `999` untuk `Radius`).
2. **Penamaan Hirarki dan Alias Variabel:**
   - Di `design/tokens.json`, pengelompokan memakai objek bersarang dan sintaks referensi kurung kurawal bertitik (contoh: `"{color.neutral.25}"`).
   - Di variabel FigCraft, pengelompokan di dalam koleksi `Color` dan `Font` memakai pemisah garis miring `/` (contoh: `brand/600`, `neutral/25`, `surface/page` dengan alias ke `neutral/25`).
3. **Hasil Diff D1:**
   - Seluruh **61 token** (`42` di koleksi `Color` termasuk `13` alias semantik, `10` di koleksi `Space`, `4` di koleksi `Radius`, dan `5` di koleksi `Font`) telah diperiksa dan memiliki **0 selisih** (`Diffs: 0`).
