import Link from "next/link";
import { PeriodType } from "@/types";
import {
  getAllExpenses,
  getAllPayments,
  getAllStudents,
  getKasSettings,
} from "@/lib/supabase/repository";
import {
  formatRupiah,
  formatShortDateID,
  getJakartaTodayISO,
} from "@/lib/utils/format";
import { buildDashboardSummary, computeArrearsList, getPeriodBounds } from "@/lib/kas/period";
import { COPY } from "@/lib/copy";
import { SummaryCards } from "@/components/admin/SummaryCards";
import { IncomeChart } from "@/components/admin/IncomeChart";
import { ExportButton } from "@/components/admin/ExportButton";
import { DashboardBot } from "@/components/admin/DashboardBot";
import { ChevronLeft, ChevronRight } from "lucide-react";

export const dynamic = "force-dynamic";

interface DashboardPageProps {
  searchParams: Promise<{
    period?: string;
    date?: string;
  }>;
}

export default async function AdminDashboardPage({
  searchParams,
}: DashboardPageProps) {
  const resolvedParams = await searchParams;
  const rawPeriod = resolvedParams.period;
  const period: PeriodType =
    rawPeriod === "week" || rawPeriod === "month" || rawPeriod === "year"
      ? rawPeriod
      : "month";

  const todayISO = getJakartaTodayISO();
  const rawDate = resolvedParams.date;
  const refDateISO =
    rawDate && /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : todayISO;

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

  const prevSummary = buildDashboardSummary({
    period,
    refDateISO: bounds.prevDate,
    students,
    payments,
    expenses,
    settings,
    todayISO,
  });

  const arrearsData = computeArrearsList({
    students,
    payments,
    settings,
    todayISO,
  });

  const recentFive = summary.recentTransactions.slice(0, 5);
  const recentExpensesFive = summary.recentExpenses.slice(0, 5);

  return (
    <div className="space-y-2.5 sm:space-y-6 w-full max-w-full overflow-x-hidden">
      {/* Header Bar Responsif Mobile & Desktop */}
      <div className="flex flex-col gap-2 sm:gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-neutral-900 md:text-[30px] md:leading-[38px]">
              {COPY.admin.navDashboard}
            </h1>
            <p className="sm:hidden text-xs text-neutral-500 mt-0.5">
              Rekap keuangan {bounds.label}
            </p>
          </div>

          {/* Tombol Unduh Laporan di kanan atas saat mobile agar menu dropdown tidak terpotong */}
          <div className="lg:hidden">
            <ExportButton period={period} refDate={refDateISO} />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3">
          {/* Segmented Control Periode (Minggu / Bulan / Tahun) */}
          <div
            role="group"
            aria-label="Pilih mode periode rekap"
            className="grid grid-cols-3 h-9 sm:h-10 w-full sm:w-auto sm:inline-flex items-center rounded-full border border-neutral-200 bg-neutral-100 p-0.5 sm:p-1"
          >
            {(
              [
                { key: "week", label: COPY.admin.periodWeek },
                { key: "month", label: COPY.admin.periodMonth },
                { key: "year", label: COPY.admin.periodYear },
              ] as const
            ).map((item) => {
              const active = period === item.key;
              return (
                <Link
                  key={item.key}
                  href={`/admin/dashboard?period=${item.key}&date=${refDateISO}`}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex items-center justify-center rounded-full px-2.5 py-1 text-center text-xs font-semibold transition-colors sm:px-3.5 sm:text-sm ${
                    active
                      ? "bg-brand-600 text-neutral-0 shadow-xs"
                      : "text-neutral-600 hover:text-neutral-900"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          {/* Navigasi Tanggal (< Label >) */}
          <div className="flex h-9 sm:h-10 w-full sm:w-auto items-center justify-between rounded-lg border border-neutral-200 bg-neutral-0 px-2 sm:border-0 sm:bg-transparent sm:px-0 sm:justify-start sm:gap-1.5 shadow-2xs sm:shadow-none">
            <Link
              href={`/admin/dashboard?period=${period}&date=${bounds.prevDate}`}
              aria-label="Periode sebelumnya"
              title="Periode sebelumnya"
              className="inline-flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-md border border-neutral-200 bg-neutral-0 text-neutral-700 transition-colors hover:bg-neutral-50 active:bg-neutral-100"
            >
              <ChevronLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
            </Link>

            <span className="flex-1 text-center px-2 text-xs font-semibold text-neutral-900 sm:flex-initial sm:min-w-[116px] sm:text-sm">
              {bounds.label}
            </span>

            <Link
              href={`/admin/dashboard?period=${period}&date=${bounds.nextDate}`}
              aria-label="Periode berikutnya"
              title="Periode berikutnya"
              className="inline-flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-md border border-neutral-200 bg-neutral-0 text-neutral-700 transition-colors hover:bg-neutral-50 active:bg-neutral-100"
            >
              <ChevronRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Tombol Unduh Laporan (Desktop) */}
          <div className="hidden lg:block">
            <ExportButton period={period} refDate={refDateISO} />
          </div>
        </div>
      </div>

      {/* 4 Kartu Ringkasan */}
      <SummaryCards summary={summary} />

      {/* 2 Kolom Bawah: Grafik Pemasukan & Transaksi Terbaru */}
      <div className="grid grid-cols-1 gap-2.5 sm:gap-6 lg:grid-cols-[1.65fr_1fr]">
        <IncomeChart
          period={period}
          periodLabel={summary.periodLabel}
          buckets={summary.chartData}
          prevBuckets={prevSummary.chartData}
          todayISO={todayISO}
        />

        {/* Kartu Transaksi & Pengeluaran Terbaru */}
        <section
          aria-label="Aktivitas kas terbaru"
          className="flex flex-col justify-between rounded-lg border border-neutral-200 bg-neutral-0 p-3 sm:p-5 md:p-6"
        >
          <div>
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <div>
                <h2 className="text-sm sm:text-base font-semibold text-neutral-900 md:text-lg">
                  Aktivitas Kas Terbaru
                </h2>
                <p className="mt-0.5 text-[11px] sm:text-xs text-neutral-500">
                  Pembayaran dan pengeluaran terkini
                </p>
              </div>
              <Link
                href="/admin/expenses"
                className="text-xs font-semibold text-brand-600 hover:text-brand-700"
              >
                Pengeluaran &rarr;
              </Link>
            </div>

            {/* Pemasukan Terbaru */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-neutral-500 pb-1 border-b border-neutral-100">
                <span>Pemasukan terbaru</span>
                <Link href="/admin/payments" className="hover:text-neutral-900">
                  Lihat ({payments.length})
                </Link>
              </div>
              {recentFive.length === 0 ? (
                <p className="py-2 text-xs text-neutral-400 italic">
                  Belum ada pembayaran di periode ini.
                </p>
              ) : (
                <ul className="divide-y divide-neutral-100">
                  {recentFive.slice(0, 3).map((tx) => (
                    <li
                      key={tx.id}
                      className="flex items-center justify-between gap-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-neutral-900">
                          {tx.student?.full_name || "Mahasiswa"}
                        </p>
                        <p className="num text-[11px] text-neutral-500">
                          {formatShortDateID(tx.paid_at)}
                        </p>
                      </div>
                      <span className="num shrink-0 text-xs font-semibold text-success-700">
                        +{formatRupiah(tx.amount)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Pengeluaran Terbaru */}
            <div className="mt-5 space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-neutral-500 pb-1 border-b border-neutral-100">
                <span>Pengeluaran terbaru</span>
                <Link href="/admin/expenses" className="hover:text-neutral-900">
                  Lihat ({expenses.length})
                </Link>
              </div>
              {recentExpensesFive.length === 0 ? (
                <p className="py-2 text-xs text-neutral-400 italic">
                  Belum ada pengeluaran kas tercatat.
                </p>
              ) : (
                <ul className="divide-y divide-neutral-100">
                  {recentExpensesFive.slice(0, 3).map((exp) => (
                    <li
                      key={exp.id}
                      className="flex items-center justify-between gap-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-neutral-900">
                          {exp.description}
                        </p>
                        <p className="num text-[11px] text-neutral-500">
                          {exp.category} · {formatShortDateID(exp.spent_at)}
                        </p>
                      </div>
                      <span className="num shrink-0 text-xs font-semibold text-neutral-700">
                        -{formatRupiah(exp.amount)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Chat Bot Khusus Dashboard */}
      <DashboardBot
        summary={summary}
        arrearsList={arrearsData.arrearItems}
        settings={settings}
        students={students}
        payments={payments}
        expenses={expenses}
      />
    </div>
  );
}
