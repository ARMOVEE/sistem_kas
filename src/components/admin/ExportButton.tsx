"use client";

import { useEffect, useRef, useState } from "react";
import { PeriodType } from "@/types";
import { COPY } from "@/lib/copy";
import { Toast } from "@/components/ui/Toast";
import { ChevronDown, Download, Loader2 } from "lucide-react";

interface ExportButtonProps {
  period: PeriodType;
  refDate: string;
}

type ExportFormat = "xlsx" | "docx" | "pdf";

const EXPORT_ITEMS: { format: ExportFormat; label: string }[] = [
  { format: "xlsx", label: COPY.admin.exportExcel },
  { format: "docx", label: COPY.admin.exportWord },
  { format: "pdf", label: COPY.admin.exportPdf },
];

export function ExportButton({ period, refDate }: ExportButtonProps) {
  const [open, setOpen] = useState(false);
  const [downloadingFormat, setDownloadingFormat] =
    useState<ExportFormat | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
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

  function handleDownloadClick(format: ExportFormat) {
    setDownloadingFormat(format);
    setTimeout(() => {
      setDownloadingFormat(null);
      setOpen(false);
      setToastMessage(COPY.admin.reportDownloadedToast);
    }, 1200);
  }

  return (
    <div ref={containerRef} className="relative inline-block text-left">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex h-10 items-center gap-2 rounded-md border border-neutral-200 bg-neutral-0 px-3.5 text-xs font-semibold text-neutral-900 transition-colors hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 sm:text-sm"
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
            const isLoading = downloadingFormat === item.format;
            const isDisabled = downloadingFormat !== null;
            return (
              <a
                key={item.format}
                role="menuitem"
                href={buildUrl(item.format)}
                download
                onClick={(e) => {
                  if (isDisabled) {
                    e.preventDefault();
                    return;
                  }
                  handleDownloadClick(item.format);
                }}
                className={`flex h-9 w-full items-center justify-between rounded-[6px] px-3 text-xs font-medium transition-colors sm:text-sm ${
                  isLoading
                    ? "bg-brand-50 font-semibold text-brand-700"
                    : "text-neutral-900 hover:bg-neutral-50"
                } ${isDisabled && !isLoading ? "pointer-events-none opacity-50" : ""}`}
              >
                <span>{item.label}</span>
                {isLoading && (
                  <Loader2
                    className="h-3.5 w-3.5 animate-spin text-brand-600"
                    aria-hidden="true"
                  />
                )}
              </a>
            );
          })}
        </div>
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
