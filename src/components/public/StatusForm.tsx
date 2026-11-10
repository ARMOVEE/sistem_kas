"use client";

import React, { useState, useTransition } from "react";
import { StudentStatusResult } from "@/types";
import { StatusCard } from "./StatusCard";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { AlertCircle } from "lucide-react";
import { COPY } from "@/lib/copy";
import { DEFAULT_MONTHLY_IURAN } from "@/lib/kas/constants";

export interface CheckStatusActionResponse {
  success: boolean;
  error?: string;
  errorCode?: "NOT_FOUND" | "RATE_LIMIT" | "VALIDATION" | "SERVER";
  data?: StudentStatusResult;
}

export interface StudentOption {
  id: string;
  nim: string;
  full_name: string;
}

export type PublicViewState =
  | "home"
  | "lunas"
  | "menunggak"
  | "not-found"
  | "rate-limit";

export const MOCK_LUNAS_RESULT: StudentStatusResult = {
  studentId: "mock-lunas",
  nim: "10120002",
  fullName: "Budi Santoso",
  isActive: true,
  weeklyAmount: DEFAULT_MONTHLY_IURAN,
  startDate: "2026-09-01",
  elapsedWeeks: 3,
  totalRequired: DEFAULT_MONTHLY_IURAN * 3,
  totalPaid: DEFAULT_MONTHLY_IURAN * 3,
  arrearsAmount: 0,
  unpaidWeeks: 0,
  advanceAmount: 0,
  advanceWeeks: 0,
  status: "LUNAS",
  recentPayments: [
    { id: "p-1", amount: DEFAULT_MONTHLY_IURAN, paid_at: "2026-11-03", note: "Kas Bulan November" },
    { id: "p-2", amount: DEFAULT_MONTHLY_IURAN, paid_at: "2026-10-05", note: "Kas Bulan Oktober" },
    { id: "p-3", amount: DEFAULT_MONTHLY_IURAN, paid_at: "2026-09-04", note: "Kas Bulan September" },
  ],
};

export const MOCK_MENUNGGAK_RESULT: StudentStatusResult = {
  studentId: "mock-menunggak",
  nim: "10120001",
  fullName: "Rani Putri",
  isActive: true,
  weeklyAmount: DEFAULT_MONTHLY_IURAN,
  startDate: "2026-09-01",
  elapsedWeeks: 3,
  totalRequired: DEFAULT_MONTHLY_IURAN * 3,
  totalPaid: DEFAULT_MONTHLY_IURAN * 2,
  arrearsAmount: DEFAULT_MONTHLY_IURAN,
  unpaidWeeks: 1,
  advanceAmount: 0,
  advanceWeeks: 0,
  status: "BELUM_BAYAR",
  recentPayments: [
    { id: "m-1", amount: DEFAULT_MONTHLY_IURAN, paid_at: "2026-10-05", note: "Kas Bulan Oktober" },
    { id: "m-2", amount: DEFAULT_MONTHLY_IURAN, paid_at: "2026-09-04", note: "Kas Bulan September" },
  ],
};

interface StatusFormProps {
  students?: StudentOption[];
  onCheckStatus: (formData: FormData) => Promise<CheckStatusActionResponse>;
  initialState?: PublicViewState;
}

export function StatusForm({
  onCheckStatus,
  initialState = "home",
}: StatusFormProps) {
  const [fullName, setFullName] = useState(() => {
    if (initialState === "not-found") return "Rani Putri";
    return "";
  });
  const [nim, setNim] = useState(() => {
    if (initialState === "not-found") return "10129999";
    if (initialState === "rate-limit") return "10120001";
    return "";
  });

  const [errorMsg, setErrorMsg] = useState<string | null>(() => {
    if (initialState === "not-found") return COPY.public.errorNotFound;
    if (initialState === "rate-limit") return COPY.public.errorRateLimit;
    return null;
  });

  const [errorCode, setErrorCode] = useState<
    "NOT_FOUND" | "RATE_LIMIT" | "VALIDATION" | "SERVER" | null
  >(() => {
    if (initialState === "not-found") return "NOT_FOUND";
    if (initialState === "rate-limit") return "RATE_LIMIT";
    return null;
  });

  const [result, setResult] = useState<StudentStatusResult | null>(() => {
    if (initialState === "lunas") return MOCK_LUNAS_RESULT;
    if (initialState === "menunggak") return MOCK_MENUNGGAK_RESULT;
    return null;
  });

  const [isPending, startTransition] = useTransition();

  const isRateLimited = errorCode === "RATE_LIMIT";

  function handleNameChange(val: string) {
    setFullName(val);
    if (errorMsg) {
      setErrorMsg(null);
      setErrorCode(null);
    }
  }

  function handleNimChange(val: string) {
    setNim(val);
    if (errorMsg) {
      setErrorMsg(null);
      setErrorCode(null);
    }
  }

  function handleReset() {
    setFullName("");
    setNim("");
    setErrorMsg(null);
    setErrorCode(null);
    setResult(null);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isRateLimited) return;

    const trimmedName = fullName.trim();
    const trimmedNim = nim.trim();

    if (!trimmedName || !trimmedNim) {
      setErrorCode("NOT_FOUND");
      setErrorMsg(COPY.public.errorNotFound);
      return;
    }

    const formData = new FormData();
    formData.set("fullName", trimmedName);
    formData.set("nim", trimmedNim);

    startTransition(async () => {
      try {
        const res = await onCheckStatus(formData);
        if (!res.success || !res.data) {
          setResult(null);
          setErrorCode(res.errorCode || "NOT_FOUND");
          setErrorMsg(res.error || COPY.public.errorNotFound);
        } else {
          setErrorMsg(null);
          setErrorCode(null);
          setResult(res.data);
        }
      } catch {
        setResult(null);
        setErrorCode("SERVER");
        setErrorMsg(COPY.public.errorGeneral);
      }
    });
  }

  if (result) {
    return <StatusCard result={result} onReset={handleReset} />;
  }

  return (
    <Card
      padding="lg"
      className="mx-auto w-full max-w-[460px] text-left"
    >
      <div>
        <h1 className="text-2xl md:text-[30px] md:leading-[38px] font-semibold tracking-tight text-neutral-900">
          {COPY.public.title}
        </h1>
        <p className="mt-1.5 text-sm text-neutral-500">
          {COPY.public.subtitle}
        </p>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className={`mt-5 flex items-center gap-2.5 rounded-md border px-3.5 py-3 text-sm font-medium ${
            isRateLimited
              ? "border-warning-200 bg-warning-50 text-warning-700"
              : "border-danger-200 bg-danger-50 text-danger-700"
          }`}
        >
          <AlertCircle
            className={`h-5 w-5 shrink-0 ${
              isRateLimited ? "text-warning-700" : "text-danger-700"
            }`}
            aria-hidden="true"
          />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
        <div>
          <Input
            id="input-full-name"
            name="fullName"
            label={COPY.public.nameLabel}
            placeholder="Contoh: Rani Putri"
            hintText="Sesuai nama pada daftar hadir kelas."
            value={fullName}
            onChange={(e) => handleNameChange(e.target.value)}
            disabled={isPending || isRateLimited}
            autoComplete="name"
            required
          />
        </div>

        <div>
          <Input
            id="input-nim"
            name="nim"
            label={COPY.public.nimLabel}
            placeholder="Masukkan NIM (8 sampai 12 digit)"
            hintText="Gunakan 8 sampai 12 digit angka NIM."
            value={nim}
            onChange={(e) => handleNimChange(e.target.value)}
            disabled={isPending || isRateLimited}
            inputMode="numeric"
            autoComplete="off"
            required
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={isPending}
          disabled={isRateLimited}
          className="w-full"
        >
          {COPY.public.checkButton}
        </Button>

        <p className="pt-1 text-center text-xs text-neutral-500">
          {COPY.public.privacyNotice}
        </p>
      </form>
    </Card>
  );
}

export default StatusForm;
