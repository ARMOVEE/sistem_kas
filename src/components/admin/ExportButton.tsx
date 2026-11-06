"use client";

import { useEffect, useRef, useState } from "react";
import { PeriodType } from "@/types";
import { COPY } from "@/lib/copy";
import { Toast } from "@/components/ui/Toast";
import {
  ChevronDown,
  Download,
  FileSpreadsheet,
  FileText,
  Loader2,
} from "lucide-react";

interface ExportButtonProps {
  period: PeriodType;
  refDate: string;
}

type ExportFormat = "xlsx" | "docx" | "pdf";

const EXPORT_ITEMS: {
  format: ExportFormat;
  label: string;
  icon: typeof FileText;
}[] = [
  { format: "xlsx", label: COPY.admin.exportExcel, icon: FileSpreadsheet },
  { format: "docx", label: COPY.admin.exportWord, icon: FileText },
  { format: "pdf", label: COPY.admin.exportPdf, icon: FileText },
];

export function ExportButton({ period, refDate }: ExportButtonProps) {
  const [open, setOpen] = useState(false);
  const [downloadingFormat, setDownloadingFormat] =
    useState<ExportFormat | null>(null);
  const [toastState, setToastState] = useState<{
    message: string;
    variant: "success" | "error";
  } | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const buildUrl = (format: ExportFormat) =>
    `/api/admin/reports/export?format=${encodeURIComponent(
      format
    )}&period=${encodeURIComponent(period)}&date=${encodeURIComponent(refDate)}`;

  async function handleDownload(format: ExportFormat) {
    if (downloadingFormat) return;
    setDownloadingFormat(format);

    try {
      const response = await fetch(buildUrl(format), {
        method: "GET",
        credentials: "same-origin",
      });

      if (!response.ok) {
        let msg = "Gagal mengunduh laporan.";
        try {
          const errData = await response.json();
          if (errData?.error) {
            msg = errData.error;
          }
        } catch {
          // fallback
        }
        if (response.status === 401) {
          msg = "Sesi telah berakhir. Silakan muat ulang atau login kembali.";
        }
        throw new Error(msg);
      }

      const blob = await response.blob();
      const disposition = response.headers.get("Content-Disposition") || "";
      const filenameMatch = disposition.match(/filename="([^"]+)"/);
      const filename =
        filenameMatch?.[1] || `laporan-kas-${period}-${refDate}.${format}`;

      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(objectUrl);

      setOpen(false);
      setToastState({
        message: COPY.admin.reportDownloadedToast,
        variant: "success",
      });
    } catch (err) {
      setToastState({
        message:
          err instanceof Error && err.message
            ? err.message
            : COPY.public.errorGeneral,
        variant: "error",
      });
    } finally {
      setDownloadingFormat(null);
    }
  }

  return (
    <div ref={containerRef} className="relative inline-block text-left">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex h-10 items-center gap-2 rounded-md border border-neutral-300 bg-neutral-0 px-3.5 text-xs font-semibold text-neutral-900 transition-colors hover:bg-neutral-25 active:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 sm:text-sm"
      >
        <Download className="h-4 w-4 text-neutral-700" aria-hidden="true" />
        <span className="hidden sm:inline">
          {COPY.admin.downloadReportButton}
        </span>
        <span className="sm:hidden">Unduh</span>
        <ChevronDown
          className={`h-4 w-4 text-neutral-500 transition-transform ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label={COPY.admin.downloadReportButton}
          className="shadow-elevated absolute right-0 z-40 mt-1.5 w-48 overflow-hidden rounded-md border border-neutral-200 bg-neutral-0 p-1"
        >
          {EXPORT_ITEMS.map((item) => {
            const Icon = item.icon;
            const isLoading = downloadingFormat === item.format;
            const isDisabled = downloadingFormat !== null;
            return (
              <button
                key={item.format}
                type="button"
                role="menuitem"
                disabled={isDisabled}
                onClick={() => handleDownload(item.format)}
                className={`flex h-9 w-full items-center justify-between rounded-[6px] px-3 text-left text-xs font-medium transition-colors sm:text-sm ${
                  isLoading
                    ? "bg-brand-50 font-semibold text-brand-700"
                    : "text-neutral-900 hover:bg-neutral-25"
                } ${isDisabled && !isLoading ? "cursor-not-allowed opacity-50" : ""}`}
              >
                <span className="inline-flex items-center gap-2">
                  <Icon
                    className="h-4 w-4 text-neutral-500"
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </span>
                {isLoading && (
                  <Loader2
                    className="h-3.5 w-3.5 animate-spin text-brand-600"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}

      {toastState && (
        <Toast
          isOpen={Boolean(toastState)}
          message={toastState.message}
          variant={toastState.variant}
          onClose={() => setToastState(null)}
        />
      )}
    </div>
  );
}
