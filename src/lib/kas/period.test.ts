import { describe, expect, it } from "vitest";
import {
  buildChartBuckets,
  buildDashboardSummary,
  computeArrearsList,
  getPeriodBounds,
} from "./period";
import {
  INITIAL_KAS_SETTINGS,
  INITIAL_PAYMENTS_C325,
  INITIAL_STUDENTS_C325,
} from "@/lib/supabase/seed-data";

describe("getPeriodBounds", () => {
  it("menghitung awal minggu pada hari Senin dan akhir minggu pada hari Minggu dengan kata penghubung sampai", () => {
    // Kamis, 5 November 2026 -> Senin 2 Nov 2026 sampai Minggu 8 Nov 2026
    const bounds = getPeriodBounds("week", "2026-11-05");
    expect(bounds.startDate).toBe("2026-11-02");
    expect(bounds.endDate).toBe("2026-11-08");
    expect(bounds.prevDate).toBe("2026-10-26");
    expect(bounds.nextDate).toBe("2026-11-09");
    expect(bounds.label).toBe("2 November 2026 sampai 8 November 2026");
  });

  it("menghitung rentang satu bulan penuh dengan benar", () => {
    const bounds = getPeriodBounds("month", "2026-11-05");
    expect(bounds.startDate).toBe("2026-11-01");
    expect(bounds.endDate).toBe("2026-11-30");
    expect(bounds.fileSlug).toBe("bulan-2026-11");
    expect(bounds.label).toBe("November 2026");
  });

  it("menghitung rentang satu tahun penuh dengan benar", () => {
    const bounds = getPeriodBounds("year", "2026-11-05");
    expect(bounds.startDate).toBe("2026-01-01");
    expect(bounds.endDate).toBe("2026-12-31");
    expect(bounds.fileSlug).toBe("tahun-2026");
    expect(bounds.label).toBe("Tahun 2026");
  });
});

describe("buildChartBuckets", () => {
  it("menghasilkan 7 bucket harian pada mode minggu", () => {
    const buckets = buildChartBuckets("week", "2026-11-02", "2026-11-08", [
      {
        id: "p1",
        student_id: "s1",
        amount: 5000,
        paid_at: "2026-11-02",
        note: null,
        created_by: null,
        created_at: "2026-11-02T08:00:00Z",
      },
    ]);
    expect(buckets).toHaveLength(7);
    expect(buckets[0].amount).toBe(5000);
    expect(buckets[1].amount).toBe(0);
  });

  it("menghasilkan 5 bucket mingguan pada bulan 30 hari", () => {
    const buckets = buildChartBuckets("month", "2026-11-01", "2026-11-30", []);
    expect(buckets).toHaveLength(5);
    expect(buckets[0].key).toBe("w1");
    expect(buckets[4].key).toBe("w5");
  });

  it("menghasilkan 12 bucket bulanan pada mode tahun", () => {
    const buckets = buildChartBuckets("year", "2026-01-01", "2026-12-31", []);
    expect(buckets).toHaveLength(12);
  });
});

describe("computeArrearsList & buildDashboardSummary (Seed Data C3.25)", () => {
  it("menghitung total pemasukan, mahasiswa lunas, dan menunggak sesuai data seed Kelas C3.25", () => {
    const arrearsInfo = computeArrearsList({
      students: INITIAL_STUDENTS_C325,
      payments: INITIAL_PAYMENTS_C325,
      settings: INITIAL_KAS_SETTINGS,
      todayISO: "2026-11-06",
    });

    const summary = buildDashboardSummary({
      period: "month",
      refDateISO: "2026-11-06",
      students: INITIAL_STUDENTS_C325,
      payments: INITIAL_PAYMENTS_C325,
      settings: INITIAL_KAS_SETTINGS,
      todayISO: "2026-11-06",
    });

    expect(summary.activeStudentCount).toBe(INITIAL_STUDENTS_C325.length);
    expect(summary.lunasCount + summary.menunggakCount).toBe(
      INITIAL_STUDENTS_C325.length
    );
    expect(summary.totalArrears).toBe(arrearsInfo.totalArrears);
    expect(summary.totalIncomePeriod).toBe(
      INITIAL_PAYMENTS_C325.reduce((sum, p) => sum + p.amount, 0)
    );
    expect(summary.totalAllTimeBalance).toBe(
      (INITIAL_KAS_SETTINGS.initial_balance || 0) +
        INITIAL_PAYMENTS_C325.reduce((sum, p) => sum + p.amount, 0)
    );
    expect(summary.initialBalance).toBe(INITIAL_KAS_SETTINGS.initial_balance);
  });
});
