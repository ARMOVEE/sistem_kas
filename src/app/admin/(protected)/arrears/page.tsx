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
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Daftar Tunggakan Mahasiswa
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Pantau daftar mahasiswa aktif yang masih memiliki sisa kewajiban kas
          dan unduh dalam format CSV.
        </p>
      </div>

      <ArrearsClient
        items={arrearsData.arrearItems}
        totalArrears={arrearsData.totalArrears}
        elapsedWeeks={elapsedWeeks}
        weeklyAmount={settings.weekly_amount}
        classNameLabel={settings.class_name}
      />
    </div>
  );
}

