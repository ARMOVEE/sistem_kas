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
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {/* Total Pemasukan Periode */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Pemasukan Periode
          </p>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <Wallet className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-2 text-2xl font-extrabold text-slate-900">
          {formatRupiah(summary.totalIncomePeriod)}
        </p>
        <p className="mt-1 text-xs text-slate-500">{summary.periodLabel}</p>
      </div>

      {/* Jumlah Transaksi */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Jumlah Transaksi
          </p>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
            <Receipt className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-2 text-2xl font-extrabold text-slate-900">
          {summary.transactionCountPeriod}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Total kas terkumpul: {formatRupiah(summary.totalAllTimeIncome)}
        </p>
      </div>

      {/* Mahasiswa Lunas */}
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Mahasiswa Lunas
          </p>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-2 text-2xl font-extrabold text-emerald-800">
          {summary.lunasCount}{" "}
          <span className="text-sm font-medium text-emerald-600">
            / {summary.activeStudentCount}
          </span>
        </p>
        <p className="mt-1 text-xs text-emerald-700">
          Mahasiswa aktif bebas tunggakan
        </p>
      </div>

      {/* Mahasiswa Menunggak */}
      <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-wider text-rose-700">
            Mahasiswa Menunggak
          </p>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-100 text-rose-700">
            <AlertCircle className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-2 text-2xl font-extrabold text-rose-800">
          {summary.menunggakCount}{" "}
          <span className="text-sm font-medium text-rose-600">
            / {summary.activeStudentCount}
          </span>
        </p>
        <p className="mt-1 text-xs text-rose-700">
          Belum melunasi minggu berjalan
        </p>
      </div>

      {/* Total Tunggakan */}
      <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-800">
            Total Tunggakan
          </p>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
            <TrendingUp className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-2 text-2xl font-extrabold text-amber-900">
          {formatRupiah(summary.totalArrears)}
        </p>
        <p className="mt-1 text-xs text-amber-800">
          Potensi kas belum tertagih
        </p>
      </div>
    </div>
  );
}

