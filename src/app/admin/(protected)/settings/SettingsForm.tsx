"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { KasSettings } from "@/types";
import { formatDateID, formatRupiah } from "@/lib/utils/format";
import { COPY } from "@/lib/copy";
import { Toast } from "@/components/ui/Toast";
import { updateKasSettingsAction } from "./actions";
import { AlertCircle, Loader2 } from "lucide-react";

interface SettingsFormProps {
  initialSettings: KasSettings;
  elapsedWeeks: number;
  isReadOnly?: boolean;
}

export function SettingsForm({
  initialSettings,
  elapsedWeeks,
  isReadOnly = false,
}: SettingsFormProps) {
  const router = useRouter();
  const [weeklyAmount, setWeeklyAmount] = useState(
    String(initialSettings.weekly_amount)
  );
  const [startDate, setStartDate] = useState(initialSettings.start_date);
  const [className, setClassName] = useState(initialSettings.class_name);
  const [initialBalance, setInitialBalance] = useState(
    String(initialSettings.initial_balance || 0)
  );
  const [initialBalanceNote, setInitialBalanceNote] = useState(
    initialSettings.initial_balance_note || ""
  );
  const [campusName, setCampusName] = useState("Digitech University");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleReset() {
    setWeeklyAmount(String(initialSettings.weekly_amount));
    setStartDate(initialSettings.start_date);
    setClassName(initialSettings.class_name);
    setInitialBalance(String(initialSettings.initial_balance || 0));
    setInitialBalanceNote(initialSettings.initial_balance_note || "");
    setCampusName("Digitech University");
    setErrorMessage(null);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage(null);

    const formData = new FormData();
    formData.set("class_name", className);
    formData.set("weekly_amount", weeklyAmount);
    formData.set("start_date", startDate);
    formData.set("initial_balance", initialBalance);
    formData.set("initial_balance_note", initialBalanceNote);

    startTransition(async () => {
      const res = await updateKasSettingsAction(formData);
      if (!res.success) {
        setErrorMessage(res.error || "Gagal menyimpan pengaturan kas.");
        return;
      }
      setToastMessage("Pengaturan kas berhasil disimpan.");
      router.refresh();
    });
  }

  return (
    <div className="max-w-[600px]">
      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-lg border border-neutral-200 bg-neutral-0 p-5 sm:p-7"
      >
        {/* 1. Nominal kas per bulan */}
        <div>
          <label
            htmlFor="setting-weekly-amount"
            className="block text-sm font-semibold text-neutral-900"
          >
            Nominal kas per bulan
          </label>
          <input
            id="setting-weekly-amount"
            type="number"
            min={500}
            step={500}
            required
            value={weeklyAmount}
            onChange={(e) => setWeeklyAmount(e.target.value)}
            disabled={isPending || isReadOnly}
            className="num mt-1.5 h-11 w-full rounded-md border border-neutral-300 bg-neutral-0 px-3.5 text-base text-neutral-900 focus:border-brand-600 focus:ring-3 focus:ring-brand-100 focus:outline-none disabled:bg-neutral-100 disabled:text-neutral-400"
          />
          <p className="mt-1.5 text-xs text-neutral-500">
            Iuran wajib per mahasiswa yang harus dibayar setiap bulan (saat ini{" "}
            {formatRupiah(Number(weeklyAmount) || 0)} / bulan).
          </p>
        </div>

        {/* 2. Tanggal mulai kas kelas */}
        <div>
          <label
            htmlFor="setting-start-date"
            className="block text-sm font-semibold text-neutral-900"
          >
            Tanggal mulai kas kelas
          </label>
          <input
            id="setting-start-date"
            type="date"
            required
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            disabled={isPending || isReadOnly}
            className="mt-1.5 h-11 w-full rounded-md border border-neutral-300 bg-neutral-0 px-3.5 text-base text-neutral-900 focus:border-brand-600 focus:ring-3 focus:ring-brand-100 focus:outline-none disabled:bg-neutral-100 disabled:text-neutral-400"
          />
          <p className="mt-1.5 text-xs text-neutral-500">
            Penghitungan bulan kas dimulai dari tanggal ini (
            {formatDateID(startDate)}, bulan berjalan ke-{elapsedWeeks}).
          </p>
        </div>

        {/* 3. Nama kelas */}
        <div>
          <label
            htmlFor="setting-class-name"
            className="block text-sm font-semibold text-neutral-900"
          >
            Nama kelas
          </label>
          <input
            id="setting-class-name"
            type="text"
            required
            value={className}
            onChange={(e) => setClassName(e.target.value)}
            disabled={isPending || isReadOnly}
            className="mt-1.5 h-11 w-full rounded-md border border-neutral-300 bg-neutral-0 px-3.5 text-base text-neutral-900 focus:border-brand-600 focus:ring-3 focus:ring-brand-100 focus:outline-none disabled:bg-neutral-100 disabled:text-neutral-400"
          />
        </div>

        {/* 4. Nama kampus */}
        <div>
          <label
            htmlFor="setting-campus-name"
            className="block text-sm font-semibold text-neutral-900"
          >
            Nama kampus
          </label>
          <input
            id="setting-campus-name"
            type="text"
            value={campusName}
            onChange={(e) => setCampusName(e.target.value)}
            disabled={isPending || isReadOnly}
            className="mt-1.5 h-11 w-full rounded-md border border-neutral-300 bg-neutral-0 px-3.5 text-base text-neutral-900 focus:border-brand-600 focus:ring-3 focus:ring-brand-100 focus:outline-none disabled:bg-neutral-100 disabled:text-neutral-400"
          />
        </div>

        {/* 5. Saldo awal kas fisik (Opening balance) */}
        <div className="rounded-lg border border-brand-200 bg-brand-25/50 p-4 sm:p-5 space-y-4">
          <div>
            <label
              htmlFor="setting-initial-balance"
              className="block text-sm font-semibold text-brand-900"
            >
              Saldo awal kas fisik (Opening balance)
            </label>
            <input
              id="setting-initial-balance"
              type="number"
              min={0}
              step={500}
              required
              value={initialBalance}
              onChange={(e) => setInitialBalance(e.target.value)}
              disabled={isPending || isReadOnly}
              className="num mt-1.5 h-11 w-full rounded-md border border-neutral-300 bg-neutral-0 px-3.5 text-base text-neutral-900 focus:border-brand-600 focus:ring-3 focus:ring-brand-100 focus:outline-none disabled:bg-neutral-100 disabled:text-neutral-400"
            />
            <p className="mt-1.5 text-xs text-neutral-600">
              Uang kas yang sudah terkumpul dari buku kas fisik / penutupan periode sebelumnya (terbaca saat ini:{" "}
              <strong className="text-brand-700">{formatRupiah(Number(initialBalance) || 0)}</strong>).
            </p>
          </div>

          <div>
            <label
              htmlFor="setting-initial-balance-note"
              className="block text-xs font-semibold text-neutral-700"
            >
              Catatan asal saldo awal
            </label>
            <input
              id="setting-initial-balance-note"
              type="text"
              placeholder="Contoh: Saldo Pindahan Buku Kas Fisik Penutupan Oktober 2026"
              value={initialBalanceNote}
              onChange={(e) => setInitialBalanceNote(e.target.value)}
              disabled={isPending || isReadOnly}
              className="mt-1.5 h-10 w-full rounded-md border border-neutral-300 bg-neutral-0 px-3.5 text-sm text-neutral-900 focus:border-brand-600 focus:ring-3 focus:ring-brand-100 focus:outline-none disabled:bg-neutral-100 disabled:text-neutral-400"
            />
            <p className="mt-1 text-[11px] text-neutral-500">
              Keterangan sumber uang ini untuk ditampilkan pada laporan buku kas umum.
            </p>
          </div>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-md border border-danger-700/30 bg-danger-50 px-3.5 py-2.5 text-sm text-danger-700"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <span>{errorMessage}</span>
          </div>
        )}

        {isReadOnly ? (
          <div className="rounded-md border border-neutral-200 bg-neutral-50 px-4 py-3 text-xs text-neutral-600">
            <span className="font-semibold text-neutral-800">Mode Baca:</span> Anda login sebagai Tamu. Pengaturan kas hanya dapat diubah oleh Admin Bendahara.
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex h-11 min-w-[164px] items-center justify-center gap-2 rounded-md bg-brand-600 px-5 text-sm font-semibold text-neutral-0 transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-400"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Menyimpan...</span>
                </>
              ) : (
                <span>Simpan perubahan</span>
              )}
            </button>

            <button
              type="button"
              disabled={isPending}
              onClick={handleReset}
              className="inline-flex h-11 items-center justify-center rounded-md border border-neutral-300 bg-neutral-0 px-4 text-sm font-semibold text-neutral-700 transition-colors hover:bg-neutral-25 active:bg-neutral-100 disabled:opacity-50"
            >
              {COPY.admin.actionCancel}
            </button>
          </div>
        )}
      </form>

      {toastMessage && (
        <Toast
          isOpen={Boolean(toastMessage)}
          message={toastMessage}
          variant="success"
          onClose={() => setToastMessage(null)}
        />
      )}
    </div>
  );
}
