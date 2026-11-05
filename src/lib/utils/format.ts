const MONTHS_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const SHORT_MONTHS_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

/**
 * Format angka menjadi format mata uang Rupiah sesuai PRD: "Rp 5.000"
 */
export function formatRupiah(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.round(amount) : 0;
  const isNegative = safeAmount < 0;
  const formatted = Math.abs(safeAmount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${isNegative ? "- " : ""}Rp ${formatted}`;
}

/**
 * Ambil tanggal hari ini dalam format YYYY-MM-DD sesuai zona waktu Asia/Jakarta
 */
export function getJakartaTodayISO(now: Date = new Date()): string {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: process.env.APP_TIMEZONE || "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(now);
}

/**
 * Format tanggal YYYY-MM-DD menjadi "5 November 2026"
 */
export function formatDateID(dateStr: string): string {
  if (!dateStr) return "-";
  const clean = dateStr.slice(0, 10);
  const parts = clean.split("-").map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return dateStr;
  const [year, month, day] = parts;
  const monthName = MONTHS_ID[month - 1] ?? "";
  return `${day} ${monthName} ${year}`;
}

/**
 * Format tanggal singkat "5 Nov 2026"
 */
export function formatShortDateID(dateStr: string): string {
  if (!dateStr) return "-";
  const clean = dateStr.slice(0, 10);
  const parts = clean.split("-").map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return dateStr;
  const [year, month, day] = parts;
  const monthName = SHORT_MONTHS_ID[month - 1] ?? "";
  return `${day} ${monthName} ${year}`;
}

/**
 * Normalisasi nama mahasiswa: huruf kecil, hilangkan spasi berlebih
 */
export function normalizeStudentName(name: string): string {
  return name.trim().replace(/\s+/g, " ").toLowerCase();
}

