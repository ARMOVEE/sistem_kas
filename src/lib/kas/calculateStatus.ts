import {
  KasSettings,
  MonthStatusBreakdown,
  Payment,
  Student,
  StudentKasStatus,
  StudentStatusResult,
} from "@/types";
import { DEFAULT_MONTHLY_IURAN } from "./constants";
import { getJakartaTodayISO } from "@/lib/utils/format";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

const MONTH_NAMES_ID = [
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
 * Hitung jumlah minggu berjalan (kompatibilitas mundur PRD):
 * minggu_berjalan = floor((hari_ini - tanggal_mulai) / 7) + 1 (minimal 0)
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
 * Hitung status kas seorang mahasiswa (nominal kas tunggal per bulan).
 * Aturan Bisnis:
 * 1. Iuran per bulan bersumber dari settings.weekly_amount atau DEFAULT_MONTHLY_IURAN (Rp 10.000).
 * 2. Cara bayar bebas: sekaligus atau dicicil.
 * 3. Status:
 *    - Lunas: total >= totalRequired
 *    - Sebagian: 0 < total < totalRequired (tampilkan sisa kekurangannya)
 *    - Belum bayar: total = 0
 * 4. Tunggakan = max(0, totalRequired - totalPaid).
 * 5. Kelebihan bayar dialokasikan ke bulan tertunggak paling lama dulu, lalu ke bulan berikutnya.
 */
export function calculateStatus(params: {
  student: Student;
  payments: Payment[];
  settings: Pick<KasSettings, "weekly_amount" | "start_date">;
  todayISO?: string;
}): StudentStatusResult {
  const { student, payments, settings } = params;
  const todayISO = params.todayISO ?? getJakartaTodayISO();
  const weeklyAmount = Math.max(
    1,
    Math.round(settings.weekly_amount || DEFAULT_MONTHLY_IURAN)
  );

  const elapsedWeeks = student.is_active
    ? calculateElapsedMonths(settings.start_date, todayISO)
    : 0;

  const totalRequired = student.is_active ? elapsedWeeks * weeklyAmount : 0;
  const totalPaid = payments.reduce(
    (sum, p) => sum + (Number.isFinite(p.amount) ? Math.round(p.amount) : 0),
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

  let status: StudentKasStatus = "LUNAS";
  if (student.is_active) {
    if (arrearsAmount === 0) {
      status = "LUNAS";
    } else if (totalPaid > 0) {
      status = "SEBAGIAN";
    } else {
      status = "BELUM_BAYAR";
    }
  }

  // Rincian per bulan: alokasikan ke bulan tertunggak paling lama lebih dulu
  const monthBreakdowns: MonthStatusBreakdown[] = [];
  if (student.is_active && elapsedWeeks > 0) {
    const [startYear, startMonth] = settings.start_date
      .slice(0, 10)
      .split("-")
      .map(Number);

    let remainingPool = totalPaid;
    for (let i = 0; i < elapsedWeeks; i++) {
      const totalMonthOffset = (startMonth - 1) + i;
      const mYear = startYear + Math.floor(totalMonthOffset / 12);
      const mMonth = (totalMonthOffset % 12) + 1;
      const monthKey = `${mYear}-${String(mMonth).padStart(2, "0")}`;
      const monthLabel = `${MONTH_NAMES_ID[mMonth - 1]} ${mYear}`;

      const allocatedAmount = Math.min(
        weeklyAmount,
        Math.max(0, remainingPool)
      );
      remainingPool = Math.max(0, remainingPool - allocatedAmount);
      const shortfallAmount = Math.max(0, weeklyAmount - allocatedAmount);

      let mStatus: "LUNAS" | "SEBAGIAN" | "BELUM_BAYAR" = "LUNAS";
      if (allocatedAmount >= weeklyAmount) {
        mStatus = "LUNAS";
      } else if (allocatedAmount > 0) {
        mStatus = "SEBAGIAN";
      } else {
        mStatus = "BELUM_BAYAR";
      }

      monthBreakdowns.push({
        monthIndex: i + 1,
        monthKey,
        monthLabel,
        requiredAmount: weeklyAmount,
        allocatedAmount,
        shortfallAmount,
        status: mStatus,
      });
    }
  }

  const sortedPayments = [...payments].sort((a, b) => {
    if (a.paid_at !== b.paid_at) return b.paid_at.localeCompare(a.paid_at);
    return (b.created_at || "").localeCompare(a.created_at || "");
  });

  const recentPayments = sortedPayments.slice(0, 5).map((p) => ({
    id: p.id,
    amount: Math.round(p.amount),
    paid_at: p.paid_at,
    note: p.note,
  }));

  return {
    studentId: student.id,
    nim: student.nim,
    fullName: student.full_name,
    isActive: student.is_active,
    status,
    shortfallAmount: arrearsAmount,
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
    monthBreakdowns,
  };
}
