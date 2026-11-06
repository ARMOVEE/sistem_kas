import { DashboardSummary } from "@/types";
import { formatRupiah } from "@/lib/utils/format";

interface SummaryCardsProps {
  summary: DashboardSummary;
}

export function SummaryCards({ summary }: SummaryCardsProps) {
  const lunasPercent =
    summary.activeStudentCount > 0
      ? Math.round((summary.lunasCount / summary.activeStudentCount) * 100)
      : 0;

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {/* 1. Total Pemasukan Kas */}
      <div className="flex flex-col justify-between rounded-lg border border-neutral-200 bg-neutral-0 p-4 md:p-5">
        <div>
          <p className="text-xs font-medium text-neutral-500">
            <span className="hidden sm:inline">Total pemasukan kas</span>
            <span className="sm:hidden">Total pemasukan</span>
          </p>
          <p className="num mt-1.5 text-xl font-bold tracking-tight text-neutral-900 sm:text-2xl md:text-[28px] md:leading-[34px]">
            {formatRupiah(summary.totalIncomePeriod)}
          </p>
        </div>
        <p className="num mt-2 text-xs font-medium text-success-700">
          <span className="hidden sm:inline">
            Total kas {formatRupiah(summary.totalAllTimeIncome)}
          </span>
          <span className="sm:hidden">
            {formatRupiah(summary.totalAllTimeIncome)}
          </span>
        </p>
      </div>

      {/* 2. Transaksi Pembayaran */}
      <div className="flex flex-col justify-between rounded-lg border border-neutral-200 bg-neutral-0 p-4 md:p-5">
        <div>
          <p className="text-xs font-medium text-neutral-500">
            <span className="hidden sm:inline">Transaksi pembayaran</span>
            <span className="sm:hidden">Transaksi</span>
          </p>
          <p className="num mt-1.5 text-xl font-bold tracking-tight text-neutral-900 sm:text-2xl md:text-[28px] md:leading-[34px]">
            {summary.transactionCountPeriod}
          </p>
        </div>
        <p className="mt-2 truncate text-xs font-medium text-neutral-500">
          {summary.periodLabel}
        </p>
      </div>

      {/* 3. Mahasiswa Lunas */}
      <div className="flex flex-col justify-between rounded-lg border border-neutral-200 bg-neutral-0 p-4 md:p-5">
        <div>
          <p className="text-xs font-medium text-neutral-500">
            <span className="hidden sm:inline">Mahasiswa lunas</span>
            <span className="sm:hidden">Lunas</span>
          </p>
          <p className="num mt-1.5 text-xl font-bold tracking-tight text-neutral-900 sm:text-2xl md:text-[28px] md:leading-[34px]">
            {summary.lunasCount}
          </p>
        </div>
        <p className="num mt-2 text-xs font-medium text-success-700">
          <span className="hidden sm:inline">
            {lunasPercent}% dari {summary.activeStudentCount} mahasiswa
          </span>
          <span className="sm:hidden">{lunasPercent}%</span>
        </p>
      </div>

      {/* 4. Mahasiswa Menunggak */}
      <div className="flex flex-col justify-between rounded-lg border border-neutral-200 bg-neutral-0 p-4 md:p-5">
        <div>
          <p className="text-xs font-medium text-neutral-500">
            <span className="hidden sm:inline">Mahasiswa menunggak</span>
            <span className="sm:hidden">Menunggak</span>
          </p>
          <p className="num mt-1.5 text-xl font-bold tracking-tight text-neutral-900 sm:text-2xl md:text-[28px] md:leading-[34px]">
            {summary.menunggakCount}
          </p>
        </div>
        <p className="num mt-2 text-xs font-medium text-warning-700">
          <span className="hidden sm:inline">
            Total tunggakan {formatRupiah(summary.totalArrears)}
          </span>
          <span className="sm:hidden">
            {formatRupiah(summary.totalArrears)}
          </span>
        </p>
      </div>
    </div>
  );
}
