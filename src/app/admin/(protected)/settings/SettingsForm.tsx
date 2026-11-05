"use client";

import { useState, useTransition } from "react";
import { KasSettings } from "@/types";
import { formatDateID, formatRupiah } from "@/lib/utils/format";
import { Loader } from "@/components/ui/Loader";
import { updateKasSettingsAction } from "./actions";
import { Settings, CheckCircle2, ShieldAlert } from "lucide-react";

interface SettingsFormProps {
  initialSettings: KasSettings;
  elapsedWeeks: number;
}

export function SettingsForm({
  initialSettings,
  elapsedWeeks,
}: SettingsFormProps) {
  const [className, setClassName] = useState(initialSettings.class_name);
  const [weeklyAmount, setWeeklyAmount] = useState(
    String(initialSettings.weekly_amount)
  );
  const [startDate, setStartDate] = useState(initialSettings.start_date);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFeedback(null);

    const formData = new FormData();
    formData.set("class_name", className);
    formData.set("weekly_amount", weeklyAmount);
    formData.set("start_date", startDate);

    startTransition(async () => {
      const res = await updateKasSettingsAction(formData);
      if (!res.success) {
        setFeedback({
          type: "error",
          message: res.error || "Gagal menyimpan pengaturan.",
        });
        return;
      }
      setFeedback({
        type: "success",
        message:
          "Pengaturan kas berhasil diperbarui dan seluruh perhitungan tunggakan telah disesuaikan.",
      });
    });
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {isPending && <Loader overlay label="Menyimpan pengaturan kas..." />}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2"
      >
        <div className="mb-5 flex items-center gap-2">
          <Settings className="h-5 w-5 text-indigo-600" />
          <h2 className="text-base font-bold text-slate-900">
            Aturan Perhitungan Kas Mingguan
          </h2>
        </div>

        <div className="space-y-4">
          <div>
            <label
              htmlFor="setting-class-name"
              className="block text-sm font-semibold text-slate-800"
            >
              Nama Kelas
            </label>
            <input
              id="setting-class-name"
              type="text"
              required
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              disabled={isPending}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-indigo-600 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="setting-weekly-amount"
              className="block text-sm font-semibold text-slate-800"
            >
              Nominal Kas Mingguan (Rp)
            </label>
            <input
              id="setting-weekly-amount"
              type="number"
              min={500}
              step={500}
              required
              value={weeklyAmount}
              onChange={(e) => setWeeklyAmount(e.target.value)}
              disabled={isPending}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 font-mono text-sm focus:border-indigo-600 focus:outline-none"
            />
            <p className="mt-1 text-xs text-slate-500">
              Default sesuai PRD: Rp 5.000 per minggu.
            </p>
          </div>

          <div>
            <label
              htmlFor="setting-start-date"
              className="block text-sm font-semibold text-slate-800"
            >
              Tanggal Mulai Perhitungan Kas
            </label>
            <input
              id="setting-start-date"
              type="date"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              disabled={isPending}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-indigo-600 focus:outline-none"
            />
            <p className="mt-1 text-xs text-slate-500">
              Menjadi acuan rumus:{" "}
              <code className="font-mono">
                minggu_berjalan = floor((hari_ini - tanggal_mulai) / 7) + 1
              </code>
              .
            </p>
          </div>

          {feedback && (
            <div
              role="status"
              className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-xs font-medium ${
                feedback.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-rose-200 bg-rose-50 text-rose-800"
              }`}
            >
              {feedback.type === "success" ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={isPending}
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {isPending ? "Menyimpan..." : "Simpan Pengaturan"}
            </button>
          </div>
        </div>
      </form>

      {/* Panel Simulasi Saat Ini */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900">
          Ringkasan Parameter Aktif
        </h3>
        <dl className="mt-4 space-y-3 text-sm">
          <div className="flex justify-between border-b border-slate-100 pb-2">
            <dt className="text-slate-500">Nama Kelas</dt>
            <dd className="font-bold text-slate-900">
              {initialSettings.class_name}
            </dd>
          </div>
          <div className="flex justify-between border-b border-slate-100 pb-2">
            <dt className="text-slate-500">Iuran per Minggu</dt>
            <dd className="font-mono font-bold text-indigo-700">
              {formatRupiah(initialSettings.weekly_amount)}
            </dd>
          </div>
          <div className="flex justify-between border-b border-slate-100 pb-2">
            <dt className="text-slate-500">Tanggal Mulai</dt>
            <dd className="font-semibold text-slate-800">
              {formatDateID(initialSettings.start_date)}
            </dd>
          </div>
          <div className="flex justify-between border-b border-slate-100 pb-2">
            <dt className="text-slate-500">Minggu Berjalan</dt>
            <dd className="font-bold text-slate-900">{elapsedWeeks} Minggu</dd>
          </div>
          <div className="flex justify-between pt-1">
            <dt className="text-slate-500">Total Wajib / Mahasiswa</dt>
            <dd className="font-mono font-extrabold text-emerald-700">
              {formatRupiah(elapsedWeeks * initialSettings.weekly_amount)}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

