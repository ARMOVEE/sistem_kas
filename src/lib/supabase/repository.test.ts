import { describe, it, expect } from "vitest";
import {
  getAllStudents,
  getAllPayments,
  createPaymentRepo,
  deletePaymentRepo,
  getAllExpenses,
  createExpenseRepo,
  deleteExpenseRepo,
  getKasSettings,
  updateKasSettingsRepo,
} from "./repository";

describe("Repository CUD Operations", () => {
  it("creates, retrieves, and deletes payment successfully", async () => {
    const students = await getAllStudents();
    expect(students.length).toBeGreaterThan(0);
    const targetStudent = students[0];

    const testPayment = await createPaymentRepo({
      student_id: targetStudent.id,
      amount: 15000,
      paid_at: "2026-11-10",
      note: "Vitest payment test",
      created_by: "Test Admin",
    });

    expect(testPayment).toBeDefined();
    expect(testPayment.amount).toBe(15000);

    const updatedPayments = await getAllPayments();
    expect(updatedPayments.some((p) => p.id === testPayment.id)).toBe(true);

    await expect(deletePaymentRepo(testPayment.id)).resolves.not.toThrow();

    const finalPayments = await getAllPayments();
    expect(finalPayments.some((p) => p.id === testPayment.id)).toBe(false);
  });

  it("creates, retrieves, and deletes expense successfully", async () => {
    const testExpense = await createExpenseRepo({
      amount: 25000,
      spent_at: "2026-11-10",
      category: "Operasional",
      description: "Vitest test expense spidol",
      created_by: "Test Admin",
    });

    expect(testExpense).toBeDefined();
    expect(testExpense.amount).toBe(25000);

    const updatedExpenses = await getAllExpenses();
    expect(updatedExpenses.some((e) => e.id === testExpense.id)).toBe(true);

    await expect(deleteExpenseRepo(testExpense.id)).resolves.not.toThrow();

    const finalExpenses = await getAllExpenses();
    expect(finalExpenses.some((e) => e.id === testExpense.id)).toBe(false);
  });

  it("fails to delete non-existent payment with clear error", async () => {
    await expect(deletePaymentRepo("non-existent-payment-id-99999")).rejects.toThrow();
  });

  it("fails to delete non-existent expense with clear error", async () => {
    await expect(deleteExpenseRepo("non-existent-expense-id-99999")).rejects.toThrow();
  });
});
