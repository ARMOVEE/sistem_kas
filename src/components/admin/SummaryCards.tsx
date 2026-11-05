import { DashboardSummary } from "@/types";
import { formatRupiah } from "@/lib/utils/format";
import {
  Wallet,
  Receipt,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
} from "lucide-react";

interface SummaryCardsProps {
  summary: DashboardSummary;
}

export function SummaryCards({ summary }: SummaryCardsProps) {
  const lunasPercent =
    summary.activeStudentCount > 0
      ? Math.round((summary.lunasCount / summary.activeStudentCount) * 100)
      : 0;

  const menunggakPercent =
    summary.activeStudentCount > 0
      ? Math.round((summary.menunggakCount / summary.activeStudentCount) * 100)
      : 0;

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
      {/* Total Pemasukan Periode */}
      <div className="neu-card neu-card-hover relative overflow-hidden p-5">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-600 to-violet-600" />
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
            Pemasukan Periode
          </p>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm">
            <Wallet className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-3 font-mono text-2xl font-black text-slate-900">
          {formatRupiah(summary.totalIncomePeriod)}
        </p>
        <p className="mt-1.5 text-xs font-semibold text-indigo-600">
          {summary.periodLabel}
        </p>
      </div>

      {/* Jumlah Transaksi */}
      <div className="neu-card neu-card-hover relative overflow-hidden p-5">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-sky-500 to-cyan-500" />
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
            Jumlah Transaksi
          </p>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-cyan-600 text-white shadow-sm">
            <Receipt className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-3 font-mono text-2xl font-black text-slate-900">
          {summary.transactionCountPeriod}{" "}
          <span className="font-sans text-xs font-bold text-slate-500">
            Setoran
          </span>
        </p>
        <p className="mt-1.5 text-xs font-medium text-slate-500">
          Total kas: <strong className="text-slate-800">{formatRupiah(summary.totalAllTimeIncome)}</strong>
        </p>
      </div>

      {/* Mahasiswa Lunas */}
      <div className="neu-card neu-card-hover relative overflow-hidden p-5">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-500" />
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
            Mahasiswa Lunas
          </p>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-3 flex items-baseline justify-between">
          <p className="font-mono text-2xl font-black text-emerald-700">
            {summary.lunasCount}
            <span className="text-sm font-semibold text-slate-400">
              /{summary.activeStudentCount}
            </span>
          </p>
          <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-mono text-[11px] font-extrabold text-emerald-800">
            {lunasPercent}%
          </span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-emerald-100">
          <div
            style={{ width: `${lunasPercent}%` }}
            className="h-full rounded-full bg-emerald-500"
          />
        </div>
      </div>

      {/* Mahasiswa Menunggak */}
      <div className="neu-card neu-card-hover relative overflow-hidden p-5">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-rose-500 to-red-500" />
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-rose-700">
            Menunggak
          </p>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-red-600 text-white shadow-sm">
            <AlertCircle className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-3 flex items-baseline justify-between">
          <p className="font-mono text-2xl font-black text-rose-700">
            {summary.menunggakCount}
            <span className="text-sm font-semibold text-slate-400">
              /{summary.activeStudentCount}
            </span>
          </p>
          <span className="rounded-full bg-rose-100 px-2 py-0.5 font-mono text-[11px] font-extrabold text-rose-800">
            {menunggakPercent}%
          </span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-rose-100">
          <div
            style={{ width: `${menunggakPercent}%` }}
            className="h-full rounded-full bg-rose-500"
          />
        </div>
      </div>

      {/* Total Tunggakan */}
      <div className="neu-card neu-card-hover relative overflow-hidden p-5">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-500 to-orange-500" />
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-800">
            Total Tunggakan
          </p>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-sm">
            <TrendingUp className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-3 font-mono text-2xl font-black text-amber-900">
          {formatRupiah(summary.totalArrears)}
        </p>
        <p className="mt-1.5 text-xs font-medium text-amber-800">
          Piutang kas belum tertagih
        </p>
      </div>
    </div>
  );
}
