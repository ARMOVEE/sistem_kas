import {
  ArrearItem,
  ChartBucket,
  DashboardSummary,
  Expense,
  KasSettings,
  Payment,
  PeriodType,
  Student,
} from "@/types";
import { formatDateID, getJakartaTodayISO } from "@/lib/utils/format";
import { calculateStatus } from "./calculateStatus";

const MONTHS_FULL_ID = [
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

const MONTHS_SHORT_ID = [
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

const DAYS_ID = [
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
  "Minggu",
];

function toISODate(year: number, month1Based: number, day: number): string {
  const dt = new Date(Date.UTC(year, month1Based - 1, day));
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const d = String(dt.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseISO(dateStr: string): { year: number; month: number; day: number } {
  const clean = dateStr.slice(0, 10);
  const [y, m, d] = clean.split("-").map(Number);
  return {
    year: y || 2026,
    month: m || 1,
    day: d || 1,
  };
}

/**
 * Hitung batas awal, batas akhir, label periode, serta tanggal navigasi prev/next.
 * Minggu dihitung mulai hari Senin (ISO week).
 */
export function getPeriodBounds(
  period: PeriodType,
  refDateISO: string = getJakartaTodayISO()
): {
  startDate: string;
  endDate: string;
  label: string;
  fileSlug: string;
  prevDate: string;
  nextDate: string;
} {
  const { year, month, day } = parseISO(refDateISO);
  const utcDate = new Date(Date.UTC(year, month - 1, day));

  if (period === "week") {
    // getUTCDay(): 0 = Minggu, 1 = Senin, ..., 6 = Sabtu
    const dow = utcDate.getUTCDay();
    const diffToMonday = dow === 0 ? -6 : 1 - dow;
    const monday = new Date(utcDate);
    monday.setUTCDate(utcDate.getUTCDate() + diffToMonday);

    const sunday = new Date(monday);
    sunday.setUTCDate(monday.getUTCDate() + 6);

    const prevMonday = new Date(monday);
    prevMonday.setUTCDate(monday.getUTCDate() - 7);

    const nextMonday = new Date(monday);
    nextMonday.setUTCDate(monday.getUTCDate() + 7);

    const startDate = monday.toISOString().slice(0, 10);
    const endDate = sunday.toISOString().slice(0, 10);

    return {
      startDate,
      endDate,
      label: `${formatDateID(startDate)} sampai ${formatDateID(endDate)}`,
      fileSlug: `minggu-${startDate}`,
      prevDate: prevMonday.toISOString().slice(0, 10),
      nextDate: nextMonday.toISOString().slice(0, 10),
    };
  }

  if (period === "year") {
    const startDate = `${year}-01-01`;
    const endDate = `${year}-12-31`;
    return {
      startDate,
      endDate,
      label: `Tahun ${year}`,
      fileSlug: `tahun-${year}`,
      prevDate: `${year - 1}-01-01`,
      nextDate: `${year + 1}-01-01`,
    };
  }

  // Default: month
  const startDate = toISODate(year, month, 1);
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const endDate = toISODate(year, month, lastDay);

  const prevMonthDate = new Date(Date.UTC(year, month - 2, 1))
    .toISOString()
    .slice(0, 10);
  const nextMonthDate = new Date(Date.UTC(year, month, 1))
    .toISOString()
    .slice(0, 10);

  const monthPad = String(month).padStart(2, "0");

  return {
    startDate,
    endDate,
    label: `${MONTHS_FULL_ID[month - 1]} ${year}`,
    fileSlug: `bulan-${year}-${monthPad}`,
    prevDate: prevMonthDate,
    nextDate: nextMonthDate,
  };
}

/**
 * Bangun bucket grafik sesuai PRD Bab 6.3:
 * - per hari (mode minggu)
 * - per minggu (mode bulan)
 * - per bulan (mode tahun)
 */
export function buildChartBuckets(
  period: PeriodType,
  startDateISO: string,
  endDateISO: string,
  periodPayments: Payment[]
): ChartBucket[] {
  if (period === "week") {
    const { year, month, day } = parseISO(startDateISO);
    const monday = new Date(Date.UTC(year, month - 1, day));
    const buckets: ChartBucket[] = [];

    for (let i = 0; i < 7; i++) {
      const cur = new Date(monday);
      cur.setUTCDate(monday.getUTCDate() + i);
      const iso = cur.toISOString().slice(0, 10);
      const dayNum = cur.getUTCDate();
      const matched = periodPayments.filter((p) => p.paid_at === iso);
      buckets.push({
        key: iso,
        label: `${DAYS_ID[i]} (${dayNum})`,
        amount: matched.reduce((s, p) => s + p.amount, 0),
        count: matched.length,
      });
    }
    return buckets;
  }

  if (period === "year") {
    const { year } = parseISO(startDateISO);
    const buckets: ChartBucket[] = [];
    for (let m = 1; m <= 12; m++) {
      const prefix = `${year}-${String(m).padStart(2, "0")}`;
      const matched = periodPayments.filter((p) =>
        p.paid_at.startsWith(prefix)
      );
      buckets.push({
        key: prefix,
        label: MONTHS_SHORT_ID[m - 1],
        amount: matched.reduce((s, p) => s + p.amount, 0),
        count: matched.length,
      });
    }
    return buckets;
  }

  // Mode bulan: bagi menjadi Minggu 1 (tgl 1-7), Minggu 2 (8-14), Minggu 3 (15-21), Minggu 4 (22-28), Minggu 5 (29-akhir)
  const { day: lastDay } = parseISO(endDateISO);
  const ranges = [
    { key: "w1", label: "Minggu 1 (1-7)", min: 1, max: 7 },
    { key: "w2", label: "Minggu 2 (8-14)", min: 8, max: 14 },
    { key: "w3", label: "Minggu 3 (15-21)", min: 15, max: 21 },
    { key: "w4", label: "Minggu 4 (22-28)", min: 22, max: 28 },
  ];
  if (lastDay >= 29) {
    ranges.push({
      key: "w5",
      label: `Minggu 5 (29-${lastDay})`,
      min: 29,
      max: lastDay,
    });
  }

  return ranges.map((r) => {
    const matched = periodPayments.filter((p) => {
      const d = parseISO(p.paid_at).day;
      return d >= r.min && d <= r.max;
    });
    return {
      key: r.key,
      label: r.label,
      amount: matched.reduce((s, p) => s + p.amount, 0),
      count: matched.length,
    };
  });
}

/**
 * Hitung daftar tunggakan seluruh mahasiswa aktif
 */
export function computeArrearsList(params: {
  students: Student[];
  payments: Payment[];
  settings: KasSettings;
  todayISO?: string;
}): {
  allStatuses: ReturnType<typeof calculateStatus>[];
  arrearItems: ArrearItem[];
  lunasCount: number;
  menunggakCount: number;
  totalArrears: number;
} {
  const { students, payments, settings, todayISO } = params;
  const activeStudents = students.filter((s) => s.is_active);

  const paymentsByStudent = new Map<string, Payment[]>();
  for (const p of payments) {
    const list = paymentsByStudent.get(p.student_id) || [];
    list.push(p);
    paymentsByStudent.set(p.student_id, list);
  }

  let lunasCount = 0;
  let menunggakCount = 0;
  let totalArrears = 0;
  const arrearItems: ArrearItem[] = [];
  const allStatuses: ReturnType<typeof calculateStatus>[] = [];

  for (const student of activeStudents) {
    const stPayments = paymentsByStudent.get(student.id) || [];
    const stStatus = calculateStatus({
      student,
      payments: stPayments,
      settings,
      todayISO,
    });
    allStatuses.push(stStatus);

    if (stStatus.status === "LUNAS") {
      lunasCount++;
    } else {
      menunggakCount++;
      totalArrears += stStatus.arrearsAmount;
      arrearItems.push({
        student,
        totalRequired: stStatus.totalRequired,
        totalPaid: stStatus.totalPaid,
        arrearsAmount: stStatus.arrearsAmount,
        unpaidWeeks: stStatus.unpaidWeeks,
        lastPaymentDate: stStatus.recentPayments[0]?.paid_at ?? null,
      });
    }
  }

  arrearItems.sort((a, b) => {
    if (b.arrearsAmount !== a.arrearsAmount) {
      return b.arrearsAmount - a.arrearsAmount;
    }
    return a.student.full_name.localeCompare(b.student.full_name, "id");
  });

  return {
    allStatuses,
    arrearItems,
    lunasCount,
    menunggakCount,
    totalArrears,
  };
}

/**
 * Bangun rekap lengkap untuk Dashboard & Laporan Ekspor (Word, Excel, PDF)
 */
export function buildDashboardSummary(params: {
  period: PeriodType;
  refDateISO: string;
  students: Student[];
  payments: Payment[];
  expenses?: Expense[];
  settings: KasSettings;
  todayISO?: string;
}): DashboardSummary {
  const {
    period,
    refDateISO,
    students,
    payments,
    expenses = [],
    settings,
    todayISO,
  } = params;
  const bounds = getPeriodBounds(period, refDateISO);

  const periodPayments = payments.filter(
    (p) => p.paid_at >= bounds.startDate && p.paid_at <= bounds.endDate
  );

  const periodExpenses = expenses.filter(
    (e) => e.spent_at >= bounds.startDate && e.spent_at <= bounds.endDate
  );

  const totalIncomePeriod = periodPayments.reduce(
    (sum, p) => sum + p.amount,
    0
  );
  const totalExpensePeriod = periodExpenses.reduce(
    (sum, e) => sum + e.amount,
    0
  );
  const netBalancePeriod = totalIncomePeriod - totalExpensePeriod;

  const initialBalance = settings.initial_balance || 0;
  const totalAllTimeIncome =
    initialBalance + payments.reduce((sum, p) => sum + p.amount, 0);
  const totalAllTimeExpense = expenses.reduce((sum, e) => sum + e.amount, 0);
  const totalAllTimeBalance = totalAllTimeIncome - totalAllTimeExpense;

  const chartData = buildChartBuckets(
    period,
    bounds.startDate,
    bounds.endDate,
    periodPayments
  );

  const arrearsSummary = computeArrearsList({
    students,
    payments,
    settings,
    todayISO,
  });

  return {
    period,
    refDate: refDateISO,
    periodLabel: bounds.label,
    startDate: bounds.startDate,
    endDate: bounds.endDate,
    totalIncomePeriod,
    transactionCountPeriod: periodPayments.length,
    totalExpensePeriod,
    expenseCountPeriod: periodExpenses.length,
    netBalancePeriod,
    totalAllTimeIncome,
    totalAllTimeExpense,
    totalAllTimeBalance,
    initialBalance,
    activeStudentCount: students.filter((s) => s.is_active).length,
    lunasCount: arrearsSummary.lunasCount,
    menunggakCount: arrearsSummary.menunggakCount,
    totalArrears: arrearsSummary.totalArrears,
    chartData,
    recentTransactions: periodPayments,
    recentExpenses: periodExpenses,
  };
}

