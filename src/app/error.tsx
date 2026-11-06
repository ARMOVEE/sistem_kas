"use client";

import { AlertCircle, RotateCcw } from "lucide-react";
import { COPY } from "@/lib/copy";

export default function GlobalErrorBoundary({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-neutral-25 px-4 text-center">
      <div className="w-full max-w-md rounded-lg border border-neutral-200 bg-neutral-0 p-7">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-danger-200 bg-danger-50 text-danger-700">
          <AlertCircle className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-xl font-semibold tracking-tight text-neutral-900">
          {COPY.public.errorGeneral}
        </h1>
        <p className="mt-2 text-sm text-neutral-500">
          Terjadi kendala saat memuat halaman ini. Silakan muat ulang halaman.
        </p>
        <button
          type="button"
          onClick={() => reset()}
          className="mt-6 inline-flex h-10 items-center justify-center gap-2 rounded-md bg-brand-600 px-4 text-sm font-semibold text-neutral-0 transition-colors hover:bg-brand-700"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Coba lagi</span>
        </button>
      </div>
    </main>
  );
}
