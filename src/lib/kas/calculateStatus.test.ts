import { describe, expect, it } from "vitest";
import {
  calculateElapsedMonths,
  calculateElapsedWeeks,
  calculateStatus,
} from "./calculateStatus";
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

describe("calculateElapsedWeeks & calculateElapsedMonths", () => {
  it("mengembalikan 0 jika hari ini sebelum tanggal mulai", () => {
    expect(calculateElapsedWeeks("2026-11-02", "2026-11-01")).toBe(0);
    expect(calculateElapsedMonths("2026-11-02", "2026-11-01")).toBe(0);
  });

  it("mengembalikan 1 pada bulan pertama dan 2 pada bulan berikutnya", () => {
    expect(calculateElapsedMonths("2026-11-02", "2026-11-02")).toBe(1);
    expect(calculateElapsedMonths("2026-11-02", "2026-11-28")).toBe(1);
    expect(calculateElapsedMonths("2026-11-02", "2026-12-01")).toBe(2);
  });

  it("calculateElapsedWeeks menghitung minggu dengan benar", () => {
    expect(calculateElapsedWeeks("2026-11-02", "2026-11-02")).toBe(1);
    expect(calculateElapsedWeeks("2026-11-02", "2026-11-09")).toBe(2);
  });
});

describe("calculateStatus (Rp 10.000 per bulan)", () => {
  it("menampilkan status LUNAS jika total dibayar sama dengan total wajib bulanan", () => {
    const res = calculateStatus({
      student: sampleStudent,
      payments: [
        {
          id: "p1",
          student_id: "s-1",
          amount: 10000,
          paid_at: "2026-11-02",
          note: "Kas Bulan 1",
          created_by: null,
          created_at: "2026-11-02T10:00:00Z",
        },
      ],
      settings: { weekly_amount: 10000, start_date: "2026-11-02" },
      todayISO: "2026-11-05",
    });

    expect(res.status).toBe("LUNAS");
    expect(res.elapsedWeeks).toBe(1);
    expect(res.totalRequired).toBe(10000);
    expect(res.totalPaid).toBe(10000);
    expect(res.arrearsAmount).toBe(0);
    expect(res.unpaidWeeks).toBe(0);
  });

  it("menampilkan status MENUNGGAK beserta jumlah bulan belum terbayar", () => {
    const res = calculateStatus({
      student: sampleStudent,
      payments: [
        {
          id: "p1",
          student_id: "s-1",
          amount: 10000,
          paid_at: "2026-11-02",
          note: "Kas Bulan 1",
          created_by: null,
          created_at: "2026-11-02T10:00:00Z",
        },
      ],
      settings: { weekly_amount: 10000, start_date: "2026-11-02" },
      todayISO: "2027-01-10", // Bulan ke-3 (Nov, Des, Jan -> wajib Rp 30.000)
    });

    expect(res.status).toBe("MENUNGGAK");
    expect(res.elapsedWeeks).toBe(3);
    expect(res.totalRequired).toBe(30000);
    expect(res.totalPaid).toBe(10000);
    expect(res.arrearsAmount).toBe(20000);
    expect(res.unpaidWeeks).toBe(2);
  });

  it("menghitung bayar di muka jika total dibayar melebihi total wajib", () => {
    const res = calculateStatus({
      student: sampleStudent,
      payments: [
        {
          id: "p1",
          student_id: "s-1",
          amount: 30000,
          paid_at: "2026-11-02",
          note: "Bayar 3 bulan",
          created_by: null,
          created_at: "2026-11-02T10:00:00Z",
        },
      ],
      settings: { weekly_amount: 10000, start_date: "2026-11-02" },
      todayISO: "2026-11-05", // Bulan ke-1 (wajib Rp 10.000)
    });

    expect(res.status).toBe("LUNAS");
    expect(res.advanceAmount).toBe(20000);
    expect(res.advanceWeeks).toBe(2);
  });

  it("mahasiswa nonaktif tidak dihitung menunggak (PRD 6.4)", () => {
    const res = calculateStatus({
      student: { ...sampleStudent, is_active: false },
      payments: [],
      settings: { weekly_amount: 10000, start_date: "2026-11-02" },
      todayISO: "2026-11-25",
    });

    expect(res.status).toBe("LUNAS");
    expect(res.arrearsAmount).toBe(0);
  });

  it("data seed Kelas C3.25 menghasilkan status LUNAS dan MENUNGGAK dengan akurat (Rp 10.000/bulan)", () => {
    // 1. Ustman Adjhari (NIM 10125109) sudah membayar Rp 10.000 pada bulan November -> LUNAS
    const ustman = INITIAL_STUDENTS_C325.find((s) => s.nim === "10125109")!;
    const ustmanPayments = INITIAL_PAYMENTS_C325.filter(
      (p) => p.student_id === ustman.id
    );
    const ustmanResult = calculateStatus({
      student: ustman,
      payments: ustmanPayments,
      settings: INITIAL_KAS_SETTINGS,
      todayISO: "2026-11-06",
    });
    expect(ustmanResult.status).toBe("LUNAS");
    expect(ustmanResult.totalPaid).toBe(10000);
    expect(ustmanResult.arrearsAmount).toBe(0);

    // 2. Ameelena Siti Aminah (NIM 10125122) baru membayar Rp 5.000 dari Rp 10.000 -> MENUNGGAK Rp 5.000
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
    expect(ameelenaResult.status).toBe("MENUNGGAK");
    expect(ameelenaResult.totalPaid).toBe(5000);
    expect(ameelenaResult.arrearsAmount).toBe(5000);

    // 3. AI Neti (NIM 10125110) belum memiliki pembayaran -> MENUNGGAK Rp 10.000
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
    expect(aiNetiResult.arrearsAmount).toBe(10000);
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
