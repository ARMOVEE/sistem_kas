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

  const isIncomeMatchesTotal =
    summary.totalIncomePeriod === summary.totalAllTimeIncome;
  const isExpenseMatchesTotal =
    summary.totalExpensePeriod === summary.totalAllTimeExpense;

  return (
    <div className="grid grid-cols-2 gap-2 sm:gap-4 md:grid-cols-6 xl:grid-cols-5 w-full max-w-full overflow-hidden">
      {/* 1. Saldo Kas Bersih (Hero Metric) */}
      <div className="col-span-2 md:col-span-2 xl:col-span-1 flex min-w-0 flex-col justify-between rounded-lg border border-brand-200 bg-brand-25/50 p-2.5 sm:p-4 md:p-5">
        <div>
          <p className="text-xs font-semibold text-brand-700">
            Saldo Kas Bersih
          </p>
          <p className="num mt-0.5 sm:mt-1 truncate text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl md:text-[28px] md:leading-[34px]">
            {formatRupiah(summary.totalAllTimeBalance)}
          </p>
        </div>
        <p
          className="num mt-1 truncate text-[11px] sm:text-xs font-medium text-neutral-600"
          title={
            summary.initialBalance
              ? `Termasuk saldo awal kas ${formatRupiah(summary.initialBalance)}`
              : undefined
          }
        >
          {summary.initialBalance ? (
            <span>Termasuk saldo awal kas</span>
          ) : (
            <span>Kas riil saat ini (Semua waktu)</span>
          )}
        </p>
      </div>

      {/* 2. Total Pemasukan Kas */}
      <div className="col-span-1 md:col-span-2 xl:col-span-1 flex min-w-0 flex-col justify-between rounded-lg border border-neutral-200 bg-neutral-0 p-2.5 sm:p-4 md:p-5">
        <div>
          <p className="text-xs font-medium text-neutral-500">
            <span className="hidden sm:inline">Pemasukan ({summary.periodLabel})</span>
            <span className="sm:hidden">Pemasukan</span>
          </p>
          <p className="num mt-0.5 sm:mt-1 truncate text-base font-bold tracking-tight text-neutral-900 sm:text-xl md:text-[24px] md:leading-[30px]">
            {formatRupiah(summary.totalIncomePeriod)}
          </p>
        </div>
        <p className="num mt-1 truncate text-[11px] sm:text-xs font-medium text-success-700">
          {isIncomeMatchesTotal ? (
            <span>Total kas masuk</span>
          ) : (
            <>
              <span className="hidden sm:inline">Total semua bulan {formatRupiah(summary.totalAllTimeIncome)}</span>
              <span className="sm:hidden">Semua: {formatRupiah(summary.totalAllTimeIncome)}</span>
            </>
          )}
        </p>
      </div>

      {/* 3. Total Pengeluaran Kas */}
      <div className="col-span-1 md:col-span-2 xl:col-span-1 flex min-w-0 flex-col justify-between rounded-lg border border-neutral-200 bg-neutral-0 p-2.5 sm:p-4 md:p-5">
        <div>
          <p className="text-xs font-medium text-neutral-500">
            <span className="hidden sm:inline">Pengeluaran ({summary.periodLabel})</span>
            <span className="sm:hidden">Pengeluaran</span>
          </p>
          <p className="num mt-0.5 sm:mt-1 truncate text-base font-bold tracking-tight text-neutral-900 sm:text-xl md:text-[24px] md:leading-[30px]">
            {formatRupiah(summary.totalExpensePeriod)}
          </p>
        </div>
        <p className="num mt-1 truncate text-[11px] sm:text-xs font-medium text-neutral-600">
          {isExpenseMatchesTotal ? (
            <span>Total kas keluar</span>
          ) : (
            <>
              <span className="hidden sm:inline">Total semua bulan {formatRupiah(summary.totalAllTimeExpense)}</span>
              <span className="sm:hidden">Semua: {formatRupiah(summary.totalAllTimeExpense)}</span>
            </>
          )}
        </p>
      </div>

      {/* 4. Mahasiswa Lunas */}
      <div className="col-span-1 md:col-span-3 xl:col-span-1 flex min-w-0 flex-col justify-between rounded-lg border border-neutral-200 bg-neutral-0 p-2.5 sm:p-4 md:p-5">
        <div>
          <p className="text-xs font-medium text-neutral-500">
            <span className="hidden sm:inline">Mahasiswa lunas</span>
            <span className="sm:hidden">Lunas</span>
          </p>
          <p className="num mt-0.5 sm:mt-1 truncate text-xl font-bold tracking-tight text-neutral-900 sm:text-2xl md:text-[28px] md:leading-[34px]">
            {summary.lunasCount}
          </p>
        </div>
        <p className="num mt-1 truncate text-[11px] sm:text-xs font-medium text-success-700">
          <span className="hidden sm:inline">
            {lunasPercent}% dari {summary.activeStudentCount} mahasiswa
          </span>
          <span className="sm:hidden">{lunasPercent}% ({summary.lunasCount}/{summary.activeStudentCount})</span>
        </p>
      </div>

      {/* 5. Mahasiswa Menunggak */}
      <div className="col-span-1 md:col-span-3 xl:col-span-1 flex min-w-0 flex-col justify-between rounded-lg border border-neutral-200 bg-neutral-0 p-2.5 sm:p-4 md:p-5">
        <div>
          <p className="text-xs font-medium text-neutral-500">
            <span className="hidden sm:inline">Mahasiswa menunggak</span>
            <span className="sm:hidden">Menunggak</span>
          </p>
          <p className="num mt-0.5 sm:mt-1 truncate text-xl font-bold tracking-tight text-neutral-900 sm:text-2xl md:text-[28px] md:leading-[34px]">
            {summary.menunggakCount}
          </p>
        </div>
        <p className="num mt-1 truncate text-[11px] sm:text-xs font-medium text-warning-700">
          <span className="hidden sm:inline">
            Total tunggakan {formatRupiah(summary.totalArrears)}
          </span>
          <span className="sm:hidden">
            Tunggakan {formatRupiah(summary.totalArrears)}
          </span>
        </p>
      </div>
    </div>
  );
}
