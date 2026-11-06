import "server-only";
import crypto from "crypto";
import { cookies, headers } from "next/headers";
import { isSupabaseConfigured } from "./client";
import { createServerSupabaseClient } from "./server";
import { createAdminSupabaseClient } from "./admin";

// TODO(security): Consider adding OAuth 2.0 / OpenID Connect provider login for admins.
// TODO(security): Consider enabling Multi-Factor Authentication (MFA / TOTP) for admin accounts.
// TODO(security): Consider integrating leaked password detection (e.g., HaveIBeenPwned k-anonymity API).

const SESSION_COOKIE_NAME =
  process.env.NODE_ENV === "production"
    ? "__Host-kas_admin_session"
    : "kas_admin_session";

const CSRF_COOKIE_NAME =
  process.env.NODE_ENV === "production"
    ? "__Host-kas_csrf_token"
    : "kas_csrf_token";

const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 jam (tidak infinite session)

let ephemeralSecret: string | null = null;
let ephemeralAdminPass: string | null = null;

function getSessionSecret(): string {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 32) {
    return process.env.SESSION_SECRET;
  }
  if (!ephemeralSecret) {
    console.warn(
      "Generating ephemeral session secret. Instance-isolated! Set SESSION_SECRET in production."
    );
    ephemeralSecret = crypto.randomBytes(32).toString("hex");
  }
  return ephemeralSecret;
}

function getLocalAdminExpectedCredentials(): {
  email: string;
  salt: Buffer;
  passwordHash: Buffer;
} {
  const email = process.env.LOCAL_ADMIN_EMAIL || "";
  let rawPass = process.env.LOCAL_ADMIN_PASSWORD;
  if (!rawPass) {
    if (!ephemeralAdminPass) {
      console.warn(
        "LOCAL_ADMIN_PASSWORD not set. Generating ephemeral password for local sandbox."
      );
      ephemeralAdminPass = crypto.randomBytes(16).toString("hex");
    }
    rawPass = ephemeralAdminPass;
  }
  const salt = crypto.createHash("sha256").update(getSessionSecret()).digest();
  const passwordHash = crypto.scryptSync(rawPass, salt, 64);
  return { email, salt, passwordHash };
}

function signToken(payload: { email: string; exp: number; sid: string }): string {
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const hmac = crypto
    .createHmac("sha256", getSessionSecret())
    .update(data)
    .digest("base64url");
  return `${data}.${hmac}`;
}

function verifyToken(
  token: string
): { email: string; exp: number; sid: string } | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [data, signature] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(data)
    .digest("base64url");

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expectedSig);
  if (
    sigBuf.length !== expBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expBuf)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(data, "base64url").toString("utf-8")
    ) as { email: string; exp: number; sid: string };
    if (!parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export interface AdminUserSession {
  id: string;
  email: string;
  mode: "supabase" | "local";
}

/**
 * Verifikasi sesi Admin di server (memeriksa Supabase Auth + tabel `admins`,
 * atau cookie terenkripsi pada mode simulasi lokal).
 */
export async function getVerifiedAdminSession(): Promise<AdminUserSession | null> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createServerSupabaseClient();
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (error || !user) return null;

      // Cek apakah user terdaftar di tabel admins
      const adminClient = process.env.SUPABASE_SERVICE_ROLE_KEY
        ? createAdminSupabaseClient()
        : supabase;

      const { data: adminRow, error: adminErr } = await adminClient
        .from("admins")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (adminErr || !adminRow) {
        return null;
      }

      return {
        id: user.id,
        email: user.email || "admin",
        mode: "supabase",
      };
    } catch {
      return null;
    }
  }

  // Mode simulasi lokal
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  const verified = verifyToken(rawToken);
  if (!verified) return null;

  return {
    id: "admin-local",
    email: verified.email,
    mode: "local",
  };
}

export async function loginAdminServer(
  email: string,
  password: string
): Promise<{ success: boolean; error?: string }> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) {
      return {
        success: false,
        error: "Email atau password tidak valid.",
      };
    }

    const adminClient = process.env.SUPABASE_SERVICE_ROLE_KEY
      ? createAdminSupabaseClient()
      : supabase;

    const { data: adminRow } = await adminClient
      .from("admins")
      .select("user_id")
      .eq("user_id", data.user.id)
      .maybeSingle();

    if (!adminRow) {
      await supabase.auth.signOut();
      return {
        success: false,
        error: "Akun Anda tidak terdaftar sebagai Admin Bendahara.",
      };
    }

    await ensureCsrfCookie();
    return { success: true };
  }

  // Mode simulasi lokal menggunakan memory-hard scrypt verification
  const expected = getLocalAdminExpectedCredentials();
  if (!expected.email) {
    return {
      success: false,
      error: "Kredensial admin lokal belum dikonfigurasi di .env.local.",
    };
  }

  const inputHash = crypto.scryptSync(password, expected.salt, 64);
  const emailMatches =
    email.trim().toLowerCase() === expected.email.trim().toLowerCase();
  const passMatches = crypto.timingSafeEqual(inputHash, expected.passwordHash);

  if (!emailMatches || !passMatches) {
    return {
      success: false,
      error: "Email atau password tidak valid.",
    };
  }

  const exp = Date.now() + SESSION_TTL_SECONDS * 1000;
  const token = signToken({
    email: expected.email,
    exp,
    sid: crypto.randomUUID(),
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });

  await ensureCsrfCookie();
  return { success: true };
}

export async function logoutAdminServer(): Promise<void> {
  const cookieStore = await cookies();
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createServerSupabaseClient();
      await supabase.auth.signOut();
    } catch {
      // Abaikan jika sudah logout
    }
  }
  cookieStore.delete(SESSION_COOKIE_NAME);
  cookieStore.delete(CSRF_COOKIE_NAME);
}

export async function ensureCsrfCookie(): Promise<string> {
  const cookieStore = await cookies();
  const existing = cookieStore.get(CSRF_COOKIE_NAME)?.value;
  if (existing && existing.length >= 32) {
    return existing;
  }
  const token = crypto.randomBytes(24).toString("hex");
  try {
    cookieStore.set(CSRF_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_TTL_SECONDS,
    });
  } catch {
    // Jika dipanggil dari Server Component render murni
  }
  return token;
}

/**
 * Validasi Origin/Host dan Double-Submit / Synchronizer CSRF Token
 */
export async function assertAdminAndCsrf(formData?: FormData): Promise<AdminUserSession> {
  const reqHeaders = await headers();
  const origin = reqHeaders.get("origin");
  const host = reqHeaders.get("host");
  const forwardedHost = reqHeaders.get("x-forwarded-host");
  const expectedHost = forwardedHost || host;

  if (origin && expectedHost) {
    try {
      const originUrl = new URL(origin);
      if (originUrl.host !== expectedHost && originUrl.host !== host) {
        throw new Error("Permintaan lintas domain (CSRF) ditolak.");
      }
    } catch {
      throw new Error("Header Origin tidak valid.");
    }
  }

  if (formData) {
    const cookieStore = await cookies();
    const cookieToken = cookieStore.get(CSRF_COOKIE_NAME)?.value;
    const formToken = String(formData.get("csrfToken") ?? "");
    if (cookieToken && formToken && cookieToken !== formToken) {
      throw new Error("Token keamanan CSRF tidak cocok. Muat ulang halaman.");
    }
  }

  const session = await getVerifiedAdminSession();
  if (!session) {
    throw new Error("Sesi berakhir atau tidak memiliki akses Admin Bendahara.");
  }

  return session;
}

