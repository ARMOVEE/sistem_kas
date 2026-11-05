import { redirect } from "next/navigation";
import { getVerifiedAdminSession } from "@/lib/supabase/auth";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { LoginForm } from "./LoginForm";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const session = await getVerifiedAdminSession();
  if (session) {
    redirect("/admin/dashboard");
  }

  const isLocalMode = !isSupabaseConfigured();
  const localHintEmail = process.env.LOCAL_ADMIN_EMAIL;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#e0e0e0] px-4 py-12">
      <LoginForm isLocalMode={isLocalMode} localHintEmail={localHintEmail} />
    </main>
  );
}

