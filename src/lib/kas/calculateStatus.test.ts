import { describe, expect, it } from "vitest";
import {
  calculateElapsedMonths,
  calculateElapsedWeeks,
  calculateStatus,
} from "./calculateStatus";
import { DEFAULT_MONTHLY_IURAN } from "./constants";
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

  it("perhitungan di sekitar pergantian bulan (zona Asia/Jakarta)", () => {
    // 30 November 2026 -> bulan ke-1
    expect(calculateElapsedMonths("2026-11-02", "2026-11-30")).toBe(1);
    // 1 Desember 2026 -> bulan ke-2
    expect(calculateElapsedMonths("2026-11-02", "2026-12-01")).toBe(2);
    // 31 Desember 2026 -> bulan ke-2
    expect(calculateElapsedMonths("2026-11-02", "2026-12-31")).toBe(2);
    // 1 Januari 2027 -> bulan ke-3
    expect(calculateElapsedMonths("2026-11-02", "2027-01-01")).toBe(3);
  });
});

describe("PENGUJIAN B: Aturan Bisnis 10k & Status 3-Tier", () => {
  it("bayar 10.000 sekaligus -> Lunas", () => {
    const res = calculateStatus({
      student: sampleStudent,
      payments: [
        {
          id: "p1",
          student_id: "s-1",
          amount: 10000,
          paid_at: "2026-11-02",
          note: "Kas Bulan November",
          created_by: null,
          created_at: "2026-11-02T10:00:00Z",
        },
      ],
      settings: { weekly_amount: DEFAULT_MONTHLY_IURAN, start_date: "2026-11-02" },
      todayISO: "2026-11-05",
    });

    expect(res.status).toBe("LUNAS");
    expect(res.totalRequired).toBe(10000);
    expect(res.totalPaid).toBe(10000);
    expect(res.arrearsAmount).toBe(0);
    expect(res.unpaidWeeks).toBe(0);
  });

  it("bayar 5.000 lalu 5.000 di hari berbeda -> Sebagian lalu Lunas", () => {
    // Tahap 1: Bayar 5.000 pertama
    const step1 = calculateStatus({
      student: sampleStudent,
      payments: [
        {
          id: "p1",
          student_id: "s-1",
          amount: 5000,
          paid_at: "2026-11-02",
          note: "Cicil 1",
          created_by: null,
          created_at: "2026-11-02T10:00:00Z",
        },
      ],
      settings: { weekly_amount: DEFAULT_MONTHLY_IURAN, start_date: "2026-11-02" },
      todayISO: "2026-11-05",
    });

    expect(step1.status).toBe("SEBAGIAN");
    expect(step1.totalRequired).toBe(10000);
    expect(step1.totalPaid).toBe(5000);
    expect(step1.arrearsAmount).toBe(5000);
    expect(step1.shortfallAmount).toBe(5000);

    // Tahap 2: Tambah bayar 5.000 di hari berbeda
    const step2 = calculateStatus({
      student: sampleStudent,
      payments: [
        {
          id: "p1",
          student_id: "s-1",
          amount: 5000,
          paid_at: "2026-11-02",
          note: "Cicil 1",
          created_by: null,
          created_at: "2026-11-02T10:00:00Z",
        },
        {
          id: "p2",
          student_id: "s-1",
          amount: 5000,
          paid_at: "2026-11-10",
          note: "Cicil 2",
          created_by: null,
          created_at: "2026-11-10T10:00:00Z",
        },
      ],
      settings: { weekly_amount: DEFAULT_MONTHLY_IURAN, start_date: "2026-11-02" },
      todayISO: "2026-11-12",
    });

    expect(step2.status).toBe("LUNAS");
    expect(step2.totalPaid).toBe(10000);
    expect(step2.arrearsAmount).toBe(0);
  });

  it("bayar 3.000 -> Sebagian, sisa 7.000", () => {
    const res = calculateStatus({
      student: sampleStudent,
      payments: [
        {
          id: "p1",
          student_id: "s-1",
          amount: 3000,
          paid_at: "2026-11-03",
          note: "Cicil 3.000",
          created_by: null,
          created_at: "2026-11-03T09:00:00Z",
        },
      ],
      settings: { weekly_amount: DEFAULT_MONTHLY_IURAN, start_date: "2026-11-02" },
      todayISO: "2026-11-05",
    });

    expect(res.status).toBe("SEBAGIAN");
    expect(res.totalPaid).toBe(3000);
    expect(res.totalRequired).toBe(10000);
    expect(res.arrearsAmount).toBe(7000);
    expect(res.shortfallAmount).toBe(7000);
  });

  it("bayar 15.000 -> Lunas, kelebihan bayar 5.000 dialokasikan ke bulan berikutnya", () => {
    const res = calculateStatus({
      student: sampleStudent,
      payments: [
        {
          id: "p1",
          student_id: "s-1",
          amount: 15000,
          paid_at: "2026-11-02",
          note: "Bayar lebih",
          created_by: null,
          created_at: "2026-11-02T10:00:00Z",
        },
      ],
      settings: { weekly_amount: DEFAULT_MONTHLY_IURAN, start_date: "2026-11-02" },
      todayISO: "2026-11-05", // Bulan ke-1 (wajib Rp 10.000)
    });

    expect(res.status).toBe("LUNAS");
    expect(res.totalPaid).toBe(15000);
    expect(res.totalRequired).toBe(10000);
    expect(res.arrearsAmount).toBe(0);
    expect(res.advanceAmount).toBe(5000);
    expect(res.monthBreakdowns?.[0]?.allocatedAmount).toBe(10000);
    expect(res.monthBreakdowns?.[0]?.status).toBe("LUNAS");
  });

  it("alokasikan kelebihan bayar ke bulan tertunggak paling lama dulu, lalu ke bulan berikutnya", () => {
    // Siswa menunggak bulan ke-1 dan bulan ke-2 (total wajib 20.000). Bayar 15.000 di bulan ke-2.
    const res = calculateStatus({
      student: sampleStudent,
      payments: [
        {
          id: "p1",
          student_id: "s-1",
          amount: 15000,
          paid_at: "2026-12-05",
          note: "Bayar 15.000",
          created_by: null,
          created_at: "2026-12-05T10:00:00Z",
        },
      ],
      settings: { weekly_amount: DEFAULT_MONTHLY_IURAN, start_date: "2026-11-02" },
      todayISO: "2026-12-10", // Bulan ke-2 (wajib Rp 20.000)
    });

    expect(res.status).toBe("SEBAGIAN");
    expect(res.totalRequired).toBe(20000);
    expect(res.totalPaid).toBe(15000);
    expect(res.arrearsAmount).toBe(5000);

    // Bulan ke-1 (November 2026): tertutup lunas 10.000
    expect(res.monthBreakdowns?.[0]?.monthLabel).toBe("November 2026");
    expect(res.monthBreakdowns?.[0]?.allocatedAmount).toBe(10000);
    expect(res.monthBreakdowns?.[0]?.status).toBe("LUNAS");

    // Bulan ke-2 (Desember 2026): mendapat sisa 5.000 (Sebagian, kurang 5.000)
    expect(res.monthBreakdowns?.[1]?.monthLabel).toBe("Desember 2026");
    expect(res.monthBreakdowns?.[1]?.allocatedAmount).toBe(5000);
    expect(res.monthBreakdowns?.[1]?.shortfallAmount).toBe(5000);
    expect(res.monthBreakdowns?.[1]?.status).toBe("SEBAGIAN");
  });

  it("hapus salah satu pembayaran -> status dan tunggakan kembali benar", () => {
    const p1 = {
      id: "p1",
      student_id: "s-1",
      amount: 5000,
      paid_at: "2026-11-02",
      note: "P1",
      created_by: null,
      created_at: "2026-11-02T10:00:00Z",
    };
    const p2 = {
      id: "p2",
      student_id: "s-1",
      amount: 5000,
      paid_at: "2026-11-05",
      note: "P2",
      created_by: null,
      created_at: "2026-11-05T10:00:00Z",
    };

    // Dengan 2 pembayaran -> Lunas
    const withBoth = calculateStatus({
      student: sampleStudent,
      payments: [p1, p2],
      settings: { weekly_amount: DEFAULT_MONTHLY_IURAN, start_date: "2026-11-02" },
      todayISO: "2026-11-06",
    });
    expect(withBoth.status).toBe("LUNAS");
    expect(withBoth.arrearsAmount).toBe(0);

    // Hapus p2 -> kembali Sebagian dengan tunggakan 5.000
    const afterDeleteP2 = calculateStatus({
      student: sampleStudent,
      payments: [p1],
      settings: { weekly_amount: DEFAULT_MONTHLY_IURAN, start_date: "2026-11-02" },
      todayISO: "2026-11-06",
    });
    expect(afterDeleteP2.status).toBe("SEBAGIAN");
    expect(afterDeleteP2.totalPaid).toBe(5000);
    expect(afterDeleteP2.arrearsAmount).toBe(5000);
  });

  it("edit nominal pembayaran -> status dan tunggakan dihitung ulang", () => {
    // Nominal awal 4.000
    const initial = calculateStatus({
      student: sampleStudent,
      payments: [
        {
          id: "p1",
          student_id: "s-1",
          amount: 4000,
          paid_at: "2026-11-02",
          note: "Cicil",
          created_by: null,
          created_at: "2026-11-02T10:00:00Z",
        },
      ],
      settings: { weekly_amount: DEFAULT_MONTHLY_IURAN, start_date: "2026-11-02" },
      todayISO: "2026-11-06",
    });
    expect(initial.status).toBe("SEBAGIAN");
    expect(initial.arrearsAmount).toBe(6000);

    // Diedit menjadi 10.000
    const edited = calculateStatus({
      student: sampleStudent,
      payments: [
        {
          id: "p1",
          student_id: "s-1",
          amount: 10000,
          paid_at: "2026-11-02",
          note: "Cicil dikoreksi lunas",
          created_by: null,
          created_at: "2026-11-02T10:00:00Z",
        },
      ],
      settings: { weekly_amount: DEFAULT_MONTHLY_IURAN, start_date: "2026-11-02" },
      todayISO: "2026-11-06",
    });
    expect(edited.status).toBe("LUNAS");
    expect(edited.arrearsAmount).toBe(0);
  });

  it("mahasiswa nonaktif tidak dihitung menunggak (PRD 6.4)", () => {
    const res = calculateStatus({
      student: { ...sampleStudent, is_active: false },
      payments: [],
      settings: { weekly_amount: DEFAULT_MONTHLY_IURAN, start_date: "2026-11-02" },
      todayISO: "2026-11-25",
    });

    expect(res.status).toBe("LUNAS");
    expect(res.arrearsAmount).toBe(0);
  });

  it("data seed Kelas C3.25 menghasilkan status LUNAS, SEBAGIAN, dan BELUM_BAYAR dengan akurat", () => {
    // 1. Ustman Adjhari (NIM 10125109) sudah bayar Rp 10.000 pada bulan November -> LUNAS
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

    // 2. Ameelena Siti Aminah (NIM 10125122) baru membayar Rp 5.000 dari Rp 10.000 -> SEBAGIAN (sisa Rp 5.000)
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
    expect(ameelenaResult.status).toBe("SEBAGIAN");
    expect(ameelenaResult.totalPaid).toBe(5000);
    expect(ameelenaResult.arrearsAmount).toBe(5000);

    // 3. AI Neti (NIM 10125110) belum memiliki pembayaran -> BELUM_BAYAR Rp 10.000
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
    expect(aiNetiResult.status).toBe("BELUM_BAYAR");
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
