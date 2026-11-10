"use server";

import { revalidatePath } from "next/cache";
import { Payment } from "@/types";
import { assertAdminAndCsrf } from "@/lib/supabase/auth";
import {
  createPaymentRepo,
  deletePaymentRepo,
  updatePaymentRepo,
} from "@/lib/supabase/repository";
import { paymentSchema } from "@/lib/validators";

export async function createPaymentAction(
  formData: FormData
): Promise<{ success: boolean; error?: string; payment?: Payment }> {
  try {
    const session = await assertAdminAndCsrf(formData);

    const parsed = paymentSchema.safeParse({
      student_id: formData.get("student_id"),
      amount: formData.get("amount"),
      paid_at: formData.get("paid_at"),
      note: formData.get("note") || null,
    });

    if (!parsed.success) {
      return {
        success: false,
        error:
          parsed.error.issues[0]?.message ||
          "Data pembayaran tidak valid.",
      };
    }

    const newPayment = await createPaymentRepo({
      student_id: parsed.data.student_id,
      amount: parsed.data.amount,
      paid_at: parsed.data.paid_at,
      note: parsed.data.note ?? null,
      created_by: session.mode === "supabase" ? session.id : "admin-local",
    });

    revalidatePath("/admin/payments", "page");
    revalidatePath("/admin/dashboard", "page");
    revalidatePath("/admin/arrears", "page");
    revalidatePath("/admin", "layout");
    revalidatePath("/", "layout");
    return { success: true, payment: newPayment };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Gagal mencatat pembayaran.",
    };
  }
}

export async function updatePaymentAction(
  formData: FormData
): Promise<{ success: boolean; error?: string; payment?: Payment }> {
  try {
    await assertAdminAndCsrf(formData);

    const id = String(formData.get("id") ?? "").trim();
    if (!id) {
      return { success: false, error: "ID transaksi tidak ditemukan." };
    }

    const parsed = paymentSchema.safeParse({
      student_id: formData.get("student_id"),
      amount: formData.get("amount"),
      paid_at: formData.get("paid_at"),
      note: formData.get("note") || null,
    });

    if (!parsed.success) {
      return {
        success: false,
        error:
          parsed.error.issues[0]?.message ||
          "Data koreksi pembayaran tidak valid.",
      };
    }

    const updatedPayment = await updatePaymentRepo({
      id,
      student_id: parsed.data.student_id,
      amount: parsed.data.amount,
      paid_at: parsed.data.paid_at,
      note: parsed.data.note ?? null,
    });

    revalidatePath("/admin/payments", "page");
    revalidatePath("/admin/dashboard", "page");
    revalidatePath("/admin/arrears", "page");
    revalidatePath("/admin", "layout");
    revalidatePath("/", "layout");
    return { success: true, payment: updatedPayment };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Gagal memperbarui pembayaran.",
    };
  }
}

export async function deletePaymentAction(
  formData: FormData
): Promise<{ success: boolean; error?: string; id?: string }> {
  try {
    await assertAdminAndCsrf(formData);

    const id = String(formData.get("id") ?? "").trim();
    if (!id) {
      return { success: false, error: "ID transaksi tidak ditemukan." };
    }

    await deletePaymentRepo(id);

    revalidatePath("/admin/payments", "page");
    revalidatePath("/admin/dashboard", "page");
    revalidatePath("/admin/arrears", "page");
    revalidatePath("/admin", "layout");
    revalidatePath("/", "layout");
    return { success: true, id };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Gagal menghapus transaksi pembayaran.",
    };
  }
}

