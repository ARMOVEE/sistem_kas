"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalErrorBoundary({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
        <AlertTriangle className="h-7 w-7" aria-hidden="true" />
      </div>
      <h1 className="mt-4 text-xl font-extrabold text-slate-900">
        Terjadi Kesalahan pada Aplikasi
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">
        Mohon maaf atas ketidaknyamanan ini. Silakan coba muat ulang halaman.
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-indigo-700"
      >
        <RotateCcw className="h-4 w-4" aria-hidden="true" />
        Coba Lagi
      </button>
    </main>
  );
}

