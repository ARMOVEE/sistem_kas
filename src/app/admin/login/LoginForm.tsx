"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { loginAdminAction } from "./actions";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import { COPY } from "@/lib/copy";

interface LoginFormProps {
  isLocalMode?: boolean;
  localHintEmail?: string;
}

export function LoginForm({ localHintEmail }: LoginFormProps) {
  const [email, setEmail] = useState(localHintEmail || "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);

    const formData = new FormData();
    formData.set("email", email.trim());
    formData.set("password", password);

    startTransition(async () => {
      try {
        const res = await loginAdminAction(formData);
        if (!res.success) {
          setErrorMsg(res.error || COPY.admin.loginFailed);
          return;
        }
        window.location.href = "/admin/dashboard";
      } catch {
        setErrorMsg(COPY.public.errorGeneral);
      }
    });
  }

  return (
    <Card
      padding="lg"
      className="mx-auto w-full max-w-[420px] text-left"
    >
      <div>
        <h1 className="text-xl md:text-2xl font-semibold tracking-tight text-neutral-900">
          Masuk ke Panel Kas
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          Masuk sebagai Admin Bendahara atau Tamu (Lihat Laporan).
        </p>
      </div>

      {/* Pilihan Cepat Akun */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setEmail("bendahara.c325@gmail.com");
            setPassword("");
            if (errorMsg) setErrorMsg(null);
          }}
          className="inline-flex items-center gap-1.5 rounded-full border border-success-200 bg-success-50 px-2.5 py-1 text-xs font-semibold text-success-700 hover:bg-success-100 transition-colors cursor-pointer"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-success-700" />
          <span>Admin Bendahara</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setEmail("tamu.c325@gmail.com");
            setPassword("");
            if (errorMsg) setErrorMsg(null);
          }}
          className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700 hover:bg-brand-100 transition-colors cursor-pointer"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-brand-600" />
          <span>Tamu (Lihat Laporan)</span>
        </button>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mt-5 flex items-center gap-2.5 rounded-md border border-danger-200 bg-danger-50 px-3.5 py-3 text-sm font-medium text-danger-700"
        >
          <AlertCircle className="h-5 w-5 shrink-0 text-danger-700" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
        <div>
          <Input
            id="admin-email"
            name="email"
            type="email"
            label="Email"
            placeholder="bendahara.c325@gmail.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errorMsg) setErrorMsg(null);
            }}
            disabled={isPending}
            autoComplete="email"
            required
          />
        </div>

        <div>
          <Input
            id="admin-password"
            name="password"
            type={showPassword ? "text" : "password"}
            label={COPY.admin.passwordLabel}
            placeholder="••••••••••••"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errorMsg) setErrorMsg(null);
            }}
            disabled={isPending}
            autoComplete="current-password"
            required
            rightIcon={
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="rounded-sm p-1 text-neutral-400 hover:text-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 cursor-pointer"
                aria-label={
                  showPassword
                    ? "Sembunyikan kata sandi"
                    : "Tampilkan kata sandi"
                }
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            }
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={isPending}
          className="w-full"
        >
          {COPY.admin.loginButton}
        </Button>

        <div className="pt-1 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs md:text-sm font-medium text-brand-600 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-sm"
          >
            <span aria-hidden="true">&larr;</span>
            <span>Kembali ke cek status publik</span>
          </Link>
        </div>
      </form>
    </Card>
  );
}

export default LoginForm;
