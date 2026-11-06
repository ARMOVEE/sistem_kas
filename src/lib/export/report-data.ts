import { ArrearItem, DashboardSummary, Expense, KasSettings, PeriodType } from "@/types";
import {
  getAllExpenses,
  getAllPayments,
  getAllStudents,
  getKasSettings,
} from "@/lib/supabase/repository";
import {
  buildDashboardSummary,
  computeArrearsList,
  getPeriodBounds,
} from "@/lib/kas/period";
import { formatDateID, getJakartaTodayISO } from "@/lib/utils/format";

export interface ReportPayload {
  title: string;
  className: string;
  printedAtLabel: string;
  fileSlug: string;
  settings: KasSettings;
  summary: DashboardSummary;
  arrears: ArrearItem[];
  expenses: Expense[];
}

export interface UnifiedCashFlowRow {
  no: number;
  date: string;
  formattedDate: string;
  type: "income" | "expense";
  description: string;
  categoryOrNote: string;
  incomeAmount: number;
  expenseAmount: number;
  runningBalance: number;
}

export function buildUnifiedCashFlowRows(
  payload: ReportPayload
): UnifiedCashFlowRow[] {
  interface RawEntry {
    sortKey: number;
    date: string;
    type: "income" | "expense";
    description: string;
    categoryOrNote: string;
    incomeAmount: number;
    expenseAmount: number;
  }

  const rawEntries: RawEntry[] = [];

  const initialBalance = payload.settings.initial_balance || 0;
  if (initialBalance > 0) {
    const startDate = payload.settings.start_date || payload.summary.startDate;
    rawEntries.push({
      sortKey: new Date(startDate).getTime() - 1000 || 0,
      date: startDate,
      type: "income",
      description: "Saldo Awal Kas (Pindahan Kas Fisik)",
      categoryOrNote:
        payload.settings.initial_balance_note ||
        "Saldo Penutupan Kas Fisik",
      incomeAmount: initialBalance,
      expenseAmount: 0,
    });
  }

  for (const tx of payload.summary.recentTransactions) {
    const studentName = tx.student?.full_name || "Mahasiswa";
    const nim = tx.student?.nim ? ` (${tx.student.nim})` : "";
    rawEntries.push({
      sortKey: new Date(tx.paid_at).getTime() || 0,
      date: tx.paid_at,
      type: "income",
      description: `Kas: ${studentName}${nim}`,
      categoryOrNote: tx.note || "Kas (Tunai)",
      incomeAmount: tx.amount,
      expenseAmount: 0,
    });
  }

  const expenses =
    payload.expenses && payload.expenses.length > 0
      ? payload.expenses
      : payload.summary.recentExpenses || [];

  for (const exp of expenses) {
    rawEntries.push({
      sortKey: new Date(exp.spent_at).getTime() || 0,
      date: exp.spent_at,
      type: "expense",
      description: exp.description,
      categoryOrNote: exp.category,
      incomeAmount: 0,
      expenseAmount: exp.amount,
    });
  }

  // Sort ascending chronologically
  rawEntries.sort((a, b) => a.sortKey - b.sortKey);

  let currentBalance = 0;
  return rawEntries.map((entry, idx) => {
    currentBalance += entry.incomeAmount - entry.expenseAmount;
    return {
      no: idx + 1,
      date: entry.date,
      formattedDate: formatDateID(entry.date),
      type: entry.type,
      description: entry.description,
      categoryOrNote: entry.categoryOrNote,
      incomeAmount: entry.incomeAmount,
      expenseAmount: entry.expenseAmount,
      runningBalance: currentBalance,
    };
  });
}

export async function getReportPayload(
  period: PeriodType,
  refDateISO: string
): Promise<ReportPayload> {
  const todayISO = getJakartaTodayISO();
  const [students, payments, expenses, settings] = await Promise.all([
    getAllStudents(),
    getAllPayments(),
    getAllExpenses(),
    getKasSettings(),
  ]);

  const bounds = getPeriodBounds(period, refDateISO);
  const summary = buildDashboardSummary({
    period,
    refDateISO,
    students,
    payments,
    expenses,
    settings,
    todayISO,
  });

  const arrearsInfo = computeArrearsList({
    students,
    payments,
    settings,
    todayISO,
  });

  return {
    title: `LAPORAN KEUANGAN KAS ${settings.class_name.toUpperCase()}`,
    className: settings.class_name,
    printedAtLabel: formatDateID(todayISO),
    fileSlug: `laporan-keuangan_${bounds.fileSlug}`,
    settings,
    summary,
    arrears: arrearsInfo.arrearItems,
    expenses: summary.recentExpenses,
  };
}

