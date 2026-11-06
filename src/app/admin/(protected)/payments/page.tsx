import {
  getAllPayments,
  getAllStudents,
  getKasSettings,
} from "@/lib/supabase/repository";
import { getJakartaTodayISO } from "@/lib/utils/format";
import { PaymentsClient } from "./PaymentsClient";

export const dynamic = "force-dynamic";

export default async function AdminPaymentsPage() {
  const [students, payments, settings] = await Promise.all([
    getAllStudents(),
    getAllPayments(),
    getKasSettings(),
  ]);

  const todayISO = getJakartaTodayISO();

  return (
    <PaymentsClient
      students={students}
      initialPayments={payments}
      todayISO={todayISO}
      weeklyAmount={settings.weekly_amount}
    />
  );
}
