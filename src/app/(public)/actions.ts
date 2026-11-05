"use server";

import { headers } from "next/headers";
import { checkStatusSchema } from "@/lib/validators";
import { checkRateLimit } from "@/lib/utils/rate-limit";
import { normalizeStudentName } from "@/lib/utils/format";
import {
  getKasSettings,
  getPaymentsByStudentId,
  getStudentByNim,
} from "@/lib/supabase/repository";
import { calculateStatus } from "@/lib/kas/calculateStatus";
import { CheckStatusActionResponse } from "@/components/public/StatusForm";

const GENERIC_NOT_FOUND_MESSAGE =
  "Data tidak ditemukan, periksa kembali nama dan NIM.";

export async function checkStatus(
  formData: FormData
): Promise<CheckStatusActionResponse> {
  try {
    const reqHeaders = await headers();
    const forwardedFor = reqHeaders.get("x-forwarded-for");
    const clientIp =
      forwardedFor?.split(",")[0]?.trim() ||
      reqHeaders.get("x-real-ip") ||
      "127.0.0.1";

    const rate = checkRateLimit(`public-check:${clientIp}`, 10, 60_000);
    if (!rate.allowed) {
      return {
        success: false,
        error: `Terlalu banyak percobaan. Silakan tunggu ${rate.retryAfterSeconds} detik sebelum mencoba kembali.`,
      };
    }

    const rawFullName = String(formData.get("fullName") ?? "");
    const rawNim = String(formData.get("nim") ?? "");

    const parsed = checkStatusSchema.safeParse({
      fullName: rawFullName,
      nim: rawNim,
    });

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message;
      return {
        success: false,
        error: firstIssue || GENERIC_NOT_FOUND_MESSAGE,
      };
    }

    const student = await getStudentByNim(parsed.data.nim);
    if (!student) {
      return {
        success: false,
        error: GENERIC_NOT_FOUND_MESSAGE,
      };
    }

    const inputNormalized = normalizeStudentName(parsed.data.fullName);
    const dbNormalized = normalizeStudentName(student.full_name);

    if (inputNormalized !== dbNormalized) {
      return {
        success: false,
        error: GENERIC_NOT_FOUND_MESSAGE,
      };
    }

    const [settings, payments] = await Promise.all([
      getKasSettings(),
      getPaymentsByStudentId(student.id),
    ]);

    const statusResult = calculateStatus({
      student,
      payments,
      settings,
    });

    return {
      success: true,
      data: statusResult,
    };
  } catch {
    return {
      success: false,
      error: "Terjadi kesalahan pada server. Silakan coba lagi nanti.",
    };
  }
}

