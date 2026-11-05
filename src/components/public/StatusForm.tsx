"use client";

import { useMemo, useState, useTransition } from "react";
import { StudentStatusResult } from "@/types";
import { StatusCard } from "./StatusCard";
import { Loader } from "@/components/ui/Loader";
import { Card } from "@/components/ui/Card";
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

  const studentsByName = useMemo(
    () =>
      [...students].sort((a, b) =>
        a.full_name.localeCompare(b.full_name, "id")
      ),
    [students]
  );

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
      <Card className="p-7">
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {/* Spinner (Dropdown) Nama Lengkap Mahasiswa */}
          <div>
            <label
              htmlFor="student-fullname"
              className="flex items-center gap-1.5 text-sm font-bold text-slate-800"
            >
              <User className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              Nama Lengkap Mahasiswa
            </label>
            <div className="relative mt-2">
              <select
                id="student-fullname"
                name="fullName"
                required
                value={fullName}
                onChange={(e) => handleSelectName(e.target.value)}
                disabled={isPending}
                className="neu-inset w-full appearance-none border-0 py-3.5 pr-10 pl-4 text-sm font-semibold text-slate-900 transition focus:outline-none focus:ring-2 focus:ring-indigo-500/40 disabled:opacity-60"
              >
                <option value="">-- Pilih Nama Mahasiswa --</option>
                {studentsByName.map((s) => (
                  <option key={s.id} value={s.full_name}>
                    {s.full_name} ({s.nim})
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-slate-600"
                aria-hidden="true"
              />
            </div>
          </div>

          {/* Spinner (Dropdown) NIM / NPM */}
          <div>
            <label
              htmlFor="student-nim"
              className="flex items-center gap-1.5 text-sm font-bold text-slate-800"
            >
              <Hash className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              NIM / NPM
            </label>
            <div className="relative mt-2">
              <select
                id="student-nim"
                name="nim"
                required
                value={nim}
                onChange={(e) => handleSelectNim(e.target.value)}
                disabled={isPending}
                className="neu-inset w-full appearance-none border-0 py-3.5 pr-10 pl-4 font-mono text-sm font-bold text-slate-900 transition focus:outline-none focus:ring-2 focus:ring-indigo-500/40 disabled:opacity-60"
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
                className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-slate-600"
                aria-hidden="true"
              />
            </div>
            <p className="mt-1.5 text-xs text-slate-600">
              Pilih salah satu (Nama atau NIM), kolom pasangannya akan terisi
              otomatis.
            </p>
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            {isPending ? "Memeriksa Data..." : "Cek Status Kas"}
          </button>

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-rose-300 bg-rose-100/80 px-4 py-3 text-sm font-semibold text-rose-900"
            >
              <ShieldAlert
                className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
                aria-hidden="true"
              />
              <span>{errorMsg}</span>
            </div>
          )}
        </form>
      </Card>

      {isPending && (
        <Card className="mt-8 p-7">
          <Loader label="Memeriksa status kas mahasiswa..." />
        </Card>
      )}

      {!isPending && result && <StatusCard result={result} />}
    </div>
  );
}
