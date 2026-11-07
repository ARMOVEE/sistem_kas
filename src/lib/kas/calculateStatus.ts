import { KasSettings, Payment, Student, StudentStatusResult } from "@/types";
import { getJakartaTodayISO } from "@/lib/utils/format";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function parseISODateUTC(dateStr: string): number {
  const clean = dateStr.slice(0, 10);
  const [y, m, d] = clean.split("-").map(Number);
  return Date.UTC(y, (m || 1) - 1, d || 1);
}

/**
 * Hitung jumlah bulan kas berjalan berdasarkan bulan kalender sejak tanggal mulai:
 * Jika hari_ini < tanggal_mulai, maka bulan_berjalan = 0.
 * Bulan pertama (mis. November 2026) = 1, Desember 2026 = 2, dst.
 */
export function calculateElapsedMonths(
  startDateISO: string,
  todayISO: string = getJakartaTodayISO()
): number {
  const startUtc = parseISODateUTC(startDateISO);
  const todayUtc = parseISODateUTC(todayISO);

  if (todayUtc < startUtc) {
    return 0;
  }

  const [sYear, sMonth] = startDateISO.slice(0, 10).split("-").map(Number);
  const [tYear, tMonth] = todayISO.slice(0, 10).split("-").map(Number);
  const diffMonths = (tYear - sYear) * 12 + (tMonth - sMonth);
  return Math.max(1, diffMonths + 1);
}

/**
 * Hitung jumlah minggu berjalan berdasarkan rumus PRD Bab 6.1:
 * minggu_berjalan = floor((hari_ini - tanggal_mulai) / 7) + 1   (minimal 0)
 * Jika hari_ini < tanggal_mulai, maka minggu_berjalan = 0.
 */
export function calculateElapsedWeeks(
  startDateISO: string,
  todayISO: string = getJakartaTodayISO()
): number {
  const startUtc = parseISODateUTC(startDateISO);
  const todayUtc = parseISODateUTC(todayISO);
  const diffDays = Math.floor((todayUtc - startUtc) / MS_PER_DAY);

  if (diffDays < 0) {
    return 0;
  }

  return Math.floor(diffDays / 7) + 1;
}

/**
 * Hitung status kas seorang mahasiswa (nominal kas Rp 10.000 per bulan)
 */
export function calculateStatus(params: {
  student: Student;
  payments: Payment[];
  settings: Pick<KasSettings, "weekly_amount" | "start_date">;
  todayISO?: string;
}): StudentStatusResult {
  const { student, payments, settings } = params;
  const todayISO = params.todayISO ?? getJakartaTodayISO();
  const weeklyAmount = Math.max(1, Math.round(settings.weekly_amount));

  const elapsedWeeks = student.is_active
    ? calculateElapsedMonths(settings.start_date, todayISO)
    : 0;

  const totalRequired = student.is_active ? elapsedWeeks * weeklyAmount : 0;
  const totalPaid = payments.reduce(
    (sum, p) => sum + (Number.isFinite(p.amount) ? p.amount : 0),
    0
  );

  const arrearsAmount = student.is_active
    ? Math.max(totalRequired - totalPaid, 0)
    : 0;

  const unpaidWeeks =
    arrearsAmount > 0 ? Math.ceil(arrearsAmount / weeklyAmount) : 0;

  const advanceAmount =
    totalPaid > totalRequired ? totalPaid - totalRequired : 0;

  const advanceWeeks =
    advanceAmount > 0 ? Math.floor(advanceAmount / weeklyAmount) : 0;

  const status: "LUNAS" | "MENUNGGAK" =
    arrearsAmount === 0 ? "LUNAS" : "MENUNGGAK";

  const sortedPayments = [...payments].sort((a, b) => {
    if (a.paid_at !== b.paid_at) return b.paid_at.localeCompare(a.paid_at);
    return (b.created_at || "").localeCompare(a.created_at || "");
  });

  const recentPayments = sortedPayments.slice(0, 5).map((p) => ({
    id: p.id,
    amount: p.amount,
    paid_at: p.paid_at,
    note: p.note,
  }));

  return {
    studentId: student.id,
    nim: student.nim,
    fullName: student.full_name,
    isActive: student.is_active,
    status,
    elapsedWeeks,
    weeklyAmount,
    startDate: settings.start_date,
    totalRequired,
    totalPaid,
    arrearsAmount,
    unpaidWeeks,
    advanceAmount,
    advanceWeeks,
    recentPayments,
  };
}

