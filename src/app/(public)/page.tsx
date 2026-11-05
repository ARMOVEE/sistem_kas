import Link from "next/link";
import { StatusForm } from "@/components/public/StatusForm";
import { Card } from "@/components/ui/Card";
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
    <div className="flex min-h-screen flex-col bg-[#e0e0e0]">
      {/* Top Navbar */}
      <header className="border-b border-white/40 bg-[#e0e0e0]/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="neu-card-sm flex h-10 w-10 items-center justify-center text-indigo-600">
              <Wallet className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <span className="block text-sm font-bold text-slate-900">
                Kas {settings.class_name}
              </span>
              <span className="block text-xs text-slate-600">
                Portal Cek Status Pembayaran
              </span>
            </div>
          </div>

          <Link
            href="/admin/login"
            className="neu-card-sm inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:text-indigo-600"
          >
            <Lock className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
            Login Bendahara
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-8 text-center">
          <span className="neu-card-sm inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-indigo-700">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Tanpa Login · Cepat & Resmi
          </span>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Cek Status Kas {settings.class_name}
          </h1>
          <p className="mt-2 text-sm text-slate-700">
            Pilih <strong>Nama Lengkap</strong> atau <strong>NIM/NPM</strong>{" "}
            Anda pada spinner di bawah untuk melihat status pembayaran kas
            mingguan ({formatRupiah(settings.weekly_amount)}/minggu sejak{" "}
            {formatDateID(settings.start_date)}).
          </p>
        </div>

        <StatusForm students={studentOptions} onCheckStatus={checkStatus} />

        {/* Info Bantuan */}
        <Card className="mt-8 p-6 text-xs text-slate-700">
          <p className="font-bold text-slate-900">Cara Cek Status Kas:</p>
          <ul className="mt-2 list-inside list-disc space-y-1.5">
            <li>
              Pilih nama Anda pada spinner{" "}
              <strong>Nama Lengkap Mahasiswa</strong> (atau pilih NPM Anda pada
              spinner <strong>NIM / NPM</strong>).
            </li>
            <li>
              Kolom pasangannya akan otomatis menyesuaikan sesuai daftar absen{" "}
              <strong>{settings.class_name}</strong> ({studentOptions.length}{" "}
              mahasiswa aktif), lalu klik <strong>Cek Status Kas</strong>.
            </li>
          </ul>
        </Card>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/40 py-5 text-center text-xs text-slate-600">
        © {new Date().getFullYear()} Bendahara {settings.class_name} · Sistem Kas
        Kelas Mahasiswa
      </footer>
    </div>
  );
}
