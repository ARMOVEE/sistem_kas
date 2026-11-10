"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAdminAction } from "@/app/admin/login/actions";
import { LogoMark } from "@/components/ui/LogoMark";
import { DigitechHoverLogo } from "@/components/ui/DigitechHoverLogo";
import { Dialog } from "@/components/ui/Dialog";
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
import type { UserRole } from "@/lib/supabase/auth";

interface SidebarProps {
  adminEmail: string;
  classNameLabel: string;
  role?: UserRole;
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

export function Sidebar({ adminEmail, classNameLabel, role = "admin" }: SidebarProps) {
  const pathname = usePathname();
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);

  function promptLogout() {
    setIsMoreOpen(false);
    setIsLogoutConfirmOpen(true);
  }

  async function handleLogout() {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logoutAdminAction();
    } catch {
      // Tetap arahkan ke tampilan utama meskipun ada kendala jaringan
    } finally {
      window.location.replace("/");
    }
  }

  const isMoreActive =
    pathname.startsWith("/admin/expenses") ||
    pathname.startsWith("/admin/arrears") ||
    pathname.startsWith("/admin/settings");

  const isTamu = role === "tamu";
  const userTitle = isTamu ? "Tamu" : "Bendahara";
  const userInitial = isTamu ? "T" : adminEmail ? adminEmail.charAt(0).toUpperCase() : "B";

  return (
    <>
      {/* Mobile Top App Bar (< 640px) */}
      <header className="sticky top-0 z-30 flex h-14 w-full max-w-full overflow-hidden items-center justify-between border-b border-neutral-200 bg-neutral-0/95 px-3 xs:px-4 backdrop-blur-xs sm:hidden select-none">
        <Link
          href="/admin/dashboard"
          className="inline-flex min-h-[44px] min-w-0 shrink items-center gap-1.5 xs:gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-sm"
        >
          <LogoMark size={28} />
          <span className="truncate max-w-[85px] xs:max-w-none text-xs xs:text-sm font-semibold text-neutral-900">
            {COPY.app.shortTitle}
          </span>
          {isTamu ? (
            <span className="shrink-0 inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-brand-50 text-brand-700 border border-brand-200">
              Tamu
            </span>
          ) : (
            <span className="shrink-0 inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-success-50 text-success-700 border border-success-200">
              Admin
            </span>
          )}
        </Link>

        <div className="flex shrink-0 items-center gap-1 xs:gap-1.5">
          <DigitechHoverLogo size={20} textClassName="hidden" />
          <Link
            href="/"
            title="Ke Halaman Utama"
            aria-label="Ke Halaman Utama"
            className="inline-flex h-8 w-8 xs:h-9 xs:w-9 items-center justify-center rounded-md border border-neutral-200 bg-neutral-0 text-neutral-700 hover:bg-neutral-50"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={promptLogout}
            disabled={isLoggingOut}
            title="Keluar ke Halaman Utama"
            aria-label="Keluar ke Halaman Utama"
            className="inline-flex h-8 xs:h-9 items-center gap-1 rounded-md border border-danger-200 bg-danger-50/70 px-2 xs:px-2.5 text-xs font-semibold text-danger-700 hover:bg-danger-100 disabled:opacity-50 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isLoggingOut ? "..." : "Keluar"}</span>
          </button>
        </div>
      </header>

      {/* Desktop Sidebar (240px) & Tablet Icon Rail (72px) */}
      <aside
        aria-label="Navigasi Admin"
        className="hidden sm:flex sm:w-[72px] lg:w-[240px] shrink-0 flex-col justify-between border-r border-neutral-200 bg-neutral-0 select-none"
      >
        <div className="flex flex-col">
          {/* Brand Logo Header with Role Badge */}
          <div className="flex h-16 items-center justify-center lg:justify-start px-3 lg:px-5 border-b border-neutral-100">
            <Link
              href="/admin/dashboard"
              title={`${COPY.app.shortTitle} (${classNameLabel})`}
              className="inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-sm"
            >
              <LogoMark size={36} />
              <div className="hidden lg:flex items-center gap-2">
                <span className="text-base font-semibold text-neutral-900">
                  {COPY.app.shortTitle}
                </span>
                {isTamu ? (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-brand-50 text-brand-700 border border-brand-200">
                    Tamu
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-success-50 text-success-700 border border-success-200">
                    Admin
                  </span>
                )}
              </div>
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

        {/* Bottom Section: Digitech Campus Logo, Divider Line, Home, Logout & Bendahara Profile */}
        <div className="flex flex-col">
          {/* Campus Logo (Digitech University) right above the Home divider line */}
          <div className="px-2 lg:px-3 pb-1.5 flex items-center justify-center lg:justify-start">
            <DigitechHoverLogo size={22} textClassName="hidden lg:inline text-xs font-semibold" />
          </div>

          {/* Garis Pembatas Menu Home */}
          <div className="border-t border-neutral-100" />

          {/* Bottom Actions: Home, Logout, and Bendahara Profile Card */}
          <div className="p-2 lg:p-3 flex flex-col gap-1">
          <Link
            href="/"
            title="Ke Halaman Utama (Home)"
            className="flex h-10 w-full items-center justify-center lg:justify-start gap-3 rounded-md px-3 text-sm font-medium text-neutral-700 hover:bg-neutral-25 hover:text-neutral-900 transition-colors"
          >
            <Home className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="hidden lg:inline">Home</span>
          </Link>

          <button
            type="button"
            onClick={promptLogout}
            disabled={isLoggingOut}
            title={COPY.admin.logoutButton}
            className="flex h-10 w-full items-center justify-center lg:justify-start gap-3 rounded-md px-3 text-sm font-medium text-neutral-700 hover:bg-neutral-25 hover:text-danger-700 transition-colors cursor-pointer disabled:opacity-50"
          >
            <LogOut className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="hidden lg:inline">
              {isLoggingOut ? "Keluar..." : COPY.admin.logoutButton}
            </span>
          </button>

          {/* User Profile Card (Bendahara / Tamu) */}
          <div className="mt-2 pt-2 border-t border-neutral-100">
            {/* Desktop Full Card (240px) */}
            <div className="hidden lg:flex items-center gap-2.5 rounded-lg border border-neutral-200/80 bg-neutral-25 p-2 transition-all hover:bg-neutral-50">
              <div className="relative shrink-0">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-md text-xs font-bold text-white shadow-xs ${
                    isTamu ? "bg-brand-500" : "bg-brand-600"
                  }`}
                >
                  {userInitial}
                </div>
                <span
                  className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-white ${
                    isTamu ? "bg-brand-500" : "bg-success-700"
                  }`}
                  title={isTamu ? "Tamu (Hanya Lihat)" : "Bendahara (Online)"}
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <p className="truncate text-xs font-semibold text-neutral-900">
                    {userTitle}
                  </p>
                  {isTamu ? (
                    <span className="shrink-0 inline-flex items-center px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-brand-50 text-brand-700 border border-brand-200">
                      Hanya Lihat
                    </span>
                  ) : (
                    <span className="shrink-0 inline-flex items-center px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-success-50 text-success-700 border border-success-200">
                      Aktif
                    </span>
                  )}
                </div>
                <p
                  className="truncate text-[11px] text-neutral-500"
                  title={adminEmail}
                >
                  {adminEmail}
                </p>
              </div>
            </div>

            {/* Tablet Icon Rail (72px) */}
            <div className="flex lg:hidden items-center justify-center py-1">
              <div className="relative" title={`${userTitle}: ${adminEmail} (${isTamu ? "Hanya Lihat" : "Aktif"})`}>
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-md text-xs font-bold text-white shadow-xs ${
                    isTamu ? "bg-brand-500" : "bg-brand-600"
                  }`}
                >
                  {userInitial}
                </div>
                <span
                  className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-white ${
                    isTamu ? "bg-brand-500" : "bg-success-700"
                  }`}
                  title={isTamu ? "Hanya Lihat" : "Online"}
                />
              </div>
            </div>
          </div>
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
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-neutral-900">
                    {COPY.app.shortTitle} ({classNameLabel})
                  </p>
                  {isTamu ? (
                    <span className="inline-flex items-center px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-brand-50 text-brand-700 border border-brand-200">
                      Tamu
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-success-50 text-success-700 border border-success-200">
                      Admin
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span
                    className={`h-2 w-2 rounded-full shrink-0 ${
                      isTamu ? "bg-brand-500" : "bg-success-700"
                    }`}
                  />
                  <p className="truncate text-xs text-neutral-500">
                    {adminEmail}
                  </p>
                </div>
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

              {/* Logo Kampus Digitech University interaktif - tepat di atas pembatas garis Home */}
              <div className="px-2 pt-2 pb-1">
                <DigitechHoverLogo size={20} textClassName="text-xs font-semibold" />
              </div>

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
                onClick={promptLogout}
                disabled={isLoggingOut}
                className="flex h-11 w-full items-center gap-3 rounded-md px-3 text-sm font-medium text-danger-700 hover:bg-danger-50 cursor-pointer"
              >
                <LogOut className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>
                  {isLoggingOut ? "Keluar..." : COPY.admin.logoutButton}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Dialog Konfirmasi Keluar */}
      <Dialog
        isOpen={isLogoutConfirmOpen}
        onClose={() => {
          if (!isLoggingOut) setIsLogoutConfirmOpen(false);
        }}
        title="Konfirmasi Keluar"
        description="Apakah Anda yakin ingin keluar dari sistem Kas Kelas?"
        primaryAction={{
          label: isLoggingOut ? "Keluar..." : "Ya, Keluar",
          variant: "destructive",
          onClick: handleLogout,
          isLoading: isLoggingOut,
        }}
        secondaryAction={{
          label: "Batal",
          onClick: () => setIsLogoutConfirmOpen(false),
        }}
      />
    </>
  );
}

export default Sidebar;
