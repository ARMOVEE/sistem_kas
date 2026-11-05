import Link from "next/link";
import { PeriodType } from "@/types";
import {
  getAllPayments,
  getAllStudents,
  getKasSettings,
} from "@/lib/supabase/repository";
import {
  formatDateID,
  formatRupiah,
  getJakartaTodayISO,
} from "@/lib/utils/format";
import { buildDashboardSummary, getPeriodBounds } from "@/lib/kas/period";
import { SummaryCards } from "@/components/admin/SummaryCards";
import { IncomeChart } from "@/components/admin/IncomeChart";
import { ExportButton } from "@/components/admin/ExportButton";
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  PlusCircle,
  Sparkles,
} from "lucide-react";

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

  return (
    <div className="space-y-6">
      {/* Executive Hero Banner & Export Bar */}
      <div className="neu-card flex flex-col justify-between gap-4 p-6 lg:flex-row lg:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-1 text-[11px] font-extrabold text-indigo-800">
            <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
            Monitoring Keuangan Real-Time
          </span>
          <h1 className="mt-2 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
            Dashboard Rekap Kas {settings.class_name}
          </h1>
          <p className="mt-1 text-sm font-medium text-slate-600">
            Pantau arus pemasukan mingguan, bulanan, dan tahunan serta unduh
            laporan resmi dalam sekali klik.
          </p>
        </div>

        <ExportButton period={period} refDate={refDateISO} />
      </div>

      {/* Bar Kontrol Periode (Minggu / Bulan / Tahun) & Navigasi Tanggal */}
      <div className="neu-card flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:px-6">
        {/* Toggle Periode */}
        <div
          role="group"
          aria-label="Pilih mode periode rekap"
          className="neu-inset inline-flex p-1.5"
        >
          {(
            [
              { key: "week", label: "Mingguan" },
              { key: "month", label: "Bulanan" },
              { key: "year", label: "Tahunan" },
            ] as const
          ).map((item) => {
            const active = period === item.key;
            return (
              <Link
                key={item.key}
                href={`/admin/dashboard?period=${item.key}&date=${refDateISO}`}
                className={`rounded-xl px-4 py-2 text-xs font-extrabold transition sm:text-sm ${
                  active
                    ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md"
                    : "text-slate-600 hover:text-indigo-600"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        {/* Navigasi Prev / Label / Next */}
        <div className="flex items-center justify-between gap-2.5 sm:justify-end">
          <Link
            href={`/admin/dashboard?period=${period}&date=${bounds.prevDate}`}
            className="neu-card-sm inline-flex items-center gap-1 px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:text-indigo-600"
            title="Periode Sebelumnya"
          >
            <ChevronLeft className="h-4 w-4" />
            Sebelumnya
          </Link>

          <div className="neu-inset flex items-center gap-2 px-4 py-2 text-xs font-extrabold text-indigo-900 sm:text-sm">
            <Calendar className="h-4 w-4 text-indigo-600" aria-hidden="true" />
            <span>{bounds.label}</span>
          </div>

          <Link
            href={`/admin/dashboard?period=${period}&date=${bounds.nextDate}`}
            className="neu-card-sm inline-flex items-center gap-1 px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:text-indigo-600"
            title="Periode Berikutnya"
          >
            Berikutnya
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* 5 Kartu Ringkasan */}
      <SummaryCards summary={summary} />

      {/* Grafik Pemasukan */}
      <IncomeChart
        period={period}
        periodLabel={summary.periodLabel}
        buckets={summary.chartData}
      />

      {/* Tabel Transaksi Terbaru pada Periode yang Dipilih */}
      <section
        aria-label="Transaksi pada Periode Ini"
        className="neu-card overflow-hidden"
      >
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200/80 p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 sm:text-lg">
              Transaksi Periode {summary.periodLabel} (
              {summary.recentTransactions.length})
            </h2>
            <p className="text-xs font-medium text-slate-500">
              Daftar setoran kas yang tercatat pada rentang{" "}
              {formatDateID(summary.startDate)} s/d{" "}
              {formatDateID(summary.endDate)}.
            </p>
          </div>

          <Link
            href="/admin/payments"
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-md shadow-indigo-600/20 transition hover:from-indigo-700 hover:to-violet-700"
          >
            <PlusCircle className="h-4 w-4" />
            Catat Pembayaran Baru
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200/80 bg-slate-100/70 text-xs font-extrabold uppercase tracking-wider text-slate-600">
              <tr>
                <th className="px-6 py-3.5">Tanggal</th>
                <th className="px-6 py-3.5">NIM</th>
                <th className="px-6 py-3.5">Nama Mahasiswa</th>
                <th className="px-6 py-3.5">Catatan</th>
                <th className="px-6 py-3.5 text-right">Nominal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60">
              {summary.recentTransactions.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-10 text-center text-sm font-medium text-slate-500"
                  >
                    Belum ada transaksi pada periode {summary.periodLabel}.
                  </td>
                </tr>
              ) : (
                summary.recentTransactions.slice(0, 15).map((tx) => (
                  <tr
                    key={tx.id}
                    className="transition hover:bg-indigo-50/40"
                  >
                    <td className="px-6 py-3.5 whitespace-nowrap font-medium text-slate-700">
                      {formatDateID(tx.paid_at)}
                    </td>
                    <td className="px-6 py-3.5 font-mono text-xs font-bold text-indigo-700">
                      {tx.student?.nim || "-"}
                    </td>
                    <td className="px-6 py-3.5 font-bold text-slate-900">
                      {tx.student?.full_name || "Mahasiswa"}
                    </td>
                    <td className="px-6 py-3.5 text-xs text-slate-500">
                      {tx.note || "-"}
                    </td>
                    <td className="px-6 py-3.5 text-right font-mono font-extrabold text-emerald-700">
                      + {formatRupiah(tx.amount)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
