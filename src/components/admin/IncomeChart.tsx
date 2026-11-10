import Link from "next/link";
import { ChartBucket, PeriodType } from "@/types";
import { formatRupiah, getJakartaTodayISO } from "@/lib/utils/format";
import { COPY } from "@/lib/copy";
import { Plus } from "lucide-react";

interface IncomeChartProps {
  period: PeriodType;
  periodLabel: string;
  buckets: ChartBucket[];
  prevBuckets?: ChartBucket[];
  todayISO?: string;
}

function formatCompactRupiah(amount: number): string {
  if (amount <= 0) return "Rp 0";
  if (amount >= 1_000_000) {
    const jt = amount / 1_000_000;
    return `Rp ${Number.isInteger(jt) ? jt : jt.toFixed(1).replace(".", ",")}jt`;
  }
  if (amount >= 1_000) {
    return `Rp ${Math.round(amount / 1_000)}rb`;
  }
  return `Rp ${amount}`;
}

function getShortBucketLabel(
  period: PeriodType,
  label: string,
  index: number
): {
  desktop: string;
  mobile: string;
} {
  if (period === "week") {
    const dayShort = label.slice(0, 3);
    return { desktop: dayShort, mobile: dayShort };
  }
  if (period === "month") {
    return {
      desktop: `Mgg ${index + 1}`,
      mobile: `Mgg ${index + 1}`,
    };
  }
  return { desktop: label, mobile: label };
}

function resolveTodayBucketIndex(
  period: PeriodType,
  buckets: ChartBucket[],
  todayISO: string
): number {
  if (buckets.length === 0) return 0;

  if (period === "week") {
    const exactIdx = buckets.findIndex((b) => b.key === todayISO);
    if (exactIdx !== -1) return exactIdx;
    const parts = todayISO.split("-").map(Number);
    const dt = new Date(
      Date.UTC(parts[0] || 2026, (parts[1] || 1) - 1, parts[2] || 1)
    );
    const dow = dt.getUTCDay();
    return dow === 0 ? 6 : dow - 1;
  }

  if (period === "month") {
    const day = Number(todayISO.slice(8, 10)) || 1;
    return Math.min(buckets.length - 1, Math.floor((day - 1) / 7));
  }

  const monthIdx = (Number(todayISO.slice(5, 7)) || 1) - 1;
  return Math.max(0, Math.min(buckets.length - 1, monthIdx));
}

export function IncomeChart({
  period,
  periodLabel,
  buckets,
  prevBuckets = [],
  todayISO = getJakartaTodayISO(),
}: IncomeChartProps) {
  const totalAmount = buckets.reduce((sum, b) => sum + b.amount, 0);
  const totalCount = buckets.reduce((sum, b) => sum + b.count, 0);

  const rawMax = Math.max(
    ...buckets.map((b) => b.amount),
    ...prevBuckets.map((b) => b.amount),
    20000
  );
  // Bulatkan max ke kelipatan 20.000 agar 4 garis grid rapi
  const maxAmount = Math.ceil(rawMax / 20000) * 20000;
  const yTicks = [
    maxAmount,
    Math.round(maxAmount * 0.75),
    Math.round(maxAmount * 0.5),
    Math.round(maxAmount * 0.25),
    0,
  ];

  const chartTitle =
    period === "week"
      ? "Pemasukan kas per hari"
      : period === "month"
        ? "Pemasukan kas per minggu"
        : "Pemasukan kas per bulan";

  const todayBucketIndex = resolveTodayBucketIndex(period, buckets, todayISO);

  return (
    <section
      aria-label={chartTitle}
      className="flex flex-col justify-between overflow-hidden rounded-lg border border-neutral-200 bg-neutral-0 p-2.5 sm:p-5 md:p-6"
    >
      {/* Header Grafik */}
      <div className="mb-2.5 sm:mb-6 flex flex-col justify-between gap-1.5 sm:gap-2 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-sm sm:text-base font-semibold text-neutral-900 md:text-lg">
            {chartTitle}
          </h2>
          <p className="sr-only">
            Ringkasan grafik pemasukan kas periode {periodLabel}: total{" "}
            {formatRupiah(totalAmount)} dari {totalCount} transaksi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-neutral-500 sm:text-xs">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-brand-600 shrink-0" aria-hidden="true" />
            <span>Berjalan</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-brand-400 shrink-0" aria-hidden="true" />
            <span>Lalu</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-[2px] bg-red-500 shrink-0" aria-hidden="true" />
            <span>Hari ini</span>
          </span>
        </div>
      </div>

      {/* Empty State jika belum ada pembayaran di periode ini */}
      {totalCount === 0 ? (
        <div className="flex min-h-[200px] sm:min-h-[240px] flex-col items-center justify-center rounded-md border border-dashed border-neutral-200 bg-neutral-50 px-4 py-8 sm:py-10 text-center">
          <p className="text-sm font-medium text-neutral-600">
            {COPY.admin.emptyDashboard}
          </p>
          <Link
            href="/admin/payments"
            className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-md bg-brand-600 px-3.5 text-xs font-semibold text-neutral-0 transition-colors hover:bg-brand-700"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {COPY.admin.recordPaymentButton}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-[38px_minmax(0,1fr)] gap-2 sm:grid-cols-[60px_minmax(0,1fr)] sm:gap-3 overflow-hidden">
          {/* Y-Axis Labels */}
          <div
            className="flex h-36 sm:h-52 flex-col justify-between text-right text-[10px] text-neutral-500 sm:text-xs"
            aria-hidden="true"
          >
            {yTicks.map((val, i) => (
              <span key={i} className="num leading-none">
                {formatCompactRupiah(val)}
              </span>
            ))}
          </div>

          {/* Plot Area & X-Axis */}
          <div className="flex flex-col min-w-0 overflow-hidden">
            <div className="relative h-36 sm:h-52 w-full overflow-hidden">
              {/* Grid Lines Horizontal (neutral.100, dasar neutral.200) */}
              <div
                className="pointer-events-none absolute inset-0 flex flex-col justify-between"
                aria-hidden="true"
              >
                <div className="w-full border-t border-neutral-100" />
                <div className="w-full border-t border-neutral-100" />
                <div className="w-full border-t border-neutral-100" />
                <div className="w-full border-t border-neutral-100" />
                <div className="w-full border-t border-neutral-200" />
              </div>

              {/* Bar Columns */}
              <div className="relative z-10 flex h-full items-end justify-around gap-1.5 px-1 sm:gap-3 sm:px-3">
                {buckets.map((bucket, idx) => {
                  const prevBucket = prevBuckets[idx];
                  const prevAmount = prevBucket ? prevBucket.amount : 0;

                  const currentHeightPercent =
                    bucket.amount > 0
                      ? Math.max(
                          6,
                          Math.round((bucket.amount / maxAmount) * 92)
                        )
                      : 0;

                  const prevHeightPercent =
                    prevAmount > 0
                      ? Math.max(6, Math.round((prevAmount / maxAmount) * 92))
                      : 0;

                  const isTodayBucket = idx === todayBucketIndex;

                  return (
                    <div
                      key={bucket.key}
                      className="group relative flex h-full flex-1 items-end justify-center gap-1"
                    >
                      {/* Tooltip Kartu neutral.0 dengan border neutral.200 */}
                      <div
                        role="tooltip"
                        className="pointer-events-none invisible absolute bottom-full left-1/2 z-30 mb-2 -translate-x-1/2 whitespace-nowrap rounded-md border border-neutral-200 bg-neutral-0 px-3 py-2 text-left shadow-sm transition-opacity group-hover:visible group-focus-within:visible"
                      >
                        <p className="text-[11px] font-medium text-neutral-500">
                          {bucket.label}
                        </p>
                        <p className="num mt-0.5 text-xs font-bold text-neutral-900">
                          {formatRupiah(bucket.amount)}
                        </p>
                        <p className="num text-[11px] text-neutral-500">
                          {bucket.count} transaksi
                        </p>
                      </div>

                      {/* Bar Pembanding Periode Lalu (brand.400) */}
                      <div
                        style={{
                          height: `${
                            prevHeightPercent > 0 ? prevHeightPercent : 4
                          }%`,
                        }}
                        className={`w-2 rounded-t-[3px] transition-colors sm:w-3.5 md:w-4 ${
                          prevAmount > 0 ? "bg-brand-400" : "bg-neutral-100"
                        }`}
                        aria-hidden="true"
                      />

                      {/* Bar Periode Berjalan (brand.600) */}
                      <button
                        type="button"
                        aria-label={`${bucket.label}: ${formatRupiah(bucket.amount)}, ${bucket.count} transaksi`}
                        style={{
                          height: `${
                            currentHeightPercent > 0 ? currentHeightPercent : 4
                          }%`,
                        }}
                        className={`relative z-10 w-2 rounded-t-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 sm:w-3.5 md:w-4 ${
                          bucket.amount > 0
                            ? "bg-brand-600 hover:bg-brand-700"
                            : "bg-neutral-200"
                        }`}
                      />

                      {/* Garis vertikal penanda hari ini (1.5px red.500) */}
                      {isTodayBucket && (
                        <div
                          className="pointer-events-none absolute inset-y-0 right-1 z-20 w-[1.5px] bg-red-500 sm:right-1.5"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Axis Labels Horizontal */}
            <div
              className="mt-2.5 flex items-center justify-around gap-1.5 px-1 sm:gap-3 sm:px-3"
              aria-hidden="true"
            >
              {buckets.map((bucket, idx) => {
                const shortLabel = getShortBucketLabel(
                  period,
                  bucket.label,
                  idx
                );
                const isTodayBucket = idx === todayBucketIndex;
                return (
                  <div
                    key={`${bucket.key}-label`}
                    className="flex-1 text-center text-xs text-neutral-500"
                  >
                    <span
                      className={`hidden sm:inline ${
                        isTodayBucket ? "font-semibold text-neutral-900" : ""
                      }`}
                    >
                      {shortLabel.desktop}
                    </span>
                    <span
                      className={`text-[10px] sm:hidden leading-none ${
                        isTodayBucket ? "font-semibold text-neutral-900" : ""
                      }`}
                    >
                      {shortLabel.mobile}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tabel Data Tersembunyi untuk Pembaca Layar */}
      <table className="sr-only">
        <caption>
          Data pemasukan kas {periodLabel} ({chartTitle})
        </caption>
        <thead>
          <tr>
            <th scope="col">Periode</th>
            <th scope="col">Nominal Pemasukan</th>
            <th scope="col">Jumlah Transaksi</th>
          </tr>
        </thead>
        <tbody>
          {buckets.map((bucket) => (
            <tr key={bucket.key}>
              <td>{bucket.label}</td>
              <td>{formatRupiah(bucket.amount)}</td>
              <td>{bucket.count} transaksi</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
