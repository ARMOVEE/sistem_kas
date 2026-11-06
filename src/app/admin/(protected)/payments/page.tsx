import {
  getAllPayments,
  getAllStudents,
  getKasSettings,
} from "@/lib/supabase/repository";
import { getVerifiedAdminSession } from "@/lib/supabase/auth";
import { getJakartaTodayISO } from "@/lib/utils/format";
import { PaymentsClient } from "./PaymentsClient";

export const dynamic = "force-dynamic";

export default async function AdminPaymentsPage() {
  const [students, payments, settings, session] = await Promise.all([
    getAllStudents(),
    getAllPayments(),
    getKasSettings(),
    getVerifiedAdminSession(),
  ]);

  const todayISO = getJakartaTodayISO();
  const isReadOnly = session?.role === "tamu";

  return (
    <PaymentsClient
      students={students}
      initialPayments={payments}
      todayISO={todayISO}
      weeklyAmount={settings.weekly_amount}
      isReadOnly={isReadOnly}
    />
  );
}
