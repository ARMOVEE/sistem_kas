import { getAllExpenses, getKasSettings } from "@/lib/supabase/repository";
import { getJakartaTodayISO } from "@/lib/utils/format";
import { ExpensesClient } from "./ExpensesClient";

export const dynamic = "force-dynamic";

export default async function AdminExpensesPage() {
  const [expenses, settings] = await Promise.all([
    getAllExpenses(),
    getKasSettings(),
  ]);

  const todayISO = getJakartaTodayISO();

  return (
    <ExpensesClient
      initialExpenses={expenses}
      todayISO={todayISO}
      classNameLabel={settings.class_name}
    />
  );
}

