"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTransition } from "react";
import { logoutAdminAction } from "@/app/admin/login/actions";
import { Loader } from "@/components/ui/Loader";
import {
  LayoutDashboard,
  Users,
  Receipt,
  AlertTriangle,
  Settings,
  LogOut,
  Wallet,
  ExternalLink,
  Sparkles,
} from "lucide-react";

interface SidebarProps {
  adminEmail: string;
  classNameLabel: string;
}

function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return "***";
  const prefix = local.slice(0, 2);
  return `${prefix}***@${domain}`;
}

const NAV_ITEMS = [
  {
    href: "/admin/dashboard",
    label: "Dashboard Analitik",
    desc: "Rekap & Grafik Kas",
    icon: LayoutDashboard,
  },
  {
    href: "/admin/payments",
    label: "Catat Pembayaran",
    desc: "Input & Riwayat Setoran",
    icon: Receipt,
  },
  {
    href: "/admin/students",
    label: "Data Mahasiswa",
    desc: "36 Anggota Kelas",
    icon: Users,
  },
  {
    href: "/admin/arrears",
    label: "Daftar Tunggakan",
    desc: "Monitoring & CSV",
    icon: AlertTriangle,
  },
  {
    href: "/admin/settings",
    label: "Pengaturan Kas",
    desc: "Tarif & Tanggal Mulai",
    icon: Settings,
  },
];

export function Sidebar({ adminEmail, classNameLabel }: SidebarProps) {
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  function handleLogout() {
    startTransition(async () => {
      await logoutAdminAction();
      window.location.href = "/admin/login";
    });
  }

  return (
    <aside className="w-full shrink-0 p-3 sm:p-4 lg:w-72 lg:p-5">
      {isPending && <Loader overlay label="Mengeluarkan sesi bendahara..." />}

      <div className="neu-card flex h-full flex-col justify-between overflow-hidden p-4 lg:sticky lg:top-5 lg:min-h-[calc(100vh-2.5rem)]">
        <div>
          {/* Brand Header */}
          <div className="flex items-center gap-3 rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-900 p-4 text-white shadow-md">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-indigo-300 ring-1 ring-white/20">
              <Wallet className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <p className="text-sm font-black tracking-tight">
                  Kas {classNameLabel}
                </p>
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              </div>
              <p className="text-[11px] font-medium text-indigo-200">
                Executive Command Center
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="mt-5">
            <p className="mb-2 hidden px-3 text-[10px] font-extrabold uppercase tracking-widest text-slate-400 lg:block">
              Menu Utama Bendahara
            </p>
            <nav
              aria-label="Navigasi Admin"
              className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:space-y-1.5 lg:pb-0"
            >
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive =
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`group flex shrink-0 items-center gap-3 rounded-2xl px-3.5 py-3 transition-all ${
                      isActive
                        ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/25"
                        : "text-slate-700 hover:bg-white/80 hover:text-indigo-600"
                    }`}
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "neu-card-sm text-slate-600 group-hover:text-indigo-600"
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-extrabold sm:text-sm">
                        {item.label}
                      </p>
                      <p
                        className={`hidden text-[11px] lg:block ${
                          isActive ? "text-indigo-100" : "text-slate-400"
                        }`}
                      >
                        {item.desc}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Footer Info & Logout */}
        <div className="mt-6 border-t border-slate-200/80 pt-4">
          <div className="neu-inset mb-3 flex items-center justify-between px-3.5 py-2.5 text-xs">
            <div>
              <span className="block text-[10px] font-bold uppercase text-slate-400">
                Bendahara Aktif
              </span>
              <span
                className="font-mono font-bold text-slate-800"
                title="Akun Bendahara Aktif"
              >
                {maskEmail(adminEmail)}
              </span>
            </div>
            <Link
              href="/"
              className="neu-card-sm inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-extrabold text-indigo-600 hover:text-indigo-700"
            >
              Portal Publik
              <ExternalLink className="h-3 w-3" />
            </Link>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={isPending}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-extrabold text-rose-700 transition hover:bg-rose-100 disabled:opacity-60"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            {isPending ? "Keluar..." : "Logout Bendahara"}
          </button>
        </div>
      </div>
    </aside>
  );
}
