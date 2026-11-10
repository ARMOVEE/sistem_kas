import { redirect } from "next/navigation";
import { getVerifiedAdminSession } from "@/lib/supabase/auth";
import { getKasSettings } from "@/lib/supabase/repository";
import { Sidebar } from "@/components/admin/Sidebar";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getVerifiedAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const settings = await getKasSettings();

  return (
    <div className="flex min-h-screen w-full max-w-full flex-col sm:flex-row overflow-x-hidden bg-neutral-25 text-neutral-900">
      <Sidebar
        adminEmail={session.email}
        classNameLabel={settings.class_name}
        role={session.role}
      />
      <main className="flex-1 min-w-0 w-full max-w-full overflow-x-hidden px-2 sm:px-8 py-2.5 sm:py-8 pb-20 sm:pb-8 lg:px-10">
        <div className="mx-auto w-full max-w-[1200px] min-w-0">
          {session.role === "tamu" && (
            <div
              role="status"
              className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-brand-200 bg-brand-50/80 px-4 py-3 text-sm text-brand-900 shadow-xs"
            >
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-2.5 w-2.5 rounded-full bg-brand-600 animate-pulse shrink-0" />
                <p className="text-xs sm:text-sm">
                  <strong className="font-semibold text-brand-800">Mode Akses Tamu (Hanya Lihat):</strong> Anda dapat meninjau rekapan kas dan mengunduh laporan keuangan (PDF, Excel, Word). Hak untuk mengubah, menambah, atau menghapus data dikunci khusus untuk Admin Bendahara.
                </p>
              </div>
              <span className="hidden sm:inline-flex shrink-0 items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-brand-100 text-brand-800 border border-brand-200">
                View Only
              </span>
            </div>
          )}
          {children}
        </div>
      </main>
    </div>
  );
}
