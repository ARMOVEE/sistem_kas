import React from "react";

export interface LoaderProps {
  label?: string;
  overlay?: boolean;
  size?: "sm" | "md" | "lg";
}

/**
 * Komponen Loader spinner resmi sesuai sistem desain Digitech.
 * Menggunakan SVG spinner brand.600 yang tenang dan profesional.
 */
export function Loader({
  label = "Memuat data...",
  overlay = false,
  size = "md",
}: LoaderProps) {
  const spinnerSizeClass = {
    sm: "h-5 w-5",
    md: "h-8 w-8",
    lg: "h-12 w-12",
  }[size];

  const content = (
    <div className="flex flex-col items-center justify-center gap-3">
      <svg
        className={`animate-spin text-brand-600 ${spinnerSizeClass}`}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <circle
          className="opacity-20 text-neutral-300"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="3"
        />
        <path
          className="opacity-90"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
      {label && (
        <p className="text-sm font-medium text-neutral-500 select-none">
          {label}
        </p>
      )}
    </div>
  );

  if (overlay) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/40 backdrop-blur-xs"
      >
        <div className="rounded-lg border border-neutral-200 bg-neutral-0 px-8 py-6 shadow-elevated">
          {content}
        </div>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center justify-center py-8"
    >
      {content}
    </div>
  );
}

export default Loader;
