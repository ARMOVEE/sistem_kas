import React from "react";
import { StudentStatusResult } from "@/types";
import { formatDateID, formatRupiah } from "@/lib/utils/format";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { COPY } from "@/lib/copy";

interface StatusCardProps {
  result: StudentStatusResult;
}

/**
 * Komponen Kartu Status Publik sesuai DESAIN.md bab 6 & bab 7:
 * - Komponen paling menonjol di seluruh aplikasi.
 * - Latar memakai tint status (success.50 atau warning.50), border sesuai status, radius.lg.
 * - Atas: nama mahasiswa (h3) dan NIM (body-sm, text.secondary).
 * - Tengah: judul status display dengan ikon 28 px.
 * - Tiga baris rincian: Total wajib, Sudah bayar, Tunggakan (label kiri, angka kanan tabular).
 * - Bawah: daftar 5 pembayaran terakhir (tanggal kiri, nominal kanan).
 * - Satu momen animasi masuk (200ms), dimatikan saat prefers-reduced-motion.
 */
export function StatusCard({ result }: StatusCardProps) {
  const isLunas = result.status === "LUNAS";

  const cardStyle = isLunas
    ? "bg-success-50 border-success-200"
    : "bg-warning-50 border-warning-200";

  const statusTextColor = isLunas ? "text-success-700" : "text-warning-700";

  return (
    <div className="w-full mt-6 transition-all duration-200 animate-in fade-in slide-in-from-bottom-2">
      {/* Kartu Status Utama */}
      <div
        className={`w-full rounded-lg border p-5 md:p-6 text-left ${cardStyle}`}
        role="region"
        aria-label="Hasil Pengecekan Status Kas"
      >
        {/* Atas: Identitas Mahasiswa */}
        <div className="border-b border-black/5 pb-4">
          <h3 className="text-base md:text-lg font-semibold text-neutral-900">
            {result.fullName}
          </h3>
          <p className="text-sm text-neutral-500 mt-0.5">
            NIM {result.nim}
          </p>
        </div>

        {/* Tengah & Rincian: Responsive Grid (1 kolom di mobile, 2 kolom di desktop) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5 pb-2">
          {/* Sisi Kiri: Status Display & Penjelasan */}
          <div className="flex flex-col justify-center">
            <div className="flex items-center gap-3">
              {isLunas ? (
                <CheckCircle2
                  className="h-7 w-7 shrink-0 text-success-700"
                  aria-hidden="true"
                />
              ) : (
                <AlertCircle
                  className="h-7 w-7 shrink-0 text-warning-700"
                  aria-hidden="true"
                />
              )}
              <span
                className={`text-2xl md:text-3xl font-bold tracking-tight ${statusTextColor}`}
              >
                {isLunas
                  ? "Lunas"
                  : `Menunggak ${formatRupiah(result.arrearsAmount)}`}
              </span>
            </div>
            <p className="text-sm text-neutral-700 mt-2 leading-relaxed">
              {isLunas
                ? COPY.public.resultLunas
                : COPY.public.resultArrears(
                    formatRupiah(result.arrearsAmount),
                    result.unpaidWeeks
                  )}
            </p>
          </div>

          {/* Sisi Kanan: Tiga Baris Rincian */}
          <div className="flex flex-col justify-center gap-2.5 rounded-md bg-neutral-0/80 p-4 border border-black/5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-neutral-500">{COPY.public.summaryTotalDue}</span>
              <span className="num font-semibold text-neutral-900">
                {formatRupiah(result.totalRequired)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-neutral-500">{COPY.public.summaryTotalPaid}</span>
              <span className="num font-semibold text-neutral-900">
                {formatRupiah(result.totalPaid)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm pt-2 border-t border-neutral-200">
              <span className="font-medium text-neutral-900">
                {COPY.public.summaryArrears}
              </span>
              <span className={`num font-bold ${statusTextColor}`}>
                {formatRupiah(result.arrearsAmount)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Riwayat 5 Pembayaran Terakhir */}
      {result.recentPayments && result.recentPayments.length > 0 && (
        <div className="mt-6 rounded-lg border border-neutral-200 bg-neutral-0 p-5 md:p-6 text-left">
          <h4 className="text-sm font-semibold text-neutral-900 mb-3">
            {COPY.public.recentPaymentsTitle}
          </h4>
          <div className="divide-y divide-neutral-200">
            {result.recentPayments.slice(0, 5).map((payment) => (
              <div
                key={payment.id}
                className="flex items-center justify-between py-2.5 text-sm"
              >
                <span className="text-neutral-700">
                  {formatDateID(payment.paid_at)}
                </span>
                <span className="num font-medium text-neutral-900">
                  {formatRupiah(payment.amount)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default StatusCard;
