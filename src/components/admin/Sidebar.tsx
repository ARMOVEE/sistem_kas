"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAdminAction } from "@/app/admin/login/actions";
import { LogoMark } from "@/components/ui/LogoMark";
import {
  LayoutDashboard,
  Users,
  Wallet,
  Receipt,
  AlertCircle,
  Settings,
  LogOut,
  Menu,
  X,
  Home,
} from "lucide-react";
import { COPY } from "@/lib/copy";

interface SidebarProps {
  adminEmail: string;
  classNameLabel: string;
}

const PRIMARY_NAV_ITEMS = [
  {
    href: "/admin/dashboard",
    label: COPY.admin.navDashboard,
    icon: LayoutDashboard,
  },
  {
    href: "/admin/students",
    label: COPY.admin.navStudents,
    icon: Users,
  },
  {
    href: "/admin/payments",
    label: COPY.admin.navPayments,
    icon: Wallet,
  },
  {
    href: "/admin/expenses",
    label: COPY.admin.navExpenses,
    icon: Receipt,
  },
  {
    href: "/admin/arrears",
    label: COPY.admin.navArrears,
    icon: AlertCircle,
  },
  {
    href: "/admin/settings",
    label: COPY.admin.navSettings,
    icon: Settings,
  },
];

const MOBILE_BOTTOM_ITEMS = [
  {
    href: "/admin/dashboard",
    label: COPY.admin.navDashboard,
    icon: LayoutDashboard,
  },
  {
    href: "/admin/students",
    label: COPY.admin.navStudents,
    icon: Users,
  },
  {
    href: "/admin/payments",
    label: COPY.admin.navPayments,
    icon: Wallet,
  },
];

export function Sidebar({ adminEmail, classNameLabel }: SidebarProps) {
  const pathname = usePathname();
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleLogout() {
    startTransition(async () => {
      await logoutAdminAction();
      window.location.href = "/admin/login";
    });
  }

  const isMoreActive =
    pathname.startsWith("/admin/expenses") ||
    pathname.startsWith("/admin/arrears") ||
    pathname.startsWith("/admin/settings");

  return (
    <>
      {/* Desktop Sidebar (240px) & Tablet Icon Rail (72px) */}
      <aside
        aria-label="Navigasi Admin"
        className="hidden sm:flex sm:w-[72px] lg:w-[240px] shrink-0 flex-col justify-between border-r border-neutral-200 bg-neutral-0 select-none"
      >
        <div className="flex flex-col">
          {/* Brand Logo Header */}
          <div className="flex h-16 items-center justify-center lg:justify-start px-3 lg:px-5 border-b border-neutral-100">
            <Link
              href="/admin/dashboard"
              title={`${COPY.app.shortTitle} (${classNameLabel})`}
              className="inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-sm"
            >
              <LogoMark size={36} />
              <span className="hidden lg:inline text-base font-semibold text-neutral-900">
                {COPY.app.shortTitle}
              </span>
            </Link>
          </div>

          {/* Nav Items */}
          <nav className="mt-4 flex flex-col gap-1 px-2 lg:px-3">
            {PRIMARY_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={item.label}
                  className={`relative flex h-11 items-center justify-center lg:justify-start gap-3 rounded-md px-3 text-sm transition-colors ${
                    isActive
                      ? "bg-brand-50 font-semibold text-brand-700"
                      : "font-medium text-neutral-700 hover:bg-neutral-25 hover:text-neutral-900"
                  }`}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-full bg-red-500"
                    />
                  )}
                  <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span className="hidden lg:inline">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Actions: Home & Logout */}
        <div className="p-2 lg:p-3 border-t border-neutral-100 flex flex-col gap-1">
          <Link
            href="/"
            title="Ke Halaman Utama (Home)"
            className="flex h-11 w-full items-center justify-center lg:justify-start gap-3 rounded-md px-3 text-sm font-medium text-neutral-700 hover:bg-neutral-25 hover:text-neutral-900 transition-colors"
          >
            <Home className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="hidden lg:inline">Home</span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            disabled={isPending}
            title={COPY.admin.logoutButton}
            className="flex h-11 w-full items-center justify-center lg:justify-start gap-3 rounded-md px-3 text-sm font-medium text-neutral-700 hover:bg-neutral-25 hover:text-danger-700 transition-colors cursor-pointer disabled:opacity-50"
          >
            <LogOut className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="hidden lg:inline">
              {isPending ? "Keluar..." : COPY.admin.logoutButton}
            </span>
          </button>

          <div className="hidden lg:block px-3 pt-1">
            <p className="truncate text-xs font-medium text-neutral-400" title={adminEmail}>
              {adminEmail}
            </p>
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Navigation Bar (4 items: Dashboard, Mahasiswa, Pembayaran, Lainnya) */}
      <nav
        aria-label="Navigasi Bawah Mobile"
        className="fixed bottom-0 left-0 right-0 z-40 flex h-16 items-center justify-around border-t border-neutral-200 bg-neutral-0 sm:hidden select-none"
      >
        {MOBILE_BOTTOM_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setIsMoreOpen(false)}
              className={`relative flex h-full flex-1 flex-col items-center justify-center gap-1 text-xs ${
                isActive
                  ? "font-semibold text-brand-700"
                  : "font-medium text-neutral-500 hover:text-neutral-900"
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 h-[3px] w-8 rounded-b-full bg-red-500"
                />
              )}
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}

        <button
          type="button"
          onClick={() => setIsMoreOpen((v) => !v)}
          className={`relative flex h-full flex-1 flex-col items-center justify-center gap-1 text-xs cursor-pointer ${
            isMoreActive || isMoreOpen
              ? "font-semibold text-brand-700"
              : "font-medium text-neutral-500 hover:text-neutral-900"
          }`}
        >
          {(isMoreActive || isMoreOpen) && (
            <span
              aria-hidden="true"
              className="absolute top-0 h-[3px] w-8 rounded-b-full bg-red-500"
            />
          )}
          {isMoreOpen ? (
            <X className="h-5 w-5 shrink-0" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5 shrink-0" aria-hidden="true" />
          )}
          <span>{COPY.admin.navMore}</span>
        </button>
      </nav>

      {/* Mobile Sheet for "Lainnya" (Tunggakan, Pengaturan, Keluar) */}
      {isMoreOpen && (
        <div
          className="fixed inset-0 z-30 bg-neutral-900/40 backdrop-blur-xs sm:hidden"
          onClick={() => setIsMoreOpen(false)}
        >
          <div
            className="absolute bottom-16 left-0 right-0 rounded-t-2xl border-t border-neutral-200 bg-neutral-0 p-4 shadow-elevated"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center gap-2.5 px-2 pb-3 border-b border-neutral-100">
              <LogoMark size={32} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-neutral-900">
                  {COPY.app.shortTitle} ({classNameLabel})
                </p>
                <p className="truncate text-xs text-neutral-500">
                  {adminEmail}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <Link
                href="/admin/expenses"
                onClick={() => setIsMoreOpen(false)}
                className={`flex h-11 items-center gap-3 rounded-md px-3 text-sm ${
                  pathname.startsWith("/admin/expenses")
                    ? "bg-brand-50 font-semibold text-brand-700"
                    : "font-medium text-neutral-700 hover:bg-neutral-25"
                }`}
              >
                <Receipt className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{COPY.admin.navExpenses}</span>
              </Link>

              <Link
                href="/admin/arrears"
                onClick={() => setIsMoreOpen(false)}
                className={`flex h-11 items-center gap-3 rounded-md px-3 text-sm ${
                  pathname.startsWith("/admin/arrears")
                    ? "bg-brand-50 font-semibold text-brand-700"
                    : "font-medium text-neutral-700 hover:bg-neutral-25"
                }`}
              >
                <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{COPY.admin.navArrears}</span>
              </Link>

              <Link
                href="/admin/settings"
                onClick={() => setIsMoreOpen(false)}
                className={`flex h-11 items-center gap-3 rounded-md px-3 text-sm ${
                  pathname.startsWith("/admin/settings")
                    ? "bg-brand-50 font-semibold text-brand-700"
                    : "font-medium text-neutral-700 hover:bg-neutral-25"
                }`}
              >
                <Settings className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{COPY.admin.navSettings}</span>
              </Link>

              <div className="my-1 border-t border-neutral-100" />

              <Link
                href="/"
                onClick={() => setIsMoreOpen(false)}
                className="flex h-11 items-center gap-3 rounded-md px-3 text-sm font-medium text-neutral-700 hover:bg-neutral-25"
              >
                <Home className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>Home</span>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                disabled={isPending}
                className="flex h-11 w-full items-center gap-3 rounded-md px-3 text-sm font-medium text-danger-700 hover:bg-danger-50 cursor-pointer"
              >
                <LogOut className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>
                  {isPending ? "Keluar..." : COPY.admin.logoutButton}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Sidebar;
