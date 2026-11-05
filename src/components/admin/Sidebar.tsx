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
    label: "Dashboard Rekap",
    icon: LayoutDashboard,
  },
  {
    href: "/admin/payments",
    label: "Catat Pembayaran",
    icon: Receipt,
  },
  {
    href: "/admin/students",
    label: "Data Mahasiswa",
    icon: Users,
  },
  {
    href: "/admin/arrears",
    label: "Daftar Tunggakan",
    icon: AlertTriangle,
  },
  {
    href: "/admin/settings",
    label: "Pengaturan Kas",
    icon: Settings,
  },
];

export function Sidebar({ adminEmail, classNameLabel }: SidebarProps) {
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  function handleLogout() {
    startTransition(async () => {
      await logoutAdminAction();
      // Full page reload untuk membersihkan seluruh memory & cache client
      window.location.href = "/admin/login";
    });
  }

  return (
    <aside className="flex w-full flex-col border-b border-slate-200 bg-white lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
      {isPending && <Loader overlay label="Mengeluarkan sesi bendahara..." />}
      {/* Brand */}
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <Wallet className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-extrabold text-slate-900">
              Bendahara Kas
            </p>
            <p className="text-xs font-medium text-slate-500">
              {classNameLabel}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav
        aria-label="Navigasi Admin"
        className="flex gap-1 overflow-x-auto p-3 lg:flex-1 lg:flex-col lg:space-y-1"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition sm:text-sm ${
                isActive
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer Info & Logout */}
      <div className="border-t border-slate-100 p-4">
        <div className="mb-3 flex items-center justify-between text-xs text-slate-500">
          <span title="Akun Bendahara Aktif">{maskEmail(adminEmail)}</span>
          <Link
            href="/"
            className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline"
          >
            Web Publik
            <ExternalLink className="h-3 w-3" />
          </Link>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          disabled={isPending}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-60"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          {isPending ? "Keluar..." : "Logout Bendahara"}
        </button>
      </div>
    </aside>
  );
}

