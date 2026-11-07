import {
  getAllPayments,
  getAllStudents,
  getKasSettings,
} from "@/lib/supabase/repository";
import { getVerifiedAdminSession } from "@/lib/supabase/auth";
import { getJakartaTodayISO } from "@/lib/utils/format";
import {
  calculateElapsedMonths,
  calculateElapsedWeeks,
} from "@/lib/kas/calculateStatus";
import { computeArrearsList } from "@/lib/kas/period";
import { ArrearsClient } from "./ArrearsClient";

export const dynamic = "force-dynamic";

export default async function AdminArrearsPage() {
  const [students, payments, settings, session] = await Promise.all([
    getAllStudents(),
    getAllPayments(),
    getKasSettings(),
    getVerifiedAdminSession(),
  ]);

  const todayISO = getJakartaTodayISO();
  const calcMonths =
    typeof calculateElapsedMonths === "function"
      ? calculateElapsedMonths
      : calculateElapsedWeeks;
  const elapsedMonths = calcMonths(settings.start_date, todayISO);
  const arrearsData = computeArrearsList({
    students,
    payments,
    settings,
    todayISO,
  });

  const isReadOnly = session?.role === "tamu";

  return (
    <ArrearsClient
      items={arrearsData.arrearItems}
      totalArrears={arrearsData.totalArrears}
      activeStudentCount={students.filter((s) => s.is_active).length}
      elapsedWeeks={elapsedMonths}
      weeklyAmount={settings.weekly_amount}
      classNameLabel={settings.class_name}
      isReadOnly={isReadOnly}
    />
  );
}
