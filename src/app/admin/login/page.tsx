import Link from "next/link";
import { redirect } from "next/navigation";
import { getVerifiedAdminSession } from "@/lib/supabase/auth";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { LogoMark } from "@/components/ui/LogoMark";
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
      <header className="h-14 md:h-16 border-b border-neutral-200 bg-neutral-0">
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between px-4 sm:px-8 lg:px-12">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-sm"
          >
            <LogoMark size={36} />
            <div className="flex items-center gap-2">
              <div className="flex flex-col leading-tight">
                <span className="text-sm md:text-base font-semibold text-neutral-900">
                  {COPY.app.shortTitle}
                </span>
                <span className="text-xs text-neutral-500">
                  Digitech University
                </span>
              </div>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-brand-50 text-brand-700 border border-brand-200">
                Tamu
              </span>
            </div>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col items-center justify-start md:justify-center px-4 py-8 sm:px-8 md:py-16">
        <LoginForm isLocalMode={isLocalMode} localHintEmail={localHintEmail} />
      </main>
    </div>
  );
}
