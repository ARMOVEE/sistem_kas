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
    <div className="flex min-h-screen flex-col lg:flex-row">
      <Sidebar
        adminEmail={session.email}
        classNameLabel={settings.class_name}
      />
      <main className="flex-1 overflow-x-hidden p-4 sm:p-6 lg:py-6 lg:pr-8 lg:pl-3">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
