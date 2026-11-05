import { StudentStatusResult } from "@/types";
import { formatDateID, formatRupiah } from "@/lib/utils/format";
import { StatusBadge } from "./StatusBadge";
import { Card } from "@/components/ui/Card";
import {
  Calendar,
  Coins,
  History,
  Sparkles,
  CheckCircle2,
  CreditCard,
  TrendingUp,
} from "lucide-react";

interface StatusCardProps {
  result: StudentStatusResult;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ""}${parts[parts.length - 1][0] || ""}`.toUpperCase();
}

export function StatusCard({ result }: StatusCardProps) {
  const isLunas = result.status === "LUNAS";
  const progressPercent =
    result.totalRequired > 0
      ? Math.min(100, Math.round((result.totalPaid / result.totalRequired) * 100))
      : 100;

  return (
    <Card
      aria-label="Hasil Pengecekan Status Kas"
      className="mt-8 overflow-hidden p-0 transition-all duration-300"
    >
      {/* Digital Member Pass Header */}
      <div
        className={`relative overflow-hidden px-6 py-7 text-white sm:px-8 ${
          isLunas
            ? "bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700"
            : "bg-gradient-to-br from-rose-600 via-red-600 to-orange-600"
        }`}
      >
        {/* Decorative background circles */}
        <div className="pointer-events-none absolute -top-12 -right-12 h-40 w-40 rounded-full bg-white/10 blur-xl" />
        <div className="pointer-events-none absolute -bottom-10 -left-10 h-32 w-32 rounded-full bg-black/10 blur-xl" />

        <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-lg font-black tracking-tight text-white shadow-inner ring-1 ring-white/30 backdrop-blur-md">
              {getInitials(result.fullName)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-white/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-white/90">
                  Kartu Kas Digital C3.25
                </span>
                {!result.isActive && (
                  <span className="rounded-md bg-slate-900/50 px-2 py-0.5 text-[10px] font-bold uppercase">
                    Nonaktif
                  </span>
                )}
              </div>
              <h2 className="mt-1 text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                {result.fullName}
              </h2>
              <p className="mt-0.5 flex items-center gap-1.5 font-mono text-xs font-medium text-white/85">
                <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                NPM: {result.nim}
              </p>
            </div>
          </div>

          <div className="self-start sm:self-center">
            <StatusBadge status={result.status} />
          </div>
        </div>

        {/* Progress Bar Pelunasan */}
        <div className="relative mt-6 rounded-2xl bg-black/20 p-3.5 backdrop-blur-xs">
          <div className="flex items-center justify-between text-xs font-bold text-white/95">
            <span>Progres Pelunasan Kas ({result.elapsedWeeks} Minggu)</span>
            <span className="font-mono">{progressPercent}% Terpenuhi</span>
          </div>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white/20">
            <div
              style={{ width: `${progressPercent}%` }}
              className="h-full rounded-full bg-white transition-all duration-500"
            />
          </div>
        </div>
      </div>

      {/* Ringkasan Angka */}
      <div className="p-6 sm:p-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Card variant="sm" className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Total Kewajiban
              </p>
              <span className="rounded-lg bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-indigo-700">
                {result.elapsedWeeks} Minggu
              </span>
            </div>
            <p className="mt-2 font-mono text-2xl font-black text-slate-900">
              {formatRupiah(result.totalRequired)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {formatRupiah(result.weeklyAmount)}/minggu sejak{" "}
              {formatDateID(result.startDate)}
            </p>
          </Card>

          <Card variant="sm" className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Total Sudah Dibayar
              </p>
              <span className="rounded-lg bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                Terverifikasi
              </span>
            </div>
            <p className="mt-2 font-mono text-2xl font-black text-emerald-600">
              {formatRupiah(result.totalPaid)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Akumulasi seluruh pembayaran masuk
            </p>
          </Card>

          <Card
            variant="inset"
            className="p-5 sm:col-span-2"
          >
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  {isLunas
                    ? "Status Tagihan Saat Ini"
                    : "Sisa Tunggakan Wajib Dibayar"}
                </p>
                <p
                  className={`mt-1 font-mono text-3xl font-black ${
                    isLunas ? "text-emerald-600" : "text-rose-600"
                  }`}
                >
                  {formatRupiah(result.arrearsAmount)}
                </p>
              </div>
              <div className="text-left sm:text-right">
                {result.unpaidWeeks > 0 ? (
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-rose-100 px-3.5 py-2 text-xs font-extrabold text-rose-800 shadow-xs ring-1 ring-rose-300">
                    <Calendar className="h-4 w-4 text-rose-600" aria-hidden="true" />
                    Menunggak {result.unpaidWeeks} Minggu
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-100 px-3.5 py-2 text-xs font-extrabold text-emerald-800 shadow-xs ring-1 ring-emerald-300">
                    <Coins className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                    Bebas Tunggakan Mingguan
                  </span>
                )}
              </div>
            </div>

            {result.advanceAmount > 0 && (
              <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-indigo-200 bg-indigo-50/90 px-4 py-3 text-xs font-semibold text-indigo-950">
                <Sparkles
                  className="h-4 w-4 shrink-0 text-indigo-600"
                  aria-hidden="true"
                />
                <span>
                  Luar biasa! Anda memiliki saldo{" "}
                  <strong>bayar di muka sebesar {formatRupiah(result.advanceAmount)}</strong>{" "}
                  (mencakup {result.advanceWeeks} minggu ke depan).
                </span>
              </div>
            )}
          </Card>
        </div>

        {/* 5 Riwayat Pembayaran Terakhir */}
        <div className="mt-7">
          <div className="mb-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              <h3 className="text-sm font-extrabold text-slate-900">
                5 Riwayat Pembayaran Terakhir
              </h3>
            </div>
            <span className="text-xs font-medium text-slate-500">
              {result.recentPayments.length} transaksi ditampilkan
            </span>
          </div>

          {result.recentPayments.length === 0 ? (
            <Card
              variant="inset"
              className="p-6 text-center text-sm font-medium text-slate-500"
            >
              Belum ada riwayat pembayaran yang tercatat untuk mahasiswa ini.
            </Card>
          ) : (
            <div className="space-y-2.5">
              {result.recentPayments.map((payment) => (
                <Card
                  key={payment.id}
                  variant="sm"
                  className="flex items-center justify-between gap-4 px-4 py-3.5 text-sm"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">
                        {formatDateID(payment.paid_at)}
                      </p>
                      <p className="text-xs text-slate-500">
                        {payment.note || "Setoran Kas Mingguan"}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-3 py-1 font-mono text-sm font-extrabold text-emerald-700 ring-1 ring-emerald-200">
                    <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />+{" "}
                    {formatRupiah(payment.amount)}
                  </span>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
