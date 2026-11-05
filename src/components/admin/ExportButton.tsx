"use client";

import { PeriodType } from "@/types";
import { Download, FileSpreadsheet, FileText, FileType2 } from "lucide-react";

interface ExportButtonProps {
  period: PeriodType;
  refDate: string;
}

export function ExportButton({ period, refDate }: ExportButtonProps) {
  const buildUrl = (format: "xlsx" | "docx" | "pdf") =>
    `/api/admin/reports/export?format=${encodeURIComponent(
      format
    )}&period=${encodeURIComponent(period)}&date=${encodeURIComponent(refDate)}`;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600">
        <Download className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
        Unduh Laporan:
      </span>

      <a
        href={buildUrl("xlsx")}
        download
        className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100"
      >
        <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
        Excel (.xlsx)
      </a>

      <a
        href={buildUrl("docx")}
        download
        className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-800 transition hover:bg-blue-100"
      >
        <FileText className="h-4 w-4 text-blue-600" />
        Word (.docx)
      </a>

      <a
        href={buildUrl("pdf")}
        download
        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-800 transition hover:bg-rose-100"
      >
        <FileType2 className="h-4 w-4 text-rose-600" />
        PDF (.pdf)
      </a>
    </div>
  );
}
