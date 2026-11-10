import { describe, it, expect } from "vitest";
import {
  getAllStudents,
  getAllPayments,
  createPaymentRepo,
  updatePaymentRepo,
  deletePaymentRepo,
  getAllExpenses,
  createExpenseRepo,
  updateExpenseRepo,
  deleteExpenseRepo,
  getKasSettings,
  updateKasSettingsRepo,
} from "./repository";

describe("Repository CUD Operations", () => {
  it("creates, updates, retrieves, and deletes payment successfully", async () => {
    const students = await getAllStudents();
    expect(students.length).toBeGreaterThan(0);
    const targetStudent = students[0];

    // 1. Create
    const testPayment = await createPaymentRepo({
      student_id: targetStudent.id,
      amount: 10000,
      paid_at: "2026-11-10",
      note: "Vitest payment test",
      created_by: "Test Admin",
    });

    expect(testPayment).toBeDefined();
    expect(testPayment.amount).toBe(10000);

    // 2. Update
    const updatedPayment = await updatePaymentRepo({
      id: testPayment.id,
      student_id: targetStudent.id,
      amount: 20000,
      paid_at: "2026-11-10",
      note: "Vitest payment test edited",
    });
    expect(updatedPayment.amount).toBe(20000);
    expect(updatedPayment.note).toBe("Vitest payment test edited");

    const allPayments = await getAllPayments();
    const found = allPayments.find((p) => p.id === testPayment.id);
    expect(found).toBeDefined();
    expect(found?.amount).toBe(20000);

    // 3. Delete
    await expect(deletePaymentRepo(testPayment.id)).resolves.not.toThrow();

    const finalPayments = await getAllPayments();
    expect(finalPayments.some((p) => p.id === testPayment.id)).toBe(false);
  });

  it("creates, updates, retrieves, and deletes expense successfully", async () => {
    // 1. Create
    const testExpense = await createExpenseRepo({
      amount: 25000,
      spent_at: "2026-11-10",
      category: "Operasional",
      description: "Vitest test expense spidol",
      created_by: "Test Admin",
    });

    expect(testExpense).toBeDefined();
    expect(testExpense.amount).toBe(25000);

    // 2. Update
    const updatedExpense = await updateExpenseRepo({
      id: testExpense.id,
      amount: 30000,
      spent_at: "2026-11-10",
      category: "Operasional",
      description: "Vitest test expense spidol edited",
    });
    expect(updatedExpense.amount).toBe(30000);
    expect(updatedExpense.description).toBe("Vitest test expense spidol edited");

    const allExpenses = await getAllExpenses();
    const found = allExpenses.find((e) => e.id === testExpense.id);
    expect(found).toBeDefined();
    expect(found?.amount).toBe(30000);

    // 3. Delete
    await expect(deleteExpenseRepo(testExpense.id)).resolves.not.toThrow();

    const finalExpenses = await getAllExpenses();
    expect(finalExpenses.some((e) => e.id === testExpense.id)).toBe(false);
  });

  it("updates and retrieves kas settings including initial_balance (saldo awal)", async () => {
    const prevSettings = await getKasSettings();
    const originalBalance = prevSettings.initial_balance || 0;

    const updated = await updateKasSettingsRepo({
      weekly_amount: 10000,
      start_date: "2026-11-02",
      class_name: "Kelas C3.25",
      initial_balance: originalBalance + 50000,
      initial_balance_note: "Saldo awal uji vitest",
    });

    expect(updated.initial_balance).toBe(originalBalance + 50000);

    const reloaded = await getKasSettings();
    expect(reloaded.initial_balance).toBe(originalBalance + 50000);
    expect(reloaded.initial_balance_note).toBe("Saldo awal uji vitest");

    // Kembalikan ke nilai awal
    await updateKasSettingsRepo({
      weekly_amount: 10000,
      start_date: "2026-11-02",
      class_name: "Kelas C3.25",
      initial_balance: originalBalance,
      initial_balance_note: prevSettings.initial_balance_note || null,
    });
  });

  it("fails to delete non-existent payment with clear error", async () => {
    await expect(deletePaymentRepo("non-existent-payment-id-99999")).rejects.toThrow();
  });

  it("fails to delete non-existent expense with clear error", async () => {
    await expect(deleteExpenseRepo("non-existent-expense-id-99999")).rejects.toThrow();
  });
});
