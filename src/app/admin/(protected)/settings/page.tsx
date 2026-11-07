import { getKasSettings } from "@/lib/supabase/repository";
import { getVerifiedAdminSession } from "@/lib/supabase/auth";
import { getJakartaTodayISO } from "@/lib/utils/format";
import {
  calculateElapsedMonths,
  calculateElapsedWeeks,
} from "@/lib/kas/calculateStatus";
import { SettingsForm } from "./SettingsForm";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const [settings, session] = await Promise.all([
    getKasSettings(),
    getVerifiedAdminSession(),
  ]);

  const calcMonths =
    typeof calculateElapsedMonths === "function"
      ? calculateElapsedMonths
      : calculateElapsedWeeks;
  const elapsedMonths = calcMonths(
    settings.start_date,
    getJakartaTodayISO()
  );

  const isReadOnly = session?.role === "tamu";

  return (
    <div className="space-y-5 pb-16 sm:pb-0">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 md:text-[30px] md:leading-[38px]">
          Pengaturan Kas
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          Kelola nominal iuran bulanan dan data kas {settings.class_name}
        </p>
      </div>

      <SettingsForm
        initialSettings={settings}
        elapsedWeeks={elapsedMonths}
        isReadOnly={isReadOnly}
      />
    </div>
  );
}
