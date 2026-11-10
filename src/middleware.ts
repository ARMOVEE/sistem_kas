import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { isSupabaseConfigured } from "@/lib/supabase/client";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!pathname.startsWith("/admin")) {
    return NextResponse.next();
  }

  // Izinkan halaman login diakses publik
  if (pathname === "/admin/login") {
    return NextResponse.next();
  }

  // Jika menggunakan Supabase Cloud
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (isSupabaseConfigured() && supabaseUrl && supabaseAnonKey) {
    let response = NextResponse.next({
      request: {
        headers: request.headers,
      },
    });

    try {
      const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(
            cookiesToSet: Array<{
              name: string;
              value: string;
              options?: Record<string, unknown>;
            }>
          ) {
            cookiesToSet.forEach(({ name, value }) =>
              request.cookies.set(name, value)
            );
            response = NextResponse.next({
              request,
            });
            cookiesToSet.forEach(({ name, value, options }) =>
              response.cookies.set(name, value, {
                ...options,
                httpOnly: true,
                sameSite: "lax",
                secure: process.env.NODE_ENV === "production",
              })
            );
          },
        },
      });

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        // Cek juga fallback sesi lokal jika user login melalui akun lokal/tamu
        const cookieName =
          process.env.NODE_ENV === "production"
            ? "__Host-kas_admin_session"
            : "kas_admin_session";
        const token = request.cookies.get(cookieName)?.value;
        if (!token) {
          const loginUrl = new URL("/admin/login", request.url);
          return NextResponse.redirect(loginUrl);
        }
      }

      return response;
    } catch {
      const cookieName =
        process.env.NODE_ENV === "production"
          ? "__Host-kas_admin_session"
          : "kas_admin_session";
      const token = request.cookies.get(cookieName)?.value;
      if (!token) {
        const loginUrl = new URL("/admin/login", request.url);
        return NextResponse.redirect(loginUrl);
      }
      return response;
    }
  }

  // Mode Simulasi Lokal: periksa keberadaan cookie sesi admin
  const cookieName =
    process.env.NODE_ENV === "production"
      ? "__Host-kas_admin_session"
      : "kas_admin_session";
  const token = request.cookies.get(cookieName)?.value;

  if (!token) {
    const loginUrl = new URL("/admin/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
