import Link from "next/link";
import { StatusForm } from "@/components/public/StatusForm";
import { checkStatus } from "./actions";
import { getAllStudents, getKasSettings } from "@/lib/supabase/repository";
import { formatDateID, formatRupiah } from "@/lib/utils/format";
import { Wallet, ShieldCheck, Lock } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function PublicStatusPage() {
  const [settings, allStudents] = await Promise.all([
    getKasSettings(),
    getAllStudents(),
  ]);

  const studentOptions = allStudents
    .filter((s) => s.is_active)
    .map((s) => ({
      id: s.id,
      nim: s.nim,
      full_name: s.full_name,
    }));

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-slate-50 via-white to-slate-100">
      {/* Top Navbar */}
      <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
              <Wallet className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <span className="block text-sm font-bold text-slate-900">
                Kas {settings.class_name}
              </span>
              <span className="block text-xs text-slate-500">
                Portal Cek Status Pembayaran
              </span>
            </div>
          </div>

          <Link
            href="/admin/login"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            <Lock className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            Login Bendahara
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-6 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-600/20">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Tanpa Login · Cepat & Resmi
          </span>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Cek Status Kas {settings.class_name}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Pilih <strong>Nama Lengkap</strong> atau <strong>NIM/NPM</strong>{" "}
            Anda pada spinner di bawah untuk melihat status pembayaran kas
            mingguan ({formatRupiah(settings.weekly_amount)}/minggu sejak{" "}
            {formatDateID(settings.start_date)}).
          </p>
        </div>

        <StatusForm students={studentOptions} onCheckStatus={checkStatus} />

        {/* Info Bantuan */}
        <div className="mt-6 rounded-xl border border-slate-200/80 bg-white/70 p-4 text-xs text-slate-600">
          <p className="font-semibold text-slate-800">Cara Cek Status Kas:</p>
          <ul className="mt-1.5 list-inside list-disc space-y-1">
            <li>
              Pilih nama Anda pada spinner <strong>Nama Lengkap Mahasiswa</strong>{" "}
              (atau pilih NPM Anda pada spinner <strong>NIM / NPM</strong>).
            </li>
            <li>
              Kolom pasangannya akan otomatis menyesuaikan sesuai daftar absen{" "}
              <strong>{settings.class_name}</strong> ({studentOptions.length}{" "}
              mahasiswa aktif), lalu klik <strong>Cek Status Kas</strong>.
            </li>
          </ul>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Bendahara {settings.class_name} · Sistem Kas Kelas Mahasiswa
      </footer>
    </div>
  );
}
