import React from "react";

export interface SummaryCardProps {
  label: string;
  value: string | number;
  delta?: {
    text: string;
    isPositive?: boolean;
  };
  helperText?: string;
  className?: string;
}

/**
 * SummaryCard untuk dashboard admin sesuai DESAIN.md bab 6:
 * - Latar putih neutral.0, border neutral.200, radius.lg.
 * - Angka numeric-lg tabular (font-bold num), label caption text.secondary.
 * - Tanpa ikon dekoratif yang tidak perlu.
 */
export function SummaryCard({
  label,
  value,
  delta,
  helperText,
  className = "",
}: SummaryCardProps) {
  return (
    <div
      className={`flex flex-col justify-between rounded-lg border border-neutral-200 bg-neutral-0 p-5 md:p-6 transition-colors ${className}`.trim()}
    >
      <div className="flex flex-col gap-1">
        <p className="text-xs font-medium uppercase tracking-wider text-neutral-500 select-none">
          {label}
        </p>
        <p className="num text-2xl md:text-3xl lg:text-4xl font-bold tracking-tight text-neutral-900 mt-1">
          {value}
        </p>
      </div>

      {(delta || helperText) && (
        <div className="mt-3 flex items-center gap-2 pt-2 border-t border-neutral-100 text-xs text-neutral-500">
          {delta && (
            <span
              className={`font-medium ${
                delta.isPositive ? "text-success-700" : "text-neutral-500"
              }`}
            >
              {delta.text}
            </span>
          )}
          {helperText && <span>{helperText}</span>}
        </div>
      )}
    </div>
  );
}

export default SummaryCard;

