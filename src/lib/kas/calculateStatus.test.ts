import { describe, expect, it } from "vitest";
import { calculateElapsedWeeks, calculateStatus } from "./calculateStatus";
import {
  INITIAL_KAS_SETTINGS,
  INITIAL_PAYMENTS_C325,
  INITIAL_STUDENTS_C325,
} from "@/lib/supabase/seed-data";
import { normalizeStudentName } from "@/lib/utils/format";
import { checkStatusSchema } from "@/lib/validators";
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

  it("data seed Kelas C3.25 menghasilkan status LUNAS dan MENUNGGAK dengan akurat", () => {
    // 1. Ameelena Siti Aminah (NIM 10125122) sudah membayar Rp 5.000 pada minggu ke-1 -> LUNAS
    const ameelena = INITIAL_STUDENTS_C325.find((s) => s.nim === "10125122")!;
    const ameelenaPayments = INITIAL_PAYMENTS_C325.filter(
      (p) => p.student_id === ameelena.id
    );
    const ameelenaResult = calculateStatus({
      student: ameelena,
      payments: ameelenaPayments,
      settings: INITIAL_KAS_SETTINGS,
      todayISO: "2026-11-06",
    });
    expect(ameelenaResult.status).toBe("LUNAS");
    expect(ameelenaResult.totalPaid).toBe(5000);
    expect(ameelenaResult.arrearsAmount).toBe(0);

    // 2. AI Neti (NIM 10125110) belum memiliki pembayaran pada minggu ke-1 -> MENUNGGAK
    const aiNeti = INITIAL_STUDENTS_C325.find((s) => s.nim === "10125110")!;
    const aiNetiPayments = INITIAL_PAYMENTS_C325.filter(
      (p) => p.student_id === aiNeti.id
    );
    const aiNetiResult = calculateStatus({
      student: aiNeti,
      payments: aiNetiPayments,
      settings: INITIAL_KAS_SETTINGS,
      todayISO: "2026-11-06",
    });
    expect(aiNetiResult.status).toBe("MENUNGGAK");
    expect(aiNetiResult.totalPaid).toBe(0);
    expect(aiNetiResult.arrearsAmount).toBe(5000);
    expect(aiNetiResult.unpaidWeeks).toBe(1);
  });
});

describe("Validasi & Normalisasi Cek Status Publik", () => {
  it("menormalisasi huruf besar/kecil dan spasi berlebih pada nama mahasiswa", () => {
    expect(normalizeStudentName("  Ameelena   Siti Aminah ")).toBe(
      "ameelena siti aminah"
    );
  });

  it("menolak input NIM yang mengandung huruf atau kurang dari 5 digit", () => {
    expect(
      checkStatusSchema.safeParse({ fullName: "Rani Putri", nim: "123" })
        .success
    ).toBe(false);
    expect(
      checkStatusSchema.safeParse({ fullName: "Rani Putri", nim: "1012AB01" })
        .success
    ).toBe(false);
    expect(
      checkStatusSchema.safeParse({ fullName: "Rani Putri", nim: "10125122" })
        .success
    ).toBe(true);
  });
});
