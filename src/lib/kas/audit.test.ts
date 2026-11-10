import { describe, expect, it } from "vitest";
import {
  checkStatusSchema,
  expenseSchema,
  kasSettingsSchema,
  paymentSchema,
  studentSchema,
} from "@/lib/validators";
import {
  buildDashboardSummary,
  computeArrearsList,
  getPeriodBounds,
} from "./period";
import { DEFAULT_MONTHLY_IURAN } from "./constants";
import {
  Expense,
  KasSettings,
  Payment,
  Student,
} from "@/types";

describe("PENGUJIAN F: Input Buruk & Validasi Ketat", () => {
  it("menolak nominal kosong, 0, negatif, desimal, teks, dan angka terlalu besar pada pembayaran", () => {
    // 0
    expect(paymentSchema.safeParse({ student_id: "s1", amount: 0, paid_at: "2026-11-10" }).success).toBe(false);
    // Negatif
    expect(paymentSchema.safeParse({ student_id: "s1", amount: -5000, paid_at: "2026-11-10" }).success).toBe(false);
    // Desimal / Floating Point
    expect(paymentSchema.safeParse({ student_id: "s1", amount: 10000.5, paid_at: "2026-11-10" }).success).toBe(false);
    // Teks non-angka
    expect(paymentSchema.safeParse({ student_id: "s1", amount: "sepuluh ribu", paid_at: "2026-11-10" }).success).toBe(false);
    // Sangat besar (> 50 jt)
    expect(paymentSchema.safeParse({ student_id: "s1", amount: 100_000_000, paid_at: "2026-11-10" }).success).toBe(false);
    // Tanggal tidak valid (misal 31 Februari)
    expect(paymentSchema.safeParse({ student_id: "s1", amount: 10000, paid_at: "2026-02-31" }).success).toBe(false);
    // Format tanggal ngawur
    expect(paymentSchema.safeParse({ student_id: "s1", amount: 10000, paid_at: "10-11-2026" }).success).toBe(false);
    // Student ID kosong
    expect(paymentSchema.safeParse({ student_id: "   ", amount: 10000, paid_at: "2026-11-10" }).success).toBe(false);

    // Sukses: Bilangan bulat positif > 0 & tanggal kalender valid
    const valid = paymentSchema.safeParse({
      student_id: "s1",
      amount: 10000,
      paid_at: "2026-11-10",
      note: "Pembayaran lunas",
    });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.amount).toBe(10000);
      expect(Number.isInteger(valid.data.amount)).toBe(true);
    }
  });

  it("menolak nominal kosong, 0, negatif, desimal, dan tanggal tidak valid pada pengeluaran", () => {
    // 0
    expect(expenseSchema.safeParse({ amount: 0, spent_at: "2026-11-10", category: "Operasional", description: "Spidol" }).success).toBe(false);
    // Negatif
    expect(expenseSchema.safeParse({ amount: -1000, spent_at: "2026-11-10", category: "Operasional", description: "Spidol" }).success).toBe(false);
    // Desimal
    expect(expenseSchema.safeParse({ amount: 5000.25, spent_at: "2026-11-10", category: "Operasional", description: "Spidol" }).success).toBe(false);
    // Deskripsi terlalu pendek (< 3 karakter)
    expect(expenseSchema.safeParse({ amount: 5000, spent_at: "2026-11-10", category: "Operasional", description: "ab" }).success).toBe(false);

    // Sukses
    const valid = expenseSchema.safeParse({
      amount: 5000,
      spent_at: "2026-11-10",
      category: "Operasional",
      description: "Beli spidol whiteboard",
    });
    expect(valid.success).toBe(true);
  });

  it("menolak saldo awal negatif atau desimal pada pengaturan kas", () => {
    expect(
      kasSettingsSchema.safeParse({
        weekly_amount: 10000,
        start_date: "2026-11-02",
        initial_balance: -5000,
      }).success
    ).toBe(false);

    expect(
      kasSettingsSchema.safeParse({
        weekly_amount: 10000,
        start_date: "2026-11-02",
        initial_balance: 1000.75,
      }).success
    ).toBe(false);

    const valid = kasSettingsSchema.safeParse({
      weekly_amount: 10000,
      start_date: "2026-11-02",
      initial_balance: 463500,
      initial_balance_note: "Saldo kas fisik",
    });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.initial_balance).toBe(463500);
    }
  });
});

describe("PENGUJIAN C: Konsistensi Angka (Dashboard, Rekap, Tunggakan, Saldo)", () => {
  const dummyStudents: Student[] = [
    { id: "s-1", nim: "10125001", full_name: "Mahasiswa A", is_active: true, created_at: "2026-11-02" },
    { id: "s-2", nim: "10125002", full_name: "Mahasiswa B", is_active: true, created_at: "2026-11-02" },
    { id: "s-3", nim: "10125003", full_name: "Mahasiswa C", is_active: true, created_at: "2026-11-02" },
  ];

  const dummySettings: KasSettings = {
    id: 1,
    weekly_amount: DEFAULT_MONTHLY_IURAN,
    start_date: "2026-11-02",
    class_name: "Kelas C3.25",
    initial_balance: 100000,
    initial_balance_note: "Kas Fisik",
    updated_at: "2026-11-02",
  };

  const dummyPayments: Payment[] = [
    { id: "p-1", student_id: "s-1", amount: 10000, paid_at: "2026-11-03", note: null, created_by: null, created_at: "2026-11-03" },
    { id: "p-2", student_id: "s-2", amount: 6000, paid_at: "2026-11-04", note: null, created_by: null, created_at: "2026-11-04" },
    // Mahasiswa C belum bayar (0)
  ];

  const dummyExpenses: Expense[] = [
    { id: "e-1", amount: 20000, spent_at: "2026-11-05", category: "ATK", description: "Kertas HVS", created_by: null, created_at: "2026-11-05" },
  ];

  it("semua angka sinkron antara rekap tunggakan dan ringkasan dashboard", () => {
    const arrears = computeArrearsList({
      students: dummyStudents,
      payments: dummyPayments,
      settings: dummySettings,
      todayISO: "2026-11-06",
    });

    // Mahasiswa A: LUNAS (10.000 / 10.000, sisa 0)
    // Mahasiswa B: SEBAGIAN (6.000 / 10.000, sisa 4.000)
    // Mahasiswa C: BELUM_BAYAR (0 / 10.000, sisa 10.000)
    expect(arrears.lunasCount).toBe(1);
    expect(arrears.menunggakCount).toBe(2);
    expect(arrears.totalArrears).toBe(14000); // 4.000 + 10.000

    const summary = buildDashboardSummary({
      period: "month",
      refDateISO: "2026-11-06",
      students: dummyStudents,
      payments: dummyPayments,
      expenses: dummyExpenses,
      settings: dummySettings,
      todayISO: "2026-11-06",
    });

    // Saldo Total = Saldo Awal (100.000) + Total Pemasukan (16.000) - Total Pengeluaran (20.000) = 96.000
    expect(summary.totalAllTimeIncome).toBe(116000);
    expect(summary.totalAllTimeExpense).toBe(20000);
    expect(summary.totalAllTimeBalance).toBe(96000);
    expect(summary.totalArrears).toBe(arrears.totalArrears);
    expect(summary.lunasCount).toBe(arrears.lunasCount);
    expect(summary.menunggakCount).toBe(arrears.menunggakCount);
    expect(summary.activeStudentCount).toBe(3);

    // Nilai tidak boleh NaN atau floating point
    expect(Number.isInteger(summary.totalAllTimeBalance)).toBe(true);
    expect(Number.isInteger(summary.totalArrears)).toBe(true);
    expect(summary.totalAllTimeBalance).not.toBeNaN();
    expect(summary.totalArrears).not.toBeNaN();
  });
});

