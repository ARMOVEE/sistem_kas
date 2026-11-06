import React from "react";
import { StudentStatusResult } from "@/types";
import { formatShortDateID, formatRupiah } from "@/lib/utils/format";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { COPY } from "@/lib/copy";

export interface StatusCardProps {
  result: StudentStatusResult;
  onReset?: () => void;
}

/**
 * Komponen Kartu Status Publik sesuai DESAIN.md bab 6 & bab 7 dan layar FigCraft D3:
 * - Latar memakai tint status (success.50 atau warning.50), border sesuai status, radius.lg.
 * - Desktop: 2 kolom dengan garis pemisah vertikal. Mobile: 1 kolom dengan garis pemisah horizontal.
 * - Sisi kiri: Ikon 28px + judul status display ("Lunas" atau "Menunggak"), diikuti identitas mahasiswa & pesan status.
 * - Sisi kanan: Tiga baris rincian (Total wajib, Sudah bayar, Tunggakan) tabular rata kanan.
 * - Kartu terpisah di bawahnya: daftar 5 pembayaran terakhir (tanggal singkat di kiri, nominal di kanan).
 */
export function StatusCard({ result, onReset }: StatusCardProps) {
  const isLunas = result.status === "LUNAS";

  const cardStyle = isLunas
    ? "bg-success-50 border-success-200"
    : "bg-warning-50 border-warning-200";

  const dividerColor = isLunas ? "bg-success-200" : "bg-warning-200";
  const statusTextColor = isLunas ? "text-success-700" : "text-warning-700";

  const recentPayments = (result.recentPayments || []).slice(0, 5);

  return (
    <div className="w-full max-w-[740px] mx-auto transition-all duration-200">
      {onReset && (
        <div className="mb-4 text-left">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-sm cursor-pointer"
          >
            <span aria-hidden="true">&lt;</span>
            <span>{COPY.public.backButton}</span>
          </button>
        </div>
      )}

      {/* Kartu Status Utama */}
      <div
        className={`w-full rounded-lg border p-5 md:p-7 text-left ${cardStyle}`}
        role="region"
        aria-label="Hasil Pengecekan Status Kas"
      >
        <div className="flex flex-col md:grid md:grid-cols-[1.2fr_1px_1fr] md:items-center md:gap-7">
          {/* Sisi Kiri: Judul Status Display & Deskripsi Mahasiswa */}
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
              <h2
                className={`text-[32px] leading-[40px] md:text-[44px] md:leading-[52px] font-bold tracking-[-0.02em] ${statusTextColor}`}
              >
                {isLunas ? "Lunas" : "Menunggak"}
              </h2>
            </div>

            <p className="mt-2.5 text-sm text-neutral-700 leading-relaxed">
              {isLunas
                ? `${result.fullName} · NIM ${result.nim} · Semua iuran sampai minggu ini sudah terbayar.`
                : `${result.fullName} · NIM ${result.nim} · ${result.unpaidWeeks} minggu belum terbayar. Bayar ke bendahara, lalu cek lagi.`}
            </p>
          </div>

          {/* Pemisah Horizontal (Mobile) & Vertikal (Desktop) */}
          <div
            className={`my-4 h-px w-full md:my-0 md:h-full md:min-h-[88px] md:w-px ${dividerColor}`}
            aria-hidden="true"
          />

          {/* Sisi Kanan: Tiga Baris Rincian Kewajiban */}
          <div className="flex flex-col justify-center space-y-2.5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-neutral-700">
                {COPY.public.summaryTotalDue}
              </span>
              <span className="num font-semibold text-neutral-900">
                {formatRupiah(result.totalRequired)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-neutral-700">
                {COPY.public.summaryTotalPaid}
              </span>
              <span className="num font-semibold text-neutral-900">
                {formatRupiah(result.totalPaid)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-neutral-700">
                {COPY.public.summaryArrears}
              </span>
              <span className={`num font-bold ${statusTextColor}`}>
                {formatRupiah(result.arrearsAmount)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Kartu Pembayaran Terakhir */}
      <div className="mt-5 rounded-lg border border-neutral-200 bg-neutral-0 p-5 md:p-7 text-left">
        <h3 className="text-base font-semibold text-neutral-900 mb-4">
          {COPY.public.recentPaymentsTitle} ({recentPayments.length})
        </h3>
        {recentPayments.length > 0 ? (
          <div className="space-y-3">
            {recentPayments.map((payment) => (
              <div
                key={payment.id}
                className="flex items-center justify-between text-sm"
              >
                <span className="text-neutral-500">
                  {formatShortDateID(payment.paid_at)}
                </span>
                <span className="num font-semibold text-neutral-900">
                  {formatRupiah(payment.amount)}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-neutral-500">
            {COPY.public.emptyPayments}
          </p>
        )}
      </div>
    </div>
  );
}

export default StatusCard;
