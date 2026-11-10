import Link from "next/link";
import { getVerifiedAdminSession } from "@/lib/supabase/auth";
import { StatusForm, PublicViewState } from "@/components/public/StatusForm";
import { LogoMark } from "@/components/ui/LogoMark";
import { DigitechHoverLogo } from "@/components/ui/DigitechHoverLogo";
import { checkStatus } from "./actions";
import { COPY } from "@/lib/copy";

export const dynamic = "force-dynamic";

interface PublicPageProps {
  searchParams?: Promise<{ state?: string }>;
}

const VALID_STATES: PublicViewState[] = [
  "home",
  "lunas",
  "menunggak",
  "not-found",
  "rate-limit",
];

export default async function PublicStatusPage({ searchParams }: PublicPageProps) {
  const resolvedParams = searchParams
    ? await searchParams
    : { state: undefined };

  const rawState = resolvedParams?.state as PublicViewState | undefined;
  const initialState: PublicViewState =
    rawState && VALID_STATES.includes(rawState) ? rawState : "home";

  const session = await getVerifiedAdminSession();

  return (
    <div className="flex min-h-screen flex-col bg-neutral-25 text-neutral-900">
      {/* Header App Bar */}
      <header className="sticky top-0 z-30 h-14 md:h-16 border-b border-neutral-200 bg-neutral-0/95 backdrop-blur-xs">
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-2 px-4 sm:px-8 lg:px-12">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2 sm:gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-sm"
          >
            <LogoMark size={34} />
            <span className="text-sm sm:text-base font-semibold text-neutral-900 truncate">
              {COPY.app.shortTitle}
            </span>
            {session?.role === "admin" && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-success-50 text-success-700 border border-success-200">
                Admin
              </span>
            )}
            {session?.role === "tamu" && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-brand-50 text-brand-700 border border-brand-200">
                Tamu
              </span>
            )}
          </Link>

          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <DigitechHoverLogo size={22} textClassName="hidden xs:inline sm:inline" />
            {session ? (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Link
                  href="/admin/dashboard"
                  className="inline-flex h-9 items-center justify-center rounded-md border border-brand-200 bg-brand-50/70 px-3 text-xs md:text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                >
                  {session.role === "admin" ? "Dashboard" : "Lihat Kas"}
                </Link>
                <Link
                  href="/api/admin/logout"
                  prefetch={false}
                  title="Keluar dari sesi"
                  className="inline-flex h-9 items-center justify-center rounded-md border border-neutral-200 bg-neutral-0 px-2.5 text-xs md:text-sm font-medium text-neutral-600 transition-colors hover:bg-danger-50 hover:text-danger-700 hover:border-danger-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                >
                  Keluar
                </Link>
              </div>
            ) : (
              <Link
                href="/admin/login"
                className="inline-flex h-9 items-center justify-center rounded-md border border-brand-200 bg-brand-50/70 px-3 text-xs md:text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                Masuk
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col items-center justify-start md:justify-center px-4 py-6 sm:px-8 md:py-16">
        <StatusForm
          key={initialState}
          onCheckStatus={checkStatus}
          initialState={initialState}
        />
      </main>
    </div>
  );
}
