"use client";

import { useState } from "react";
import { PeriodType } from "@/types";
import { Loader } from "@/components/ui/Loader";
import { Download, FileSpreadsheet, FileText, FileType2 } from "lucide-react";

interface ExportButtonProps {
  period: PeriodType;
  refDate: string;
}

export function ExportButton({ period, refDate }: ExportButtonProps) {
  const [downloadingFormat, setDownloadingFormat] = useState<string | null>(
    null
  );

  const buildUrl = (format: "xlsx" | "docx" | "pdf") =>
    `/api/admin/reports/export?format=${encodeURIComponent(
      format
    )}&period=${encodeURIComponent(period)}&date=${encodeURIComponent(refDate)}`;

  function handleDownloadClick(formatLabel: string) {
    setDownloadingFormat(formatLabel);
    setTimeout(() => {
      setDownloadingFormat(null);
    }, 1800);
  }

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {downloadingFormat && (
        <Loader
          overlay
          label={`Menyiapkan dokumen laporan ${downloadingFormat}...`}
        />
      )}
      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-600">
        <Download className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
        Ekspor Resmi:
      </span>

      <a
        href={buildUrl("xlsx")}
        download
        onClick={() => handleDownloadClick("Excel (.xlsx)")}
        className="neu-card-sm inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-extrabold text-emerald-800 transition hover:-translate-y-0.5 hover:text-emerald-600"
      >
        <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
        Excel (.xlsx)
      </a>

      <a
        href={buildUrl("docx")}
        download
        onClick={() => handleDownloadClick("Word (.docx)")}
        className="neu-card-sm inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-extrabold text-blue-800 transition hover:-translate-y-0.5 hover:text-blue-600"
      >
        <FileText className="h-4 w-4 text-blue-600" />
        Word (.docx)
      </a>

      <a
        href={buildUrl("pdf")}
        download
        onClick={() => handleDownloadClick("PDF (.pdf)")}
        className="neu-card-sm inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-extrabold text-rose-800 transition hover:-translate-y-0.5 hover:text-rose-600"
      >
        <FileType2 className="h-4 w-4 text-rose-600" />
        PDF (.pdf)
      </a>
    </div>
  );
}
