import { NextRequest, NextResponse } from "next/server";
import { getVerifiedAdminSession } from "@/lib/supabase/auth";
import { checkRateLimit } from "@/lib/utils/rate-limit";
import { getJakartaTodayISO } from "@/lib/utils/format";
import { getReportPayload } from "@/lib/export/report-data";
import { generateExcelReport } from "@/lib/export/excel";
import { generateWordReport } from "@/lib/export/word";
import { generatePdfReport } from "@/lib/export/pdf";
import { PeriodType } from "@/types";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    // 1. Cek autentikasi & otorisasi Admin Bendahara
    const session = await getVerifiedAdminSession();
    if (!session) {
      return NextResponse.json(
        { error: "Akses ditolak. Silakan login sebagai Admin Bendahara." },
        { status: 401 }
      );
    }

    // 2. Rate limit API ekspor laporan
    const rate = checkRateLimit(`admin-export:${session.id}`, 30, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Terlalu banyak permintaan unduh laporan. Coba lagi sebentar." },
        { status: 429 }
      );
    }

    // 3. Validasi parameter query terhadap allow-list ketat
    const { searchParams } = new URL(request.url);
    const rawFormat = searchParams.get("format") || "xlsx";
    const rawPeriod = searchParams.get("period") || "month";
    const rawDate = searchParams.get("date") || getJakartaTodayISO();

    if (rawFormat !== "xlsx" && rawFormat !== "docx" && rawFormat !== "pdf") {
      return NextResponse.json(
        { error: "Format laporan tidak didukung. Pilih xlsx, docx, atau pdf." },
        { status: 400 }
      );
    }

    const period: PeriodType =
      rawPeriod === "week" || rawPeriod === "month" || rawPeriod === "year"
        ? rawPeriod
        : "month";

    const refDate = /^\d{4}-\d{2}-\d{2}$/.test(rawDate)
      ? rawDate
      : getJakartaTodayISO();

    const payload = await getReportPayload(period, refDate);
    const safeFileName = `${payload.fileSlug}.${rawFormat}`.replace(
      /[^a-zA-Z0-9._-]/g,
      "_"
    );

    let buffer: Buffer;
    let contentType: string;

    if (rawFormat === "xlsx") {
      buffer = await generateExcelReport(payload);
      contentType =
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
    } else if (rawFormat === "docx") {
      buffer = await generateWordReport(payload);
      contentType =
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    } else {
      buffer = await generatePdfReport(payload);
      contentType = "application/pdf";
    }

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="${safeFileName}"`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch (err) {
    console.error("[Export API Error]:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Gagal membuat file laporan.",
      },
      { status: 500 }
    );
  }
}

