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
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Catat Pembayaran Kas
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Input pembayaran tunai maupun transfer, filter riwayat transaksi, dan
          koreksi data bila diperlukan.
        </p>
      </div>

      <PaymentsClient
        students={students}
        initialPayments={payments}
        todayISO={todayISO}
        weeklyAmount={settings.weekly_amount}
      />
    </div>
  );
}

