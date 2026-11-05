import Link from "next/link";
import { StatusForm } from "@/components/public/StatusForm";
import { Card } from "@/components/ui/Card";
import { checkStatus } from "./actions";
import { getAllStudents, getKasSettings } from "@/lib/supabase/repository";
import {
  formatDateID,
  formatRupiah,
  getJakartaTodayISO,
} from "@/lib/utils/format";
import { calculateElapsedWeeks } from "@/lib/kas/calculateStatus";
import {
  Wallet,
  ShieldCheck,
  Lock,
  Calendar,
  Users,
  Coins,
  Sparkles,
} from "lucide-react";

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

  const elapsedWeeks = calculateElapsedWeeks(
    settings.start_date,
    getJakartaTodayISO()
  );

  return (
    <div className="flex min-h-screen flex-col">
      {/* Floating Glass Navbar */}
      <header className="sticky top-0 z-30 border-b border-white/60 bg-white/75 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/20">
              <Wallet className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-black tracking-tight text-slate-900">
                  Kas {settings.class_name}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Online
                </span>
              </div>
              <span className="block text-xs font-medium text-slate-500">
                Portal Transparansi Uang Kas Mahasiswa
              </span>
            </div>
          </div>

          <Link
            href="/admin/login"
            className="neu-card-sm inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-slate-800 transition hover:text-indigo-600"
          >
            <Lock className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
            <span>Portal Bendahara</span>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        {/* Hero Header */}
        <div className="mb-8 text-center">
          <span className="neu-card-sm inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-extrabold text-indigo-700">
            <Sparkles className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
            Cek Instan Tanpa Login · Data Real-Time
          </span>
          <h1 className="mt-4 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
            Cek Status Kas{" "}
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              {settings.class_name}
            </span>
          </h1>
          <p className="mx-auto mt-2.5 max-w-lg text-sm font-medium text-slate-600">
            Pilih nama atau NIM Anda pada spinner di bawah untuk melihat kartu
            status kas digital, progres minggu berjalan, dan riwayat setoran.
          </p>

          {/* 3 Bento Info Pills */}
          <div className="mt-6 grid grid-cols-3 gap-3">
            <Card variant="sm" className="p-3 text-center">
              <div className="mx-auto flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
                <Coins className="h-4 w-4" />
              </div>
              <p className="mt-1.5 text-[11px] font-bold uppercase text-slate-500">
                Iuran Mingguan
              </p>
              <p className="font-mono text-xs font-black text-slate-900 sm:text-sm">
                {formatRupiah(settings.weekly_amount)}
              </p>
            </Card>

            <Card variant="sm" className="p-3 text-center">
              <div className="mx-auto flex h-7 w-7 items-center justify-center rounded-lg bg-sky-100 text-sky-600">
                <Calendar className="h-4 w-4" />
              </div>
              <p className="mt-1.5 text-[11px] font-bold uppercase text-slate-500">
                Minggu Berjalan
              </p>
              <p className="font-mono text-xs font-black text-slate-900 sm:text-sm">
                Minggu Ke-{elapsedWeeks}
              </p>
            </Card>

            <Card variant="sm" className="p-3 text-center">
              <div className="mx-auto flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
                <Users className="h-4 w-4" />
              </div>
              <p className="mt-1.5 text-[11px] font-bold uppercase text-slate-500">
                Anggota Aktif
              </p>
              <p className="font-mono text-xs font-black text-slate-900 sm:text-sm">
                {studentOptions.length} Mahasiswa
              </p>
            </Card>
          </div>
        </div>

        <StatusForm students={studentOptions} onCheckStatus={checkStatus} />

        {/* Info Bantuan */}
        <Card className="mt-8 p-6 text-xs text-slate-600">
          <div className="flex items-center gap-2 font-bold text-slate-900">
            <ShieldCheck className="h-4 w-4 text-indigo-600" />
            <span>Informasi Perhitungan Kas {settings.class_name}</span>
          </div>
          <ul className="mt-2.5 list-inside list-disc space-y-1.5 leading-relaxed">
            <li>
              Perhitungan kas dimulai sejak{" "}
              <strong>{formatDateID(settings.start_date)}</strong> dengan iuran{" "}
              <strong>{formatRupiah(settings.weekly_amount)} / minggu</strong>.
            </li>
            <li>
              Saat Anda memilih <strong>Nama Mahasiswa</strong> atau{" "}
              <strong>NIM</strong> pada spinner, kartu status kas digital akan
              otomatis dimuat tanpa perlu mengetik manual.
            </li>
          </ul>
        </Card>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/60 bg-white/50 py-5 text-center text-xs font-medium text-slate-500 backdrop-blur-xs">
        © {new Date().getFullYear()} Bendahara {settings.class_name} · Sistem
        Informasi Kas Kelas Mahasiswa
      </footer>
    </div>
  );
}
