import React from "react";

interface LoaderProps {
  label?: string;
  overlay?: boolean;
}

export function Loader({ label = "Memuat data...", overlay = false }: LoaderProps) {
  if (overlay) {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-label={label}
        className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-900/40 backdrop-blur-xs"
      >
        <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white px-8 pt-7 pb-6 shadow-xl">
          <div className="pb-5">
            <div className="loader" />
          </div>
          {label && (
            <p className="mt-2 text-xs font-bold tracking-wide text-slate-700">
              {label}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className="flex flex-col items-center justify-center py-6"
    >
      <div className="pb-5">
        <div className="loader" />
      </div>
      {label && (
        <p className="mt-2 text-xs font-bold tracking-wide text-slate-600">
          {label}
        </p>
      )}
    </div>
  );
}

export default Loader;

