import {
  getAllPayments,
  getAllStudents,
  getKasSettings,
} from "@/lib/supabase/repository";
import { getJakartaTodayISO } from "@/lib/utils/format";
import { calculateElapsedWeeks } from "@/lib/kas/calculateStatus";
import { computeArrearsList } from "@/lib/kas/period";
import { ArrearsClient } from "./ArrearsClient";

export const dynamic = "force-dynamic";

export default async function AdminArrearsPage() {
  const [students, payments, settings] = await Promise.all([
    getAllStudents(),
    getAllPayments(),
    getKasSettings(),
  ]);

  const todayISO = getJakartaTodayISO();
  const elapsedWeeks = calculateElapsedWeeks(settings.start_date, todayISO);
  const arrearsData = computeArrearsList({
    students,
    payments,
    settings,
    todayISO,
  });

  return (
    <ArrearsClient
      items={arrearsData.arrearItems}
      totalArrears={arrearsData.totalArrears}
      activeStudentCount={students.filter((s) => s.is_active).length}
      elapsedWeeks={elapsedWeeks}
      weeklyAmount={settings.weekly_amount}
      classNameLabel={settings.class_name}
    />
  );
}
