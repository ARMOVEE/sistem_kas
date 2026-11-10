import { NextResponse } from "next/server";
import { logoutAdminServer } from "@/lib/supabase/auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  await logoutAdminServer();
  const url = new URL("/", request.url);
  const response = NextResponse.redirect(url, { status: 303 });

  // Hapus cookie sesi dan CSRF secara eksplisit di level HTTP header response
  const cookieNames = [
    "__Host-kas_admin_session",
    "kas_admin_session",
    "__Host-kas_csrf_token",
    "kas_csrf_token",
  ];

  for (const name of cookieNames) {
    response.cookies.set(name, "", {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 0,
      expires: new Date(0),
    });
    response.cookies.set(name, "", {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      path: "/",
      maxAge: 0,
      expires: new Date(0),
    });
  }

  return response;
}
