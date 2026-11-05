"use client";

import { useState, useTransition } from "react";
import { loginAdminAction } from "./actions";
import { Loader } from "@/components/ui/Loader";
import { Card } from "@/components/ui/Card";
import {
  Lock,
  ShieldAlert,
  ArrowLeft,
  Mail,
  KeyRound,
  Eye,
  EyeOff,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";

interface LoginFormProps {
  isLocalMode: boolean;
  localHintEmail?: string;
}

export function LoginForm({ isLocalMode, localHintEmail }: LoginFormProps) {
  const [email, setEmail] = useState(localHintEmail || "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);

    const formData = new FormData();
    formData.set("email", email);
    formData.set("password", password);

    startTransition(async () => {
      const res = await loginAdminAction(formData);
      if (!res.success) {
        setErrorMsg(res.error || "Login gagal.");
        return;
      }
      window.location.href = "/admin/dashboard";
    });
  }

  return (
    <div className="w-full max-w-md">
      {isPending && (
        <Loader overlay label="Memverifikasi kredensial bendahara..." />
      )}

      <Card className="relative overflow-hidden p-0">
        {/* Gradient Top Banner */}
        <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-900 px-6 py-8 text-center text-white sm:px-8">
          <div className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-indigo-500/20 blur-xl" />
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-indigo-300 shadow-inner ring-1 ring-white/20 backdrop-blur-md">
            <Lock className="h-7 w-7" aria-hidden="true" />
          </div>
          <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-indigo-500/20 px-3 py-0.5 text-[11px] font-bold text-indigo-200 ring-1 ring-indigo-400/30">
            <ShieldCheck className="h-3.5 w-3.5" />
            Portal Resmi Bendahara C3.25
          </span>
          <h1 className="mt-2 text-xl font-black tracking-tight text-white sm:text-2xl">
            Akses Ruang Bendahara
          </h1>
          <p className="mt-1 text-xs text-slate-300">
            Kelola setoran kas, pantau analitik periode, dan unduh laporan resmi.
          </p>
        </div>

        <div className="p-6 sm:p-8">
          {isLocalMode && (
            <div className="mb-5 rounded-2xl border border-indigo-200 bg-indigo-50/80 p-3.5 text-xs text-indigo-950">
              <p className="font-extrabold text-indigo-900">
                Mode Workspace Lokal Aktif
              </p>
              <p className="mt-0.5 text-indigo-800">
                Akun terdaftar:{" "}
                <code className="rounded bg-white px-1.5 py-0.5 font-mono font-bold text-indigo-700">
                  {localHintEmail || "bendahara@c325.ac.id"}
                </code>
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-extrabold uppercase tracking-wider text-slate-600"
              >
                Email Bendahara
              </label>
              <div className="relative mt-1.5">
                <Mail
                  className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isPending}
                  placeholder="bendahara@c325.ac.id"
                  className="neu-inset w-full py-3 pr-4 pl-11 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-extrabold uppercase tracking-wider text-slate-600"
              >
                Kata Sandi
              </label>
              <div className="relative mt-1.5">
                <KeyRound
                  className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isPending}
                  placeholder="Masukkan kata sandi"
                  className="neu-inset w-full py-3 pr-11 pl-11 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute top-1/2 right-3.5 -translate-y-1/2 rounded-lg p-1 text-slate-500 hover:text-indigo-600"
                  aria-label={
                    showPassword
                      ? "Sembunyikan kata sandi"
                      : "Tampilkan kata sandi"
                  }
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-800"
              >
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isPending}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-700 hover:to-violet-700 disabled:opacity-60"
            >
              {isPending ? "Memverifikasi..." : "Masuk ke Dashboard Bendahara"}
            </button>
          </form>

          <div className="mt-6 border-t border-slate-200/80 pt-4 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 transition hover:text-indigo-600"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Kembali ke Portal Cek Status Mahasiswa
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}
