import Link from "next/link";
import { redirect } from "next/navigation";
import { getVerifiedAdminSession } from "@/lib/supabase/auth";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { LogoMark } from "@/components/ui/LogoMark";
import { DigitechHoverLogo } from "@/components/ui/DigitechHoverLogo";
import { LoginForm } from "./LoginForm";
import { COPY } from "@/lib/copy";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const session = await getVerifiedAdminSession();
  if (session) {
    redirect("/admin/dashboard");
  }

  const isLocalMode = !isSupabaseConfigured();
  const localHintEmail = process.env.LOCAL_ADMIN_EMAIL;

  return (
    <div className="flex min-h-screen flex-col bg-neutral-25 text-neutral-900">
      {/* Header App Bar */}
      <header className="sticky top-0 z-30 h-14 md:h-16 border-b border-neutral-200 bg-neutral-0/95 backdrop-blur-xs">
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-2 px-4 sm:px-8 lg:px-12">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-sm"
          >
            <LogoMark size={34} />
            <div className="flex flex-col leading-tight">
              <span className="text-sm md:text-base font-semibold text-neutral-900">
                {COPY.app.shortTitle}
              </span>
              <span className="text-xs text-neutral-500">
                Digitech University
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <DigitechHoverLogo size={22} textClassName="hidden sm:inline" />
            <Link
              href="/"
              className="inline-flex h-9 items-center justify-center rounded-md border border-neutral-200 bg-neutral-0 px-3 text-xs md:text-sm font-semibold text-neutral-700 transition-colors hover:bg-neutral-50"
            >
              Ke Beranda
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col items-center justify-start md:justify-center px-4 py-6 sm:px-8 md:py-16">
        <LoginForm isLocalMode={isLocalMode} localHintEmail={localHintEmail} />
      </main>
    </div>
  );
}
