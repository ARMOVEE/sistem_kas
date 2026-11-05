import { describe, expect, it } from "vitest";
import { calculateElapsedWeeks, calculateStatus } from "./calculateStatus";
import { Student } from "@/types";

const sampleStudent: Student = {
  id: "s-1",
  nim: "10125122",
  full_name: "Ameelena Siti Aminah",
  is_active: true,
  created_at: "2026-11-02T08:00:00.000Z",
};

describe("calculateElapsedWeeks", () => {
  it("mengembalikan 0 jika hari ini sebelum tanggal mulai", () => {
    expect(calculateElapsedWeeks("2026-11-02", "2026-11-01")).toBe(0);
  });

  it("mengembalikan 1 pada minggu pertama (hari ke-0 s.d. ke-6)", () => {
    expect(calculateElapsedWeeks("2026-11-02", "2026-11-02")).toBe(1);
    expect(calculateElapsedWeeks("2026-11-02", "2026-11-05")).toBe(1);
    expect(calculateElapsedWeeks("2026-11-02", "2026-11-08")).toBe(1);
  });

  it("mengembalikan 2 tepat pada hari ke-7 (Senin minggu berikutnya)", () => {
    expect(calculateElapsedWeeks("2026-11-02", "2026-11-09")).toBe(2);
  });
});

describe("calculateStatus", () => {
  it("menampilkan status LUNAS jika total dibayar sama dengan total wajib", () => {
    const res = calculateStatus({
      student: sampleStudent,
      payments: [
        {
          id: "p1",
          student_id: "s-1",
          amount: 5000,
          paid_at: "2026-11-02",
          note: "Minggu 1",
          created_by: null,
          created_at: "2026-11-02T10:00:00Z",
        },
      ],
      settings: { weekly_amount: 5000, start_date: "2026-11-02" },
      todayISO: "2026-11-05",
    });

    expect(res.status).toBe("LUNAS");
    expect(res.elapsedWeeks).toBe(1);
    expect(res.totalRequired).toBe(5000);
    expect(res.totalPaid).toBe(5000);
    expect(res.arrearsAmount).toBe(0);
    expect(res.unpaidWeeks).toBe(0);
  });

  it("menampilkan status MENUNGGAK beserta jumlah minggu belum terbayar", () => {
    const res = calculateStatus({
      student: sampleStudent,
      payments: [
        {
          id: "p1",
          student_id: "s-1",
          amount: 5000,
          paid_at: "2026-11-02",
          note: "Minggu 1",
          created_by: null,
          created_at: "2026-11-02T10:00:00Z",
        },
      ],
      settings: { weekly_amount: 5000, start_date: "2026-11-02" },
      todayISO: "2026-11-18", // Minggu ke-3 (wajib Rp 15.000)
    });

    expect(res.status).toBe("MENUNGGAK");
    expect(res.elapsedWeeks).toBe(3);
    expect(res.totalRequired).toBe(15000);
    expect(res.totalPaid).toBe(5000);
    expect(res.arrearsAmount).toBe(10000);
    expect(res.unpaidWeeks).toBe(2);
  });

  it("menghitung bayar di muka jika total dibayar melebihi total wajib", () => {
    const res = calculateStatus({
      student: sampleStudent,
      payments: [
        {
          id: "p1",
          student_id: "s-1",
          amount: 15000,
          paid_at: "2026-11-02",
          note: "Bayar 3 minggu",
          created_by: null,
          created_at: "2026-11-02T10:00:00Z",
        },
      ],
      settings: { weekly_amount: 5000, start_date: "2026-11-02" },
      todayISO: "2026-11-05", // Minggu ke-1 (wajib Rp 5.000)
    });

    expect(res.status).toBe("LUNAS");
    expect(res.advanceAmount).toBe(10000);
    expect(res.advanceWeeks).toBe(2);
  });

  it("mahasiswa nonaktif tidak dihitung menunggak (PRD 6.4)", () => {
    const res = calculateStatus({
      student: { ...sampleStudent, is_active: false },
      payments: [],
      settings: { weekly_amount: 5000, start_date: "2026-11-02" },
      todayISO: "2026-11-25",
    });

    expect(res.status).toBe("LUNAS");
    expect(res.arrearsAmount).toBe(0);
  });
});

