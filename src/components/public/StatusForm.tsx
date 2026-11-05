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
  Sparkles,
  RotateCcw,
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

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ""}${parts[parts.length - 1][0] || ""}`.toUpperCase();
}

export function StatusForm({ students, onCheckStatus }: StatusFormProps) {
  const [quickFilter, setQuickFilter] = useState("");
  const [fullName, setFullName] = useState("");
  const [nim, setNim] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<StudentStatusResult | null>(null);
  const [isPending, startTransition] = useTransition();

  const filteredPool = useMemo(() => {
    const q = quickFilter.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.full_name.toLowerCase().includes(q) ||
        s.nim.toLowerCase().includes(q)
    );
  }, [students, quickFilter]);

  const studentsByName = useMemo(
    () =>
      [...filteredPool].sort((a, b) =>
        a.full_name.localeCompare(b.full_name, "id")
      ),
    [filteredPool]
  );

  const studentsByNim = useMemo(
    () => [...filteredPool].sort((a, b) => a.nim.localeCompare(b.nim, "id")),
    [filteredPool]
  );

  function triggerStatusCheck(targetName: string, targetNim: string) {
    if (!targetName || !targetNim) return;
    setErrorMsg(null);

    const formData = new FormData();
    formData.set("fullName", targetName);
    formData.set("nim", targetNim);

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

  function handleSelectName(selectedName: string) {
    setFullName(selectedName);
    setErrorMsg(null);
    const matched = students.find((s) => s.full_name === selectedName);
    if (matched) {
      setNim(matched.nim);
      triggerStatusCheck(matched.full_name, matched.nim);
    } else if (!selectedName) {
      setNim("");
      setResult(null);
    }
  }

  function handleSelectNim(selectedNim: string) {
    setNim(selectedNim);
    setErrorMsg(null);
    const matched = students.find((s) => s.nim === selectedNim);
    if (matched) {
      setFullName(matched.full_name);
      triggerStatusCheck(matched.full_name, matched.nim);
    } else if (!selectedNim) {
      setFullName("");
      setResult(null);
    }
  }

  function handleReset() {
    setQuickFilter("");
    setFullName("");
    setNim("");
    setErrorMsg(null);
    setResult(null);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!fullName || !nim) {
      setErrorMsg("Silakan pilih Nama Mahasiswa atau NIM terlebih dahulu.");
      return;
    }
    triggerStatusCheck(fullName, nim);
  }

  return (
    <div>
      <Card className="relative overflow-hidden p-6 sm:p-8">
        {/* Top Accent Line */}
        <div className="
          absolute inset-x-0 top-0 h-1.5
          bg-gradient-to-r from-indigo-600 via-sky-500 to-emerald-500
        " />

        <div className="mb-6 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 sm:text-lg">
              Pencarian Identitas Mahasiswa
            </h2>
            <p className="text-xs text-slate-500">
              Pilih Nama atau NIM dari spinner, status kas akan langsung
              ditampilkan.
            </p>
          </div>
          {(fullName || nim || quickFilter) && (
            <button
              type="button"
              onClick={handleReset}
              className="neu-card-sm inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-600 transition hover:text-rose-600"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {/* Quick Filter Input */}
          <div>
            <label
              htmlFor="quick-search-student"
              className="mb-1.5 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500"
            >
              <span>Filter Cepat Daftar Spinner (Opsional)</span>
              <span className="text-indigo-600">
                {filteredPool.length} dari {students.length} Mahasiswa
              </span>
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="quick-search-student"
                type="search"
                value={quickFilter}
                onChange={(e) => setQuickFilter(e.target.value)}
                placeholder="Ketik sebagian nama atau angka NIM untuk menyaring spinner..."
                className="neu-inset w-full py-2.5 pr-4 pl-10 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 sm:text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Spinner (Dropdown) Nama Lengkap Mahasiswa */}
            <div>
              <label
                htmlFor="student-fullname"
                className="flex items-center gap-1.5 text-sm font-bold text-slate-800"
              >
                <User className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                Spinner Nama Mahasiswa
              </label>
              <div className="relative mt-2">
                <select
                  id="student-fullname"
                  name="fullName"
                  required
                  value={fullName}
                  onChange={(e) => handleSelectName(e.target.value)}
                  disabled={isPending}
                  className="neu-inset w-full cursor-pointer appearance-none border-0 py-3.5 pr-10 pl-4 text-sm font-bold text-slate-900 transition focus:outline-none focus:ring-2 focus:ring-indigo-500/40 disabled:opacity-60"
                >
                  <option value="">-- Pilih Nama Mahasiswa --</option>
                  {studentsByName.map((s) => (
                    <option key={s.id} value={s.full_name}>
                      {s.full_name}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-indigo-600"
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
                Spinner NIM / NPM
              </label>
              <div className="relative mt-2">
                <select
                  id="student-nim"
                  name="nim"
                  required
                  value={nim}
                  onChange={(e) => handleSelectNim(e.target.value)}
                  disabled={isPending}
                  className="neu-inset w-full cursor-pointer appearance-none border-0 py-3.5 pr-10 pl-4 font-mono text-sm font-bold text-slate-900 transition focus:outline-none focus:ring-2 focus:ring-indigo-500/40 disabled:opacity-60"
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
                  className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-indigo-600"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>

          {/* Preview Identitas Terpilih */}
          {fullName && nim && (
            <div className="flex items-center justify-between rounded-2xl border border-indigo-200/80 bg-indigo-50/70 px-4 py-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-xs font-black text-white shadow-xs">
                  {getInitials(fullName)}
                </div>
                <div>
                  <p className="text-xs font-bold text-indigo-950">{fullName}</p>
                  <p className="font-mono text-xs font-semibold text-indigo-700">
                    NIM: {nim}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-indigo-700 shadow-2xs">
                <Sparkles className="h-3 w-3" />
                Sinkron Otomatis
              </span>
            </div>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-600 to-violet-600 px-5 py-4 text-sm font-extrabold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-700 hover:to-violet-700 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            {isPending ? "Memeriksa Data..." : "Cek Status Kas Sekarang"}
          </button>

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-900"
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
        <Card className="mt-8 p-8">
          <Loader label="Memeriksa status kas mahasiswa..." />
        </Card>
      )}

      {!isPending && result && <StatusCard result={result} />}
    </div>
  );
}
