import { StudentStatusResult } from "@/types";
import { formatDateID, formatRupiah } from "@/lib/utils/format";
import { StatusBadge } from "./StatusBadge";
import { Calendar, Coins, History, Sparkles, UserCheck } from "lucide-react";

interface StatusCardProps {
  result: StudentStatusResult;
}

export function StatusCard({ result }: StatusCardProps) {
  const isLunas = result.status === "LUNAS";

  return (
    <section
      aria-label="Hasil Pengecekan Status Kas"
      className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all"
    >
      {/* Header Mahasiswa & Badge Status */}
      <div
        className={`flex flex-col justify-between gap-4 border-b px-6 py-5 sm:flex-row sm:items-center ${
          isLunas
            ? "border-emerald-100 bg-emerald-50/60"
            : "border-rose-100 bg-rose-50/60"
        }`}
      >
        <div className="flex items-start gap-3">
          <div
            className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              isLunas
                ? "bg-emerald-600 text-white"
                : "bg-rose-600 text-white"
            }`}
          >
            <UserCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {result.fullName}
            </h2>
            <p className="text-sm font-medium text-slate-600">
              NIM/NPM: <span className="font-mono">{result.nim}</span>
              {!result.isActive && (
                <span className="ml-2 rounded bg-slate-200 px-2 py-0.5 text-xs text-slate-700">
                  Nonaktif
                </span>
              )}
            </p>
          </div>
        </div>
        <div className="self-start sm:self-center">
          <StatusBadge status={result.status} />
        </div>
      </div>

      {/* Ringkasan Angka */}
      <div className="p-6">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Wajib ({result.elapsedWeeks} Minggu)
            </p>
            <p className="mt-1 text-xl font-bold text-slate-900">
              {formatRupiah(result.totalRequired)}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              {formatRupiah(result.weeklyAmount)} / minggu sejak{" "}
              {formatDateID(result.startDate)}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Sudah Dibayar
            </p>
            <p className="mt-1 text-xl font-bold text-emerald-700">
              {formatRupiah(result.totalPaid)}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Akumulasi seluruh pembayaran tercatat
            </p>
          </div>

          <div
            className={`rounded-xl border p-4 sm:col-span-2 ${
              isLunas
                ? "border-emerald-200 bg-emerald-50/50"
                : "border-rose-200 bg-rose-50/50"
            }`}
          >
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                  {isLunas ? "Sisa Tunggakan" : "Sisa Tunggakan Wajib Dibayar"}
                </p>
                <p
                  className={`mt-1 text-2xl font-extrabold ${
                    isLunas ? "text-emerald-700" : "text-rose-700"
                  }`}
                >
                  {formatRupiah(result.arrearsAmount)}
                </p>
              </div>
              <div className="text-left sm:text-right">
                {result.unpaidWeeks > 0 ? (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-rose-100 px-3 py-1.5 text-xs font-bold text-rose-800">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    Belum terbayar: {result.unpaidWeeks} minggu
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-800">
                    <Coins className="h-3.5 w-3.5" aria-hidden="true" />
                    Tidak ada minggu menunggak
                  </span>
                )}
              </div>
            </div>

            {result.advanceAmount > 0 && (
              <div className="mt-3 flex items-center gap-2 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-900">
                <Sparkles className="h-4 w-4 shrink-0 text-sky-600" aria-hidden="true" />
                <span>
                  Bayar di muka sebesar{" "}
                  <strong>{formatRupiah(result.advanceAmount)}</strong> (setara{" "}
                  {result.advanceWeeks} minggu ke depan).
                </span>
              </div>
            )}
          </div>
        </div>

        {/* 5 Riwayat Pembayaran Terakhir */}
        <div className="mt-6">
          <div className="mb-3 flex items-center gap-2">
            <History className="h-4 w-4 text-slate-500" aria-hidden="true" />
            <h3 className="text-sm font-bold text-slate-800">
              5 Riwayat Pembayaran Terakhir
            </h3>
          </div>

          {result.recentPayments.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-center text-sm text-slate-500">
              Belum ada riwayat pembayaran yang tercatat.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
              {result.recentPayments.map((payment) => (
                <li
                  key={payment.id}
                  className="flex items-center justify-between gap-4 px-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-slate-800">
                      {formatDateID(payment.paid_at)}
                    </p>
                    {payment.note && (
                      <p className="text-xs text-slate-500">{payment.note}</p>
                    )}
                  </div>
                  <span className="font-mono font-bold text-emerald-700">
                    + {formatRupiah(payment.amount)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

