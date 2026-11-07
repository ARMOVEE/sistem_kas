"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrearItem } from "@/types";
import { formatDateID, formatRupiah } from "@/lib/utils/format";
import { COPY } from "@/lib/copy";
import { Toast } from "@/components/ui/Toast";
import { CheckCircle2, Download, Plus, Search } from "lucide-react";

interface ArrearsClientProps {
  items: ArrearItem[];
  totalArrears: number;
  activeStudentCount: number;
  elapsedWeeks: number;
  weeklyAmount: number;
  classNameLabel: string;
  isReadOnly?: boolean;
}

type DurationFilter = "all" | "over3" | "upto3";

export function ArrearsClient({
  items,
  totalArrears,
  classNameLabel,
  isReadOnly = false,
}: ArrearsClientProps) {
  const [search, setSearch] = useState("");
  const [durationFilter, setDurationFilter] = useState<DurationFilter>("all");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const over3Count = useMemo(
    () => items.filter((i) => i.unpaidWeeks >= 2).length,
    [items]
  );
  const upto3Count = useMemo(
    () => items.filter((i) => i.unpaidWeeks < 2).length,
    [items]
  );

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (durationFilter === "over3" && item.unpaidWeeks < 2) return false;
      if (durationFilter === "upto3" && item.unpaidWeeks >= 2) return false;

      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        item.student.full_name.toLowerCase().includes(q) ||
        item.student.nim.toLowerCase().includes(q)
      );
    });
  }, [items, durationFilter, search]);

  function handleExportCsv() {
    const headers = [
      "No",
      "NIM",
      "Nama Mahasiswa",
      "Total Wajib (Rp)",
      "Sudah Dibayar (Rp)",
      "Bulan Belum Bayar",
      "Sisa Tunggakan (Rp)",
      "Pembayaran Terakhir",
    ];

    const escapeCsv = (val: string | number) => {
      const s = String(val ?? "");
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
    setToastMessage(COPY.admin.reportDownloadedToast);
  }

  return (
    <div className="space-y-5 pb-16 sm:pb-0">
      {/* Header Desktop & Tablet */}
      <div className="hidden items-start justify-between gap-4 sm:flex">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 md:text-[30px] md:leading-[38px]">
            Daftar Tunggakan
          </h1>
          <p className="num mt-1 text-sm text-neutral-500">
            {items.length} mahasiswa menunggak · Total{" "}
            {formatRupiah(totalArrears)}
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={filtered.length === 0}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-brand-600 px-4 text-xs font-semibold text-neutral-0 transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-400 sm:text-sm"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>Unduh CSV</span>
        </button>
      </div>

      {/* Header Mobile */}
      <div className="flex items-center justify-between border-b border-neutral-200 pb-3 sm:hidden">
        <h1 className="text-xl font-semibold tracking-tight text-neutral-900">
          {COPY.admin.navArrears}
        </h1>
        <div className="flex items-center gap-2.5">
          <span className="num text-sm font-medium text-neutral-500">
            {items.length} mhs
          </span>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filtered.length === 0}
            className="inline-flex h-8 items-center gap-1 rounded-md border border-neutral-300 bg-neutral-0 px-2.5 text-xs font-semibold text-neutral-900 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>CSV</span>
          </button>
        </div>
      </div>

      {/* Bar Pencarian & Filter Durasi */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-[320px]">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-400"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Cari nama atau NIM mahasiswa menunggak"
            placeholder="Cari nama atau NIM..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 w-full rounded-md border border-neutral-300 bg-neutral-0 pr-3.5 pl-9 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-brand-600 focus:ring-3 focus:ring-brand-100 focus:outline-none"
          />
        </div>

        <div
          role="group"
          aria-label="Filter durasi tunggakan"
          className="flex flex-wrap items-center gap-2"
        >
          {(
            [
              { key: "all", label: `Semua (${items.length})` },
              { key: "over3", label: `>= 2 bulan (${over3Count})` },
              { key: "upto3", label: `1 bulan (${upto3Count})` },
            ] as const
          ).map((pill) => {
            const active = durationFilter === pill.key;
            return (
              <button
                key={pill.key}
                type="button"
                onClick={() => setDurationFilter(pill.key)}
                className={`num h-9 rounded-full px-3.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-brand-600 text-neutral-0"
                    : "border border-neutral-200 bg-neutral-0 text-neutral-600 hover:bg-neutral-25 hover:text-neutral-900"
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="flex min-h-[220px] flex-col items-center justify-center rounded-lg border border-neutral-200 bg-neutral-0 px-4 py-10 text-center">
          <CheckCircle2
            className="h-7 w-7 text-success-700"
            aria-hidden="true"
          />
          <p className="mt-2.5 text-sm font-medium text-neutral-700">
            {items.length === 0
              ? COPY.admin.emptyArrears
              : "Tidak ada mahasiswa menunggak yang cocok dengan pencarian ini."}
          </p>
        </div>
      ) : (
        <>
          {/* Tabel 5 Kolom Desktop & Tablet */}
          <div className="hidden overflow-hidden rounded-lg border border-neutral-200 bg-neutral-0 p-4 sm:block md:p-5">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="h-11 bg-neutral-25 text-xs font-semibold text-neutral-500">
                  <tr>
                    <th className="rounded-l-md px-4 py-2.5">NIM</th>
                    <th className="px-4 py-2.5">Nama Mahasiswa</th>
                    <th className="px-4 py-2.5">Durasi</th>
                    <th className="px-4 py-2.5 text-right">Tunggakan</th>
                    {!isReadOnly && (
                      <th className="rounded-r-md px-4 py-2.5 text-right">
                        Aksi
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {filtered.map((item) => {
                    const isLongArrears = item.unpaidWeeks >= 2;
                    return (
                      <tr
                        key={item.student.id}
                        className="h-[52px] transition-colors hover:bg-neutral-25"
                      >
                        <td className="num px-4 py-3 text-sm text-neutral-600">
                          {item.student.nim}
                        </td>
                        <td className="px-4 py-3 text-sm font-semibold text-neutral-900">
                          {item.student.full_name}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`num inline-flex h-6 items-center rounded-full border px-2.5 text-xs font-semibold ${
                              isLongArrears
                                ? "border-warning-200 bg-warning-50 text-warning-700"
                                : "border-neutral-200 bg-neutral-100 text-neutral-700"
                            }`}
                          >
                            {item.unpaidWeeks} bulan
                          </span>
                        </td>
                        <td className="num px-4 py-3 text-right text-sm font-medium text-neutral-900">
                          {formatRupiah(item.arrearsAmount)}
                        </td>
                        {!isReadOnly && (
                          <td className="px-4 py-3 text-right">
                            <Link
                              href="/admin/payments"
                              className="text-xs font-semibold text-brand-600 transition-colors hover:text-brand-700"
                            >
                              Catat bayar
                            </Link>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Daftar 2 Baris Mobile */}
          <div className="divide-y divide-neutral-200 rounded-lg border border-neutral-200 bg-neutral-0 px-4 sm:hidden">
            {filtered.map((item) => {
              const isLongArrears = item.unpaidWeeks >= 2;
              return (
                <div key={item.student.id} className="py-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-neutral-900">
                      {item.student.full_name}
                    </p>
                    <span
                      className={`num inline-flex h-6 shrink-0 items-center rounded-full border px-2.5 text-xs font-semibold ${
                        isLongArrears
                          ? "border-warning-200 bg-warning-50 text-warning-700"
                          : "border-neutral-200 bg-neutral-100 text-neutral-700"
                      }`}
                    >
                      {item.unpaidWeeks} bulan
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <span className="num text-xs text-neutral-500">
                      NIM {item.student.nim}
                    </span>
                    <span className="num text-xs font-semibold text-warning-700">
                      Kurang {formatRupiah(item.arrearsAmount)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Mobile Floating Action Button (FAB) */}
      {!isReadOnly && (
        <Link
          href="/admin/payments"
          className="shadow-elevated fixed right-4 bottom-20 z-30 inline-flex h-11 items-center gap-1.5 rounded-full bg-brand-600 px-4 text-xs font-semibold text-neutral-0 transition-colors hover:bg-brand-700 sm:hidden"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{COPY.admin.recordPaymentButton}</span>
        </Link>
      )}

      {toastMessage && (
        <Toast
          isOpen={Boolean(toastMessage)}
          message={toastMessage}
          variant="success"
          onClose={() => setToastMessage(null)}
        />
      )}
    </div>
  );
}
