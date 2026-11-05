"use client";

import { useMemo, useState, useTransition } from "react";
import { StudentStatusResult } from "@/types";
import { StatusCard } from "./StatusCard";
import { Loader } from "@/components/ui/Loader";
import {
  Search,
  ShieldAlert,
  ChevronDown,
  User,
  Hash,
} from "lucide-react";

export interface CheckStatusActionResponse {
  success: boolean;
  error?: string;
  data?: StudentStatusResult;
}

export interface StudentOption {
  id: string;
  nim: string;
  full_name: string;
}

interface StatusFormProps {
  students: StudentOption[];
  onCheckStatus: (formData: FormData) => Promise<CheckStatusActionResponse>;
}

export function StatusForm({ students, onCheckStatus }: StatusFormProps) {
  const [fullName, setFullName] = useState("");
  const [nim, setNim] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<StudentStatusResult | null>(null);
  const [isPending, startTransition] = useTransition();

  // Urutkan daftar mahasiswa berdasarkan Nama (A-Z) untuk Spinner Nama
  const studentsByName = useMemo(
    () =>
      [...students].sort((a, b) =>
        a.full_name.localeCompare(b.full_name, "id")
      ),
    [students]
  );

  // Urutkan daftar mahasiswa berdasarkan NIM untuk Spinner NIM
  const studentsByNim = useMemo(
    () => [...students].sort((a, b) => a.nim.localeCompare(b.nim, "id")),
    [students]
  );

  function handleSelectName(selectedName: string) {
    setFullName(selectedName);
    setErrorMsg(null);
    const matched = students.find((s) => s.full_name === selectedName);
    if (matched) {
      setNim(matched.nim);
    } else if (!selectedName) {
      setNim("");
    }
  }

  function handleSelectNim(selectedNim: string) {
    setNim(selectedNim);
    setErrorMsg(null);
    const matched = students.find((s) => s.nim === selectedNim);
    if (matched) {
      setFullName(matched.full_name);
    } else if (!selectedNim) {
      setFullName("");
    }
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);

    if (!fullName || !nim) {
      setErrorMsg("Silakan pilih Nama Mahasiswa atau NIM terlebih dahulu.");
      return;
    }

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
        setErrorMsg(
          "Terjadi gangguan jaringan. Silakan coba beberapa saat lagi."
        );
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
          {/* Spinner (Dropdown) Nama Lengkap Mahasiswa */}
          <div>
            <label
              htmlFor="student-fullname"
              className="flex items-center gap-1.5 text-sm font-semibold text-slate-800"
            >
              <User className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              Nama Lengkap Mahasiswa
            </label>
            <div className="relative mt-1.5">
              <select
                id="student-fullname"
                name="fullName"
                required
                value={fullName}
                onChange={(e) => handleSelectName(e.target.value)}
                disabled={isPending}
                className="w-full appearance-none rounded-xl border border-slate-300 bg-white py-3 pr-10 pl-4 text-sm font-medium text-slate-900 transition focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 disabled:bg-slate-100"
              >
                <option value="">-- Pilih Nama Mahasiswa --</option>
                {studentsByName.map((s) => (
                  <option key={s.id} value={s.full_name}>
                    {s.full_name} ({s.nim})
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-slate-500"
                aria-hidden="true"
              />
            </div>
          </div>

          {/* Spinner (Dropdown) NIM / NPM */}
          <div>
            <label
              htmlFor="student-nim"
              className="flex items-center gap-1.5 text-sm font-semibold text-slate-800"
            >
              <Hash className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              NIM / NPM
            </label>
            <div className="relative mt-1.5">
              <select
                id="student-nim"
                name="nim"
                required
                value={nim}
                onChange={(e) => handleSelectNim(e.target.value)}
                disabled={isPending}
                className="w-full appearance-none rounded-xl border border-slate-300 bg-white py-3 pr-10 pl-4 font-mono text-sm font-semibold text-slate-900 transition focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 disabled:bg-slate-100"
              >
                <option value="" className="font-sans font-normal">
                  -- Pilih NIM / NPM --
                </option>
                {studentsByNim.map((s) => (
                  <option key={s.id} value={s.nim}>
                    {s.nim} — {s.full_name}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-slate-500"
                aria-hidden="true"
              />
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Pilih salah satu (Nama atau NIM), kolom pasangannya akan terisi
              otomatis.
            </p>
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            {isPending ? "Memeriksa Data..." : "Cek Status Kas"}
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

      {isPending && (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <Loader label="Memeriksa status kas mahasiswa..." />
        </div>
      )}

      {!isPending && result && <StatusCard result={result} />}
    </div>
  );
}
