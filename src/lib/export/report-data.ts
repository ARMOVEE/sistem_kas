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

