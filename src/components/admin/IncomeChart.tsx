import { ChartBucket, PeriodType } from "@/types";
import { formatRupiah } from "@/lib/utils/format";
import { BarChart3, TrendingUp } from "lucide-react";

interface IncomeChartProps {
  period: PeriodType;
  periodLabel: string;
  buckets: ChartBucket[];
}

export function IncomeChart({
  period,
  periodLabel,
  buckets,
}: IncomeChartProps) {
  const maxAmount = Math.max(...buckets.map((b) => b.amount), 5000);
  const totalAmount = buckets.reduce((sum, b) => sum + b.amount, 0);
  const subtitle =
    period === "week"
      ? "Distribusi pemasukan kas per hari (Senin – Minggu)"
      : period === "month"
        ? "Distribusi pemasukan kas per minggu dalam bulan berjalan"
        : "Distribusi pemasukan kas per bulan (Januari – Desember)";

  return (
    <section
      aria-label="Grafik Pemasukan Kas"
      className="neu-card relative overflow-hidden p-6 sm:p-7"
    >
      <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
            <BarChart3 className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-900 sm:text-lg">
              Visualisasi Pemasukan — {periodLabel}
            </h2>
            <p className="text-xs text-slate-500">{subtitle}</p>
          </div>
        </div>

        <div className="neu-inset inline-flex items-center gap-2 self-start px-4 py-2 text-xs font-bold text-slate-700 sm:self-center">
          <TrendingUp className="h-4 w-4 text-emerald-600" />
          <span>Total Grafik:</span>
          <span className="font-mono font-black text-indigo-700">
            {formatRupiah(totalAmount)}
          </span>
        </div>
      </div>

      {/* Bar Chart Responsif */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 md:grid-cols-7 lg:flex lg:items-end lg:justify-between lg:gap-4">
        {buckets.map((bucket) => {
          const heightPercent =
            bucket.amount > 0
              ? Math.max(14, Math.round((bucket.amount / maxAmount) * 100))
              : 6;

          const isPeak = bucket.amount > 0 && bucket.amount === maxAmount;

          return (
            <div
              key={bucket.key}
              className="group flex flex-1 flex-col items-center rounded-2xl p-2 transition hover:bg-white/60"
            >
              <span
                className={`mb-2 rounded-lg px-2 py-0.5 text-center font-mono text-[11px] font-extrabold transition ${
                  isPeak
                    ? "bg-indigo-600 text-white shadow-xs"
                    : bucket.amount > 0
                      ? "bg-indigo-50 text-indigo-800"
                      : "text-slate-400"
                }`}
              >
                {bucket.amount > 0 ? formatRupiah(bucket.amount) : "Rp 0"}
              </span>

              <div className="neu-inset flex h-44 w-full max-w-[56px] items-end justify-center p-1.5">
                <div
                  style={{ height: `${heightPercent}%` }}
                  className={`w-full rounded-xl transition-all duration-500 ${
                    isPeak
                      ? "bg-gradient-to-t from-indigo-700 via-indigo-500 to-cyan-400 shadow-md shadow-indigo-500/30"
                      : bucket.amount > 0
                        ? "bg-gradient-to-t from-indigo-600 to-indigo-400"
                        : "bg-slate-300/70"
                  }`}
                  title={`${bucket.label}: ${formatRupiah(bucket.amount)} (${
                    bucket.count
                  } transaksi)`}
                />
              </div>

              <span className="mt-2.5 text-center text-xs font-extrabold text-slate-800">
                {bucket.label}
              </span>
              <span className="mt-0.5 text-[11px] font-medium text-slate-500">
                {bucket.count} setoran
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
