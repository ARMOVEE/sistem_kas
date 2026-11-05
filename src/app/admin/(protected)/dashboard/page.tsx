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
      {/* Header & Tombol Ekspor */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Dashboard Rekap Kas {settings.class_name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Pantau pemasukan kas mingguan, bulanan, dan tahunan serta unduh
            laporan resmi.
          </p>
        </div>

        <ExportButton period={period} refDate={refDateISO} />
      </div>

      {/* Bar Kontrol Periode (Minggu / Bulan / Tahun) & Navigasi Tanggal */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center">
        {/* Toggle Periode */}
        <div
          role="group"
          aria-label="Pilih mode periode rekap"
          className="inline-flex rounded-xl bg-slate-100 p-1"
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
                className={`rounded-lg px-4 py-1.5 text-xs font-bold transition sm:text-sm ${
                  active
                    ? "bg-white text-indigo-600 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        {/* Navigasi Prev / Label / Next */}
        <div className="flex items-center justify-between gap-2 sm:justify-end">
          <Link
            href={`/admin/dashboard?period=${period}&date=${bounds.prevDate}`}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            title="Periode Sebelumnya"
          >
            <ChevronLeft className="h-4 w-4" />
            Sebelumnya
          </Link>

          <div className="flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3.5 py-1.5 text-xs font-bold text-indigo-900 sm:text-sm">
            <Calendar className="h-4 w-4 text-indigo-600" aria-hidden="true" />
            <span>{bounds.label}</span>
          </div>

          <Link
            href={`/admin/dashboard?period=${period}&date=${bounds.nextDate}`}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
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
        className="rounded-2xl border border-slate-200 bg-white shadow-xs"
      >
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Transaksi Periode {summary.periodLabel} (
              {summary.recentTransactions.length})
            </h2>
            <p className="text-xs text-slate-500">
              Daftar pembayaran yang tercatat pada rentang{" "}
              {formatDateID(summary.startDate)} s/d{" "}
              {formatDateID(summary.endDate)}.
            </p>
          </div>

          <Link
            href="/admin/payments"
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-700"
          >
            <PlusCircle className="h-4 w-4" />
            Catat Pembayaran Baru
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-600">
              <tr>
                <th className="px-5 py-3">Tanggal</th>
                <th className="px-5 py-3">NIM</th>
                <th className="px-5 py-3">Nama Mahasiswa</th>
                <th className="px-5 py-3">Catatan</th>
                <th className="px-5 py-3 text-right">Nominal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {summary.recentTransactions.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-8 text-center text-sm text-slate-500"
                  >
                    Belum ada transaksi pada periode {summary.periodLabel}.
                  </td>
                </tr>
              ) : (
                summary.recentTransactions.slice(0, 15).map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50/80">
                    <td className="px-5 py-3 whitespace-nowrap text-slate-700">
                      {formatDateID(tx.paid_at)}
                    </td>
                    <td className="px-5 py-3 font-mono text-xs font-semibold text-slate-700">
                      {tx.student?.nim || "-"}
                    </td>
                    <td className="px-5 py-3 font-semibold text-slate-900">
                      {tx.student?.full_name || "Mahasiswa"}
                    </td>
                    <td className="px-5 py-3 text-xs text-slate-500">
                      {tx.note || "-"}
                    </td>
                    <td className="px-5 py-3 text-right font-mono font-bold text-emerald-700">
                      {formatRupiah(tx.amount)}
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

