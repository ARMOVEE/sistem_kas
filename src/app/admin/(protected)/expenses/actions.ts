"use server";

import { revalidatePath } from "next/cache";
import { Expense } from "@/types";
import { assertAdminAndCsrf } from "@/lib/supabase/auth";
import {
  createExpenseRepo,
  deleteExpenseRepo,
  updateExpenseRepo,
} from "@/lib/supabase/repository";
import { expenseSchema } from "@/lib/validators";

export async function createExpenseAction(
  formData: FormData
): Promise<{ success: boolean; error?: string; expense?: Expense }> {
  try {
    const session = await assertAdminAndCsrf(formData);

    const parsed = expenseSchema.safeParse({
      amount: formData.get("amount"),
      spent_at: formData.get("spent_at"),
      category: formData.get("category"),
      description: formData.get("description"),
    });

    if (!parsed.success) {
      return {
        success: false,
        error:
          parsed.error.issues[0]?.message ||
          "Data pengeluaran tidak valid.",
      };
    }

    const newExpense = await createExpenseRepo({
      amount: parsed.data.amount,
      spent_at: parsed.data.spent_at,
      category: parsed.data.category,
      description: parsed.data.description,
      created_by: session.mode === "supabase" ? session.id : "admin-local",
    });

    revalidatePath("/admin/expenses", "page");
    revalidatePath("/admin/dashboard", "page");
    revalidatePath("/admin", "layout");
    revalidatePath("/", "layout");
    return { success: true, expense: newExpense };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Gagal mencatat pengeluaran kas.",
    };
  }
}

export async function updateExpenseAction(
  formData: FormData
): Promise<{ success: boolean; error?: string; expense?: Expense }> {
  try {
    await assertAdminAndCsrf(formData);

    const id = String(formData.get("id") ?? "").trim();
    if (!id) {
      return { success: false, error: "ID pengeluaran tidak ditemukan." };
    }

    const parsed = expenseSchema.safeParse({
      amount: formData.get("amount"),
      spent_at: formData.get("spent_at"),
      category: formData.get("category"),
      description: formData.get("description"),
    });

    if (!parsed.success) {
      return {
        success: false,
        error:
          parsed.error.issues[0]?.message ||
          "Data koreksi pengeluaran tidak valid.",
      };
    }

    const updatedExpense = await updateExpenseRepo({
      id,
      amount: parsed.data.amount,
      spent_at: parsed.data.spent_at,
      category: parsed.data.category,
      description: parsed.data.description,
    });

    revalidatePath("/admin/expenses", "page");
    revalidatePath("/admin/dashboard", "page");
    revalidatePath("/admin", "layout");
    revalidatePath("/", "layout");
    return { success: true, expense: updatedExpense };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Gagal memperbarui data pengeluaran.",
    };
  }
}

export async function deleteExpenseAction(
  formData: FormData
): Promise<{ success: boolean; error?: string; id?: string }> {
  try {
    await assertAdminAndCsrf(formData);

    const id = String(formData.get("id") ?? "").trim();
    if (!id) {
      return { success: false, error: "ID pengeluaran tidak ditemukan." };
    }

    await deleteExpenseRepo(id);

    revalidatePath("/admin/expenses", "page");
    revalidatePath("/admin/dashboard", "page");
    revalidatePath("/admin", "layout");
    revalidatePath("/", "layout");
    return { success: true, id };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Gagal menghapus data pengeluaran.",
    };
  }
}

