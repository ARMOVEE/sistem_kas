import { StudentStatusResult } from "@/types";
import { formatDateID, formatRupiah } from "@/lib/utils/format";
import { StatusBadge } from "./StatusBadge";
import { Card } from "@/components/ui/Card";
import { Calendar, Coins, History, Sparkles, UserCheck } from "lucide-react";

interface StatusCardProps {
  result: StudentStatusResult;
}

export function StatusCard({ result }: StatusCardProps) {
  const isLunas = result.status === "LUNAS";

  return (
    <Card
      aria-label="Hasil Pengecekan Status Kas"
      className="mt-8 overflow-hidden p-7 transition-all"
    >
      {/* Header Mahasiswa & Badge Status */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-300/70 pb-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3.5">
          <div
            className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl shadow-md ${
              isLunas
                ? "bg-emerald-600 text-white"
                : "bg-rose-600 text-white"
            }`}
          >
            <UserCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              {result.fullName}
            </h2>
            <p className="text-sm font-semibold text-slate-600">
              NIM/NPM: <span className="font-mono">{result.nim}</span>
              {!result.isActive && (
                <span className="ml-2 rounded bg-slate-300 px-2 py-0.5 text-xs text-slate-800">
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

      {/* Ringkasan Angka dengan Neumorphic Sub-cards */}
      <div className="mt-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Card variant="sm" className="p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Total Wajib ({result.elapsedWeeks} Minggu)
            </p>
            <p className="mt-1 text-xl font-extrabold text-slate-900">
              {formatRupiah(result.totalRequired)}
            </p>
            <p className="mt-0.5 text-xs text-slate-600">
              {formatRupiah(result.weeklyAmount)} / minggu sejak{" "}
              {formatDateID(result.startDate)}
            </p>
          </Card>

          <Card variant="sm" className="p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Total Sudah Dibayar
            </p>
            <p className="mt-1 text-xl font-extrabold text-emerald-700">
              {formatRupiah(result.totalPaid)}
            </p>
            <p className="mt-0.5 text-xs text-slate-600">
              Akumulasi seluruh pembayaran tercatat
            </p>
          </Card>

          <Card variant="inset" className="p-5 sm:col-span-2">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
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
                  <span className="inline-flex items-center gap-1 rounded-xl bg-rose-100 px-3 py-1.5 text-xs font-bold text-rose-800 shadow-xs">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    Belum terbayar: {result.unpaidWeeks} minggu
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-800 shadow-xs">
                    <Coins className="h-3.5 w-3.5" aria-hidden="true" />
                    Tidak ada minggu menunggak
                  </span>
                )}
              </div>
            </div>

            {result.advanceAmount > 0 && (
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-sky-300 bg-sky-100/80 px-3.5 py-2 text-xs font-semibold text-sky-900">
                <Sparkles
                  className="h-4 w-4 shrink-0 text-sky-700"
                  aria-hidden="true"
                />
                <span>
                  Bayar di muka sebesar{" "}
                  <strong>{formatRupiah(result.advanceAmount)}</strong> (setara{" "}
                  {result.advanceWeeks} minggu ke depan).
                </span>
              </div>
            )}
          </Card>
        </div>

        {/* 5 Riwayat Pembayaran Terakhir */}
        <div className="mt-6">
          <div className="mb-3 flex items-center gap-2">
            <History className="h-4 w-4 text-slate-700" aria-hidden="true" />
            <h3 className="text-sm font-bold text-slate-900">
              5 Riwayat Pembayaran Terakhir
            </h3>
          </div>

          {result.recentPayments.length === 0 ? (
            <Card
              variant="inset"
              className="p-4 text-center text-sm text-slate-600"
            >
              Belum ada riwayat pembayaran yang tercatat.
            </Card>
          ) : (
            <Card variant="inset" className="divide-y divide-slate-300/60 p-2">
              <ul>
                {result.recentPayments.map((payment) => (
                  <li
                    key={payment.id}
                    className="flex items-center justify-between gap-4 px-4 py-3 text-sm"
                  >
                    <div>
                      <p className="font-bold text-slate-900">
                        {formatDateID(payment.paid_at)}
                      </p>
                      {payment.note && (
                        <p className="text-xs text-slate-600">{payment.note}</p>
                      )}
                    </div>
                    <span className="font-mono font-extrabold text-emerald-700">
                      + {formatRupiah(payment.amount)}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
    </Card>
  );
}
