"use client";

import { useState, useTransition } from "react";
import { StudentStatusResult } from "@/types";
import { StatusCard } from "./StatusCard";
import { Search, Loader2, ShieldAlert } from "lucide-react";

export interface CheckStatusActionResponse {
  success: boolean;
  error?: string;
  data?: StudentStatusResult;
}

interface StatusFormProps {
  onCheckStatus: (formData: FormData) => Promise<CheckStatusActionResponse>;
}

export function StatusForm({ onCheckStatus }: StatusFormProps) {
  const [fullName, setFullName] = useState("");
  const [nim, setNim] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<StudentStatusResult | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);

    const formData = new FormData();
    formData.set("fullName", fullName);
    formData.set("nim", nim);

    startTransition(async () => {
      try {
        const res = await onCheckStatus(formData);
        if (!res.success || !res.data) {
          setResult(null);
          setErrorMsg(
            res.error ||
              "Data tidak ditemukan, periksa kembali nama dan NIM."
          );
        } else {
          setErrorMsg(null);
          setResult(res.data);
        }
      } catch {
        setResult(null);
        setErrorMsg("Terjadi gangguan jaringan. Silakan coba beberapa saat lagi.");
      }
    });
  }

  return (
    <div>
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        noValidate
      >
        <div className="space-y-4">
          <div>
            <label
              htmlFor="student-fullname"
              className="block text-sm font-semibold text-slate-800"
            >
              Nama Lengkap Mahasiswa
            </label>
            <input
              id="student-fullname"
              name="fullName"
              type="text"
              required
              autoComplete="name"
              placeholder="Contoh: Ameelena Siti Aminah"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              disabled={isPending}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 disabled:bg-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="student-nim"
              className="block text-sm font-semibold text-slate-800"
            >
              NIM / NPM
            </label>
            <input
              id="student-nim"
              name="nim"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              required
              placeholder="Contoh: 10125122"
              value={nim}
              onChange={(e) => setNim(e.target.value.replace(/[^0-9]/g, ""))}
              disabled={isPending}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 font-mono text-sm text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 disabled:bg-slate-100"
            />
            <p className="mt-1 text-xs text-slate-500">
              Masukkan 8 digit NPM sesuai absen kelas C3.25.
            </p>
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Memeriksa Data...
              </>
            ) : (
              <>
                <Search className="h-4 w-4" aria-hidden="true" />
                Cek Status Kas
              </>
            )}
          </button>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
          >
            <ShieldAlert
              className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
              aria-hidden="true"
            />
            <span>{errorMsg}</span>
          </div>
        )}
      </form>

      {result && <StatusCard result={result} />}
    </div>
  );
}
