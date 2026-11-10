"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { adminLoginSchema } from "@/lib/validators";
import { checkRateLimit } from "@/lib/utils/rate-limit";
import {
  loginAdminServer,
  logoutAdminServer,
} from "@/lib/supabase/auth";
import { COPY } from "@/lib/copy";

export async function loginAdminAction(
  formData: FormData
): Promise<{ success: boolean; error?: string }> {
  try {
    const reqHeaders = await headers();
    const forwardedFor = reqHeaders.get("x-forwarded-for");
    const clientIp =
      forwardedFor?.split(",")[0]?.trim() ||
      reqHeaders.get("x-real-ip") ||
      "127.0.0.1";

    const rate = checkRateLimit(`admin-login:${clientIp}`, 8, 60_000);
    if (!rate.allowed) {
      return {
        success: false,
        error: COPY.public.errorRateLimit,
      };
    }

    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");

    const parsed = adminLoginSchema.safeParse({ email, password });
    if (!parsed.success) {
      return {
        success: false,
        error: COPY.admin.loginFailed,
      };
    }

    const res = await loginAdminServer(parsed.data.email, parsed.data.password);
    if (!res.success) {
      return {
        success: false,
        error: res.error || COPY.admin.loginFailed,
      };
    }

    revalidatePath("/", "layout");
    revalidatePath("/admin", "layout");
    return res;
  } catch {
    return {
      success: false,
      error: COPY.public.errorGeneral,
    };
  }
}

export async function logoutAdminAction(): Promise<{ success: boolean }> {
  await logoutAdminServer();
  revalidatePath("/", "layout");
  revalidatePath("/admin", "layout");
  return { success: true };
}
