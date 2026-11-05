import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Admin client khusus server memakai SUPABASE_SERVICE_ROLE_KEY.
 * Tidak boleh pernah diimpor di komponen client!
 */
export function createAdminSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error(
      "Konfigurasi SUPABASE_SERVICE_ROLE_KEY belum diatur di server."
    );
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

