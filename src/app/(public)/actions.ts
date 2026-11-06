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
import { COPY } from "@/lib/copy";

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
        errorCode: "RATE_LIMIT",
        error: COPY.public.errorRateLimit,
      };
    }

    const rawFullName = String(formData.get("fullName") ?? "");
    const rawNim = String(formData.get("nim") ?? "");

    const parsed = checkStatusSchema.safeParse({
      fullName: rawFullName,
      nim: rawNim,
    });

    if (!parsed.success) {
      return {
        success: false,
        errorCode: "NOT_FOUND",
        error: COPY.public.errorNotFound,
      };
    }

    const student = await getStudentByNim(parsed.data.nim);
    if (!student) {
      return {
        success: false,
        errorCode: "NOT_FOUND",
        error: COPY.public.errorNotFound,
      };
    }

    const inputNormalized = normalizeStudentName(parsed.data.fullName);
    const dbNormalized = normalizeStudentName(student.full_name);

    if (inputNormalized !== dbNormalized) {
      return {
        success: false,
        errorCode: "NOT_FOUND",
        error: COPY.public.errorNotFound,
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
      errorCode: "SERVER",
      error: COPY.public.errorGeneral,
    };
  }
}
