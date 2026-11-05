import { ChartBucket, PeriodType } from "@/types";
import { formatRupiah } from "@/lib/utils/format";
import { BarChart3 } from "lucide-react";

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
  const subtitle =
    period === "week"
      ? "Pemasukan kas per hari (Senin – Minggu)"
      : period === "month"
        ? "Pemasukan kas per minggu dalam bulan ini"
        : "Pemasukan kas per bulan (Januari – Desember)";

  return (
    <section
      aria-label="Grafik Pemasukan Kas"
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
    >
      <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-indigo-600" aria-hidden="true" />
            <h2 className="text-base font-bold text-slate-900">
              Grafik Pemasukan — {periodLabel}
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
        </div>
      </div>

      {/* Bar Chart Responsif */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-7 lg:flex lg:items-end lg:justify-between lg:gap-4">
        {buckets.map((bucket) => {
          const heightPercent =
            bucket.amount > 0
              ? Math.max(12, Math.round((bucket.amount / maxAmount) * 100))
              : 4;

          return (
            <div
              key={bucket.key}
              className="flex flex-1 flex-col items-center rounded-xl border border-slate-100 bg-slate-50/60 p-3 lg:border-0 lg:bg-transparent lg:p-0"
            >
              <span className="mb-1.5 text-center font-mono text-[11px] font-bold text-slate-700">
                {bucket.amount > 0 ? formatRupiah(bucket.amount) : "Rp 0"}
              </span>

              <div className="flex h-36 w-full max-w-[52px] items-end justify-center rounded-xl bg-slate-100 p-1">
                <div
                  style={{ height: `${heightPercent}%` }}
                  className={`w-full rounded-lg transition-all duration-300 ${
                    bucket.amount > 0
                      ? "bg-gradient-to-t from-indigo-600 to-indigo-400 shadow-xs"
                      : "bg-slate-200"
                  }`}
                  title={`${bucket.label}: ${formatRupiah(bucket.amount)} (${
                    bucket.count
                  } transaksi)`}
                />
              </div>

              <span className="mt-2 text-center text-xs font-semibold text-slate-700">
                {bucket.label}
              </span>
              <span className="text-[11px] text-slate-400">
                {bucket.count} transaksi
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

