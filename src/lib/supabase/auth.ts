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

const DEFAULT_SESSION_SECRET =
  "kas_kelas_c325_super_secure_session_secret_key_2026_digitech_university";

function getSessionSecret(): string {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 32) {
    return process.env.SESSION_SECRET;
  }
  return DEFAULT_SESSION_SECRET;
}

export type UserRole = "admin" | "tamu";

export interface SessionTokenPayload {
  email: string;
  role: UserRole;
  exp: number;
  sid: string;
}

export interface AdminUserSession {
  id: string;
  email: string;
  role: UserRole;
  mode: "supabase" | "local";
}

const DEFAULT_ADMIN_EMAIL = "bendahara.c325@gmail.com";
const DEFAULT_ADMIN_PASSWORD = "Digitech_bendaharaAdmin";
const DEFAULT_TAMU_EMAIL = "tamu.c325@gmail.com";
const DEFAULT_TAMU_PASSWORD = "Digitech_TamuC325";

function getExpectedCredentials(): {
  adminEmails: string[];
  adminPass: string;
  tamuEmails: string[];
  tamuPass: string;
} {
  const adminEmail = (process.env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL).trim().toLowerCase();
  const legacyEmail = (process.env.LOCAL_ADMIN_EMAIL || "").trim().toLowerCase();
  const adminEmails = [adminEmail];
  if (legacyEmail && legacyEmail !== adminEmail) {
    adminEmails.push(legacyEmail);
  }
  // Juga dukung bendahara@c325.ac.id jika sebelumnya dipakai
  if (!adminEmails.includes("bendahara@c325.ac.id")) {
    adminEmails.push("bendahara@c325.ac.id");
  }

  const adminPass =
    process.env.ADMIN_PASSWORD ||
    process.env.LOCAL_ADMIN_PASSWORD ||
    DEFAULT_ADMIN_PASSWORD;

  const tamuEmail = (process.env.TAMU_EMAIL || DEFAULT_TAMU_EMAIL).trim().toLowerCase();
  const tamuEmails = [tamuEmail];
  const tamuPass = process.env.TAMU_PASSWORD || DEFAULT_TAMU_PASSWORD;

  return { adminEmails, adminPass, tamuEmails, tamuPass };
}

function verifyPassword(inputPass: string, expectedPass: string, salt: Buffer): boolean {
  const inputHash = crypto.scryptSync(inputPass, salt, 64);
  const expectedHash = crypto.scryptSync(expectedPass, salt, 64);
  return crypto.timingSafeEqual(inputHash, expectedHash);
}

function signToken(payload: SessionTokenPayload): string {
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const hmac = crypto
    .createHmac("sha256", getSessionSecret())
    .update(data)
    .digest("base64url");
  return `${data}.${hmac}`;
}

function verifyToken(
  token: string
): SessionTokenPayload | null {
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
    ) as SessionTokenPayload;
    if (!parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    // Backward compatibility: default to admin jika role belum ada
    if (!parsed.role) {
      parsed.role = "admin";
    }
    return parsed;
  } catch {
    return null;
  }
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

      if (!error && user) {
        // Cek apakah user terdaftar di tabel admins
        const adminClient = process.env.SUPABASE_SERVICE_ROLE_KEY
          ? createAdminSupabaseClient()
          : supabase;

        const { data: adminRow, error: adminErr } = await adminClient
          .from("admins")
          .select("user_id")
          .eq("user_id", user.id)
          .maybeSingle();

        if (!adminErr && adminRow) {
          return {
            id: user.id,
            email: user.email || "admin",
            role: "admin",
            mode: "supabase",
          };
        }
      }
    } catch {
      // Abaikan jika Supabase auth tidak tersedia atau sesi lokal digunakan
    }
  }

  // Periksa cookie sesi terenkripsi (mendukung Admin Bendahara dan Tamu)
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  const verified = verifyToken(rawToken);
  if (!verified) return null;

  return {
    id: verified.role === "admin" ? "admin-local" : "tamu-local",
    email: verified.email,
    role: verified.role,
    mode: "local",
  };
}

export async function loginAdminServer(
  email: string,
  password: string
): Promise<{ success: boolean; error?: string }> {
  // 1. Coba verifikasi via Supabase Auth jika terkonfigurasi
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createServerSupabaseClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (!error && data.user) {
        const adminClient = process.env.SUPABASE_SERVICE_ROLE_KEY
          ? createAdminSupabaseClient()
          : supabase;

        const { data: adminRow } = await adminClient
          .from("admins")
          .select("user_id")
          .eq("user_id", data.user.id)
          .maybeSingle();

        if (adminRow) {
          await ensureCsrfCookie();
          return { success: true };
        }
      }
    } catch {
      // Lanjutkan ke verifikasi kredensial terkonfigurasi jika akun belum ada di Supabase Auth
    }
  }

  // 2. Verifikasi kredensial akun terkonfigurasi (Admin Bendahara & Tamu)
  const normalizedEmail = email.trim().toLowerCase();
  const creds = getExpectedCredentials();
  const salt = crypto.createHash("sha256").update(getSessionSecret()).digest();

  let resolvedRole: UserRole | null = null;
  let resolvedEmail = "";

  if (creds.adminEmails.includes(normalizedEmail)) {
    if (verifyPassword(password, creds.adminPass, salt)) {
      resolvedRole = "admin";
      resolvedEmail = creds.adminEmails[0]; // canonical admin email
    }
  } else if (creds.tamuEmails.includes(normalizedEmail)) {
    if (verifyPassword(password, creds.tamuPass, salt)) {
      resolvedRole = "tamu";
      resolvedEmail = creds.tamuEmails[0]; // canonical tamu email
    }
  }

  if (!resolvedRole) {
    return {
      success: false,
      error: "Email atau kata sandi salah.",
    };
  }

  const exp = Date.now() + SESSION_TTL_SECONDS * 1000;
  const token = signToken({
    email: resolvedEmail,
    role: resolvedRole,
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

  const targetCookieNames = [
    SESSION_COOKIE_NAME,
    CSRF_COOKIE_NAME,
    "__Host-kas_admin_session",
    "kas_admin_session",
    "__Host-kas_csrf_token",
    "kas_csrf_token",
  ];

  try {
    const currentCookies = cookieStore.getAll();
    for (const c of currentCookies) {
      if (
        c.name.includes("kas_admin_session") ||
        c.name.includes("kas_csrf_token") ||
        c.name.startsWith("sb-")
      ) {
        if (!targetCookieNames.includes(c.name)) {
          targetCookieNames.push(c.name);
        }
      }
    }
  } catch {
    // Abaikan jika store tidak mendukung getAll
  }

  for (const name of targetCookieNames) {
    // 1. Wajib secure: true untuk cookie berawalan __Host- di HTTPS produksi Vercel
    cookieStore.set(name, "", {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 0,
      expires: new Date(0),
    });

    // 2. Clear juga dengan secure: false untuk lingkungan HTTP localhost
    cookieStore.set(name, "", {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      path: "/",
      maxAge: 0,
      expires: new Date(0),
    });

    try {
      cookieStore.delete(name);
    } catch {
      // Abaikan
    }
  }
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
    throw new Error("Sesi berakhir atau tidak memiliki akses.");
  }

  if (session.role !== "admin") {
    throw new Error(
      "Akses ditolak: Akun Tamu hanya memiliki hak lihat (view-only). Hanya Admin Bendahara yang dapat mengubah atau menambah data kas."
    );
  }

  return session;
}

