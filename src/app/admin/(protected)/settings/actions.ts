"use server";

import { revalidatePath } from "next/cache";
import { assertAdminAndCsrf } from "@/lib/supabase/auth";
import { updateKasSettingsRepo } from "@/lib/supabase/repository";
import { kasSettingsSchema } from "@/lib/validators";

export async function updateKasSettingsAction(
  formData: FormData
): Promise<{ success: boolean; error?: string }> {
  try {
    await assertAdminAndCsrf(formData);

    const parsed = kasSettingsSchema.safeParse({
      weekly_amount: formData.get("weekly_amount"),
      start_date: formData.get("start_date"),
      class_name: formData.get("class_name") || "Kelas C3.25",
      initial_balance: formData.get("initial_balance") || 0,
      initial_balance_note: formData.get("initial_balance_note") || null,
    });

    if (!parsed.success) {
      return {
        success: false,
        error:
          parsed.error.issues[0]?.message ||
          "Data pengaturan kas tidak valid.",
      };
    }

    await updateKasSettingsRepo({
      weekly_amount: parsed.data.weekly_amount,
      start_date: parsed.data.start_date,
      class_name: parsed.data.class_name,
      initial_balance: parsed.data.initial_balance,
      initial_balance_note: parsed.data.initial_balance_note,
    });

    revalidatePath("/admin/settings", "page");
    revalidatePath("/admin/dashboard", "page");
    revalidatePath("/admin/arrears", "page");
    revalidatePath("/admin/payments", "page");
    revalidatePath("/admin", "layout");
    revalidatePath("/", "layout");
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Gagal menyimpan pengaturan kas.",
    };
  }
}

