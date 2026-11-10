"use server";

import { revalidatePath } from "next/cache";
import { Student } from "@/types";
import { assertAdminAndCsrf } from "@/lib/supabase/auth";
import {
  createStudentRepo,
  updateStudentRepo,
} from "@/lib/supabase/repository";
import { studentSchema } from "@/lib/validators";

// TODO(security): Integrate antivirus scanning API and CDR sanitization if complex binary file uploads are enabled in the future.

export async function createStudentAction(
  formData: FormData
): Promise<{ success: boolean; error?: string; student?: Student }> {
  try {
    await assertAdminAndCsrf(formData);

    const nim = String(formData.get("nim") ?? "");
    const fullName = String(formData.get("full_name") ?? "");

    const parsed = studentSchema.safeParse({
      nim,
      full_name: fullName,
      is_active: true,
    });

    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || "Data mahasiswa tidak valid.",
      };
    }

    const newStudent = await createStudentRepo({
      nim: parsed.data.nim,
      full_name: parsed.data.full_name,
    });

    revalidatePath("/admin/students");
    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/arrears");
    return { success: true, student: newStudent };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error ? err.message : "Gagal menambahkan mahasiswa.",
    };
  }
}

export async function updateStudentAction(
  formData: FormData
): Promise<{ success: boolean; error?: string; student?: Student }> {
  try {
    await assertAdminAndCsrf(formData);

    const id = String(formData.get("id") ?? "").trim();
    const nim = String(formData.get("nim") ?? "");
    const fullName = String(formData.get("full_name") ?? "");
    const isActive = formData.get("is_active") === "true";

    if (!id) {
      return { success: false, error: "ID mahasiswa tidak ditemukan." };
    }

    const parsed = studentSchema.safeParse({
      nim,
      full_name: fullName,
      is_active: isActive,
    });

    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || "Data mahasiswa tidak valid.",
      };
    }

    const updated = await updateStudentRepo({
      id,
      nim: parsed.data.nim,
      full_name: parsed.data.full_name,
      is_active: parsed.data.is_active,
    });

    revalidatePath("/admin/students");
    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/arrears");
    revalidatePath("/");
    return { success: true, student: updated };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error ? err.message : "Gagal memperbarui mahasiswa.",
    };
  }
}

export async function importStudentsCsvAction(
  formData: FormData
): Promise<{
  success: boolean;
  addedCount?: number;
  skippedCount?: number;
  error?: string;
}> {
  try {
    await assertAdminAndCsrf(formData);

    const file = formData.get("csvFile");
    if (!(file instanceof File)) {
      return { success: false, error: "File CSV wajib dipilih." };
    }

    // Allow-list ekstensi & tipe konten CSV serta batas ukuran 1 MB
    const fileName = file.name.toLowerCase();
    if (!fileName.endsWith(".csv")) {
      return {
        success: false,
        error: "Hanya file dengan ekstensi .csv yang diizinkan.",
      };
    }

    const MAX_FILE_SIZE = 1024 * 1024; // 1 MB
    if (file.size <= 0 || file.size > MAX_FILE_SIZE) {
      return {
        success: false,
        error: "Ukuran file CSV maksimal 1 MB dan tidak boleh kosong.",
      };
    }

    // Validasi isi byte agar tidak mengandung binary / null bytes
    const buffer = Buffer.from(await file.arrayBuffer());
    if (buffer.includes(0)) {
      return {
        success: false,
        error: "Konten file tidak valid (bukan teks CSV murni).",
      };
    }

    const text = buffer.toString("utf-8");
    const lines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length === 0 || lines.length > 500) {
      return {
        success: false,
        error: "Jumlah baris CSV harus antara 1 sampai 500 baris.",
      };
    }

    let addedCount = 0;
    let skippedCount = 0;

    for (let i = 0; i < lines.length; i++) {
      const cols = lines[i].split(/[;,]/).map((c) => c.trim().replace(/^"|"$/g, ""));
      if (cols.length < 2) {
        skippedCount++;
        continue;
      }

      const [col1, col2] = cols;
      // Lewati baris header jika berisi kata "nim" atau "npm"
      if (
        i === 0 &&
        (col1.toLowerCase().includes("nim") ||
          col1.toLowerCase().includes("npm") ||
          col2.toLowerCase().includes("nama"))
      ) {
        continue;
      }

      // Deteksi kolom mana yang NIM (angka) dan mana yang Nama
      const isCol1Nim = /^[0-9]{5,15}$/.test(col1);
      const nimCandidate = isCol1Nim ? col1 : col2;
      const nameCandidate = isCol1Nim ? col2 : col1;

      const parsed = studentSchema.safeParse({
        nim: nimCandidate,
        full_name: nameCandidate,
        is_active: true,
      });

      if (!parsed.success) {
        skippedCount++;
        continue;
      }

      try {
        await createStudentRepo({
          nim: parsed.data.nim,
          full_name: parsed.data.full_name,
        });
        addedCount++;
      } catch {
        skippedCount++;
      }
    }

    revalidatePath("/admin/students");
    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/arrears");

    return {
      success: true,
      addedCount,
      skippedCount,
    };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal mengimpor file CSV.",
    };
  }
}

