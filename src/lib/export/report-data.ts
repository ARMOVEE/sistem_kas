import { ArrearItem, DashboardSummary, KasSettings, PeriodType } from "@/types";
import {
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
}

export async function getReportPayload(
  period: PeriodType,
  refDateISO: string
): Promise<ReportPayload> {
  const todayISO = getJakartaTodayISO();
  const [students, payments, settings] = await Promise.all([
    getAllStudents(),
    getAllPayments(),
    getKasSettings(),
  ]);

  const bounds = getPeriodBounds(period, refDateISO);
  const summary = buildDashboardSummary({
    period,
    refDateISO,
    students,
    payments,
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
    title: `LAPORAN REKAPITULASI KAS ${settings.class_name.toUpperCase()}`,
    className: settings.class_name,
    printedAtLabel: formatDateID(todayISO),
    fileSlug: `laporan-kas_${bounds.fileSlug}`,
    settings,
    summary,
    arrears: arrearsInfo.arrearItems,
  };
}

