import { getAllExpenses, getKasSettings } from "@/lib/supabase/repository";
import { getVerifiedAdminSession } from "@/lib/supabase/auth";
import { getJakartaTodayISO } from "@/lib/utils/format";
import { ExpensesClient } from "./ExpensesClient";

export const dynamic = "force-dynamic";

export default async function AdminExpensesPage() {
  const [expenses, settings, session] = await Promise.all([
    getAllExpenses(),
    getKasSettings(),
    getVerifiedAdminSession(),
  ]);

  const todayISO = getJakartaTodayISO();
  const isReadOnly = session?.role === "tamu";

  return (
    <ExpensesClient
      initialExpenses={expenses}
      todayISO={todayISO}
      classNameLabel={settings.class_name}
      isReadOnly={isReadOnly}
    />
  );
}

