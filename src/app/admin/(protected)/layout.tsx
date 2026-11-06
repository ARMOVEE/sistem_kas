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
    <div className="flex min-h-screen flex-col sm:flex-row bg-neutral-25 text-neutral-900">
      <Sidebar
        adminEmail={session.email}
        classNameLabel={settings.class_name}
      />
      <main className="flex-1 overflow-x-hidden px-4 py-6 pb-24 sm:px-8 sm:py-8 sm:pb-8 lg:px-10">
        <div className="mx-auto max-w-[1200px]">{children}</div>
      </main>
    </div>
  );
}
