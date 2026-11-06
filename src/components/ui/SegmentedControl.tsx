import React from "react";

export interface SegmentedControlOption<T extends string = string> {
  value: T;
  label: string;
}

export interface SegmentedControlProps<T extends string = string> {
  options: Array<SegmentedControlOption<T>>;
  value: T;
  onChange: (value: T) => void;
  className?: string;
  size?: "sm" | "md";
}

/**
 * SegmentedControl sesuai spesifikasi DESAIN.md bab 6:
 * - Pill container radius full, tinggi 40px (md).
 * - Pilihan aktif: latar brand.600 dan teks putih.
 * - Tidak aktif: transparan, teks neutral.700.
 */
export function SegmentedControl<T extends string = string>({
  options,
  value,
  onChange,
  className = "",
  size = "md",
}: SegmentedControlProps<T>) {
  const containerSizeClass = size === "sm" ? "h-8 p-0.5" : "h-10 p-1";
  const itemSizeClass =
    size === "sm" ? "px-2.5 py-1 text-xs" : "px-3.5 py-1.5 text-sm";

  return (
    <div
      role="radiogroup"
      className={`inline-flex items-center rounded-full bg-neutral-100 border border-neutral-200 select-none ${containerSizeClass} ${className}`.trim()}
    >
      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={isActive}
            onClick={() => onChange(option.value)}
            className={`inline-flex items-center justify-center font-semibold rounded-full transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${itemSizeClass} ${
              isActive
                ? "bg-brand-600 text-neutral-0 shadow-xs"
                : "text-neutral-700 hover:text-neutral-900"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export default SegmentedControl;

