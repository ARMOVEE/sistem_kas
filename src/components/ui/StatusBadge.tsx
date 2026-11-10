import React from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { formatRupiah } from "@/lib/utils/format";
import { StudentKasStatus } from "@/types";

export interface StatusBadgeProps {
  status: StudentKasStatus | "lunas" | "sebagian" | "belum_bayar" | "menunggak";
  shortfallAmount?: number;
  className?: string;
}

/**
 * StatusBadge sesuai spesifikasi DESAIN.md bab 6:
 * - Lunas: latar success.50, border success.200, teks success.700, ikon CheckCircle2
 * - Sebagian: latar warning.50, border warning.200, teks warning.700, ikon AlertCircle (opsional sisa kekurangan)
 * - Belum Bayar / Menunggak: latar warning.50, border warning.200, teks warning.700, ikon AlertCircle
 * - Bentuk pill (rounded-full), tinggi 28px (h-7), teks 14px font-medium.
 */
export function StatusBadge({
  status,
  shortfallAmount,
  className = "",
}: StatusBadgeProps) {
  const norm = (status || "").toUpperCase();

  if (norm === "LUNAS") {
    return (
      <span
        role="status"
        aria-label="Status pembayaran: Lunas"
        className={`inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full border border-success-200 bg-success-50 text-sm font-medium text-success-700 select-none ${className}`.trim()}
      >
        <CheckCircle2
          className="h-4 w-4 shrink-0 text-success-700"
          aria-hidden="true"
        />
        <span>Lunas</span>
      </span>
    );
  }

  if (norm === "SEBAGIAN") {
    const label =
      shortfallAmount && shortfallAmount > 0
        ? `Sebagian (sisa ${formatRupiah(shortfallAmount)})`
        : "Sebagian";
    return (
      <span
        role="status"
        aria-label={`Status pembayaran: ${label}`}
        className={`inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full border border-warning-200 bg-warning-50 text-sm font-medium text-warning-700 select-none ${className}`.trim()}
      >
        <AlertCircle
          className="h-4 w-4 shrink-0 text-warning-700"
          aria-hidden="true"
        />
        <span>{label}</span>
      </span>
    );
  }

  // BELUM_BAYAR atau MENUNGGAK
  return (
    <span
      role="status"
      aria-label="Status pembayaran: Belum Bayar"
      className={`inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full border border-warning-200 bg-warning-50 text-sm font-medium text-warning-700 select-none ${className}`.trim()}
    >
      <AlertCircle
        className="h-4 w-4 shrink-0 text-warning-700"
        aria-hidden="true"
      />
      <span>Belum Bayar</span>
    </span>
  );
}

export default StatusBadge;
