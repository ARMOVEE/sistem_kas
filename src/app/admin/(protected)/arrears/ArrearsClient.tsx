"use client";

import { useState } from "react";
import { ArrearItem } from "@/types";
import { formatDateID, formatRupiah } from "@/lib/utils/format";
import { Download, Search, AlertTriangle, CheckCircle2 } from "lucide-react";

interface ArrearsClientProps {
  items: ArrearItem[];
  totalArrears: number;
  elapsedWeeks: number;
  weeklyAmount: number;
  classNameLabel: string;
}

export function ArrearsClient({
  items,
  totalArrears,
  elapsedWeeks,
  weeklyAmount,
  classNameLabel,
}: ArrearsClientProps) {
  const [search, setSearch] = useState("");

  const filtered = items.filter((item) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      item.student.full_name.toLowerCase().includes(q) ||
      item.student.nim.toLowerCase().includes(q)
    );
  });

  function handleExportCsv() {
    const headers = [
      "No",
      "NIM",
      "Nama Mahasiswa",
      "Total Wajib (Rp)",
      "Sudah Dibayar (Rp)",
      "Minggu Belum Bayar",
      "Sisa Tunggakan (Rp)",
      "Pembayaran Terakhir",
    ];

    const escapeCsv = (val: string | number) => {
      const s = String(val ?? "");
      // Hindari CSV formula injection
      const sanitized = /^[=+\-@]/.test(s) ? `'${s}` : s;
      return `"${sanitized.replace(/"/g, '""')}"`;
    };

    const rows = filtered.map((item, idx) => [
      idx + 1,
      item.student.nim,
      item.student.full_name,
      item.totalRequired,
      item.totalPaid,
      item.unpaidWeeks,
      item.arrearsAmount,
      item.lastPaymentDate ? formatDateID(item.lastPaymentDate) : "Belum pernah",
    ]);

    const csvContent = [
      headers.map(escapeCsv).join(","),
      ...rows.map((r) => r.map(escapeCsv).join(",")),
    ].join("\r\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `daftar-tunggakan_${classNameLabel
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      {/* Banner Ringkasan Tunggakan */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-rose-200 bg-rose-50/60 p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-600 text-white">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-rose-700">
              Total Tunggakan ({items.length} Mahasiswa)
            </p>
            <p className="mt-0.5 text-2xl font-extrabold text-rose-900">
              {formatRupiah(totalArrears)}
            </p>
            <p className="mt-0.5 text-xs text-rose-700">
              Minggu berjalan: {elapsedWeeks} minggu ×{" "}
              {formatRupiah(weeklyAmount)}/minggu
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={filtered.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-slate-800 disabled:opacity-50"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Ekspor Tunggakan ke CSV
        </button>
      </div>

      {/* Tabel Daftar Tunggakan */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Rincian Mahasiswa Menunggak ({filtered.length})
            </h2>
            <p className="text-xs text-slate-500">
              Diurutkan dari nominal tunggakan terbesar.
            </p>
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <input
              type="search"
              placeholder="Cari nama atau NIM..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-xl border border-slate-300 py-1.5 pr-3 pl-9 text-xs sm:text-sm"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-600">
              <tr>
                <th className="px-5 py-3">No</th>
                <th className="px-5 py-3">NIM</th>
                <th className="px-5 py-3">Nama Mahasiswa</th>
                <th className="px-5 py-3 text-right">Total Wajib</th>
                <th className="px-5 py-3 text-right">Sudah Dibayar</th>
                <th className="px-5 py-3 text-center">Minggu Menunggak</th>
                <th className="px-5 py-3 text-right">Sisa Tunggakan</th>
                <th className="px-5 py-3">Bayar Terakhir</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-10 text-center text-sm text-slate-500"
                  >
                    <div className="inline-flex items-center gap-2 font-semibold text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" />
                      Tidak ada mahasiswa menunggak pada pencarian ini.
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((item, idx) => (
                  <tr key={item.student.id} className="hover:bg-slate-50/80">
                    <td className="px-5 py-3 text-xs text-slate-500">
                      {idx + 1}
                    </td>
                    <td className="px-5 py-3 font-mono text-xs font-semibold text-slate-700">
                      {item.student.nim}
                    </td>
                    <td className="px-5 py-3 font-semibold text-slate-900">
                      {item.student.full_name}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-slate-700">
                      {formatRupiah(item.totalRequired)}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-emerald-700">
                      {formatRupiah(item.totalPaid)}
                    </td>
                    <td className="px-5 py-3 text-center">
                      <span className="inline-flex rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-800">
                        {item.unpaidWeeks} minggu
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right font-mono font-bold text-rose-700">
                      {formatRupiah(item.arrearsAmount)}
                    </td>
                    <td className="px-5 py-3 text-xs text-slate-500">
                      {item.lastPaymentDate
                        ? formatDateID(item.lastPaymentDate)
                        : "Belum pernah"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

