import { describe, expect, it } from "vitest";
import { buildChartBuckets, getPeriodBounds } from "./period";

describe("getPeriodBounds", () => {
  it("menghitung awal minggu pada hari Senin dan akhir minggu pada hari Minggu", () => {
    // Kamis, 5 November 2026 -> Senin 2 Nov 2026 s/d Minggu 8 Nov 2026
    const bounds = getPeriodBounds("week", "2026-11-05");
    expect(bounds.startDate).toBe("2026-11-02");
    expect(bounds.endDate).toBe("2026-11-08");
    expect(bounds.prevDate).toBe("2026-10-26");
    expect(bounds.nextDate).toBe("2026-11-09");
  });

  it("menghitung rentang satu bulan penuh dengan benar", () => {
    const bounds = getPeriodBounds("month", "2026-11-05");
    expect(bounds.startDate).toBe("2026-11-01");
    expect(bounds.endDate).toBe("2026-11-30");
    expect(bounds.fileSlug).toBe("bulan-2026-11");
  });

  it("menghitung rentang satu tahun penuh dengan benar", () => {
    const bounds = getPeriodBounds("year", "2026-11-05");
    expect(bounds.startDate).toBe("2026-01-01");
    expect(bounds.endDate).toBe("2026-12-31");
    expect(bounds.fileSlug).toBe("tahun-2026");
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

  it("menghasilkan 12 bucket bulanan pada mode tahun", () => {
    const buckets = buildChartBuckets("year", "2026-01-01", "2026-12-31", []);
    expect(buckets).toHaveLength(12);
  });
});

