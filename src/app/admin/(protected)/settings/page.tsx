import { getKasSettings } from "@/lib/supabase/repository";
import { getJakartaTodayISO } from "@/lib/utils/format";
import { calculateElapsedWeeks } from "@/lib/kas/calculateStatus";
import { SettingsForm } from "./SettingsForm";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const settings = await getKasSettings();
  const elapsedWeeks = calculateElapsedWeeks(
    settings.start_date,
    getJakartaTodayISO()
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Pengaturan Kas Kelas
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Atur nominal iuran mingguan dan tanggal mulai perhitungan kas kelas.
        </p>
      </div>

      <SettingsForm initialSettings={settings} elapsedWeeks={elapsedWeeks} />
    </div>
  );
}

