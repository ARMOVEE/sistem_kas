import { describe, expect, it } from "vitest";
import ExcelJS from "exceljs";
import { generateExcelReport } from "./excel";
import { generateWordReport } from "./word";
import { generatePdfReport } from "./pdf";
import { ReportPayload } from "./report-data";

const samplePayload: ReportPayload = {
  title: "LAPORAN KEUANGAN KAS KELAS C3.25",
  className: "Kelas C3.25",
  printedAtLabel: "5 November 2026",
  fileSlug: "laporan-keuangan_bulan-2026-11",
  settings: {
    id: 1,
    weekly_amount: 5000,
    start_date: "2026-11-02",
    class_name: "Kelas C3.25",
    updated_at: "2026-11-02T08:00:00Z",
  },
  summary: {
    period: "month",
    refDate: "2026-11-05",
    periodLabel: "November 2026",
    startDate: "2026-11-01",
    endDate: "2026-11-30",
    totalIncomePeriod: 15000,
    transactionCountPeriod: 2,
    totalExpensePeriod: 5000,
    expenseCountPeriod: 1,
    netBalancePeriod: 10000,
    totalAllTimeIncome: 15000,
    totalAllTimeExpense: 5000,
    totalAllTimeBalance: 10000,
    activeStudentCount: 36,
    lunasCount: 2,
    menunggakCount: 34,
    totalArrears: 170000,
    chartData: [
      { key: "w1", label: "Minggu 1 (1-7)", amount: 15000, count: 2 },
    ],
    recentTransactions: [
      {
        id: "tx-1",
        student_id: "s-1",
        amount: 5000,
        paid_at: "2026-11-02",
        note: "Kas Minggu 1",
        created_by: "admin-local",
        created_at: "2026-11-02T09:00:00Z",
        student: { nim: "10125122", full_name: "Ameelena Siti Aminah" },
      },
      {
        id: "tx-2",
        student_id: "s-2",
        amount: 10000,
        paid_at: "2026-11-03",
        note: "Kas Minggu 1 & 2",
        created_by: "admin-local",
        created_at: "2026-11-03T09:00:00Z",
        student: { nim: "10125109", full_name: "Ustman Adjhari" },
      },
    ],
    recentExpenses: [
      {
        id: "exp-1",
        amount: 5000,
        spent_at: "2026-11-04",
        category: "Fotokopi",
        description: "Fotokopi materi kuliah",
        created_by: "admin-local",
        created_at: "2026-11-04T09:00:00Z",
      },
    ],
  },
  arrears: [
    {
      student: {
        id: "s-3",
        nim: "10125080",
        full_name: "Fadil Japar Sodik",
        is_active: true,
        created_at: "2026-11-02T08:00:00Z",
      },
      totalRequired: 5000,
      totalPaid: 0,
      arrearsAmount: 5000,
      unpaidWeeks: 1,
      lastPaymentDate: null,
    },
  ],
  expenses: [
    {
      id: "exp-1",
      amount: 5000,
      spent_at: "2026-11-04",
      category: "Fotokopi",
      description: "Fotokopi materi kuliah",
      created_by: "admin-local",
      created_at: "2026-11-04T09:00:00Z",
    },
  ],
};

describe("Export Report Generators (Excel, Word, PDF)", () => {
  it("menghasilkan buffer Excel (.xlsx) valid dengan 5 sheet dan rumus SUM yang cocok dengan dashboard", async () => {
    const buf = await generateExcelReport(samplePayload);
    expect(Buffer.isBuffer(buf)).toBe(true);
    expect(buf.byteLength).toBeGreaterThan(1000);
    // Magic bytes PK (ZIP/XLSX)
    expect(buf[0]).toBe(0x50);
    expect(buf[1]).toBe(0x4b);

    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(buf as unknown as ExcelJS.Buffer);

    const sheetNames = wb.worksheets.map((ws) => ws.name);
    expect(sheetNames).toEqual([
      "Ringkasan",
      "Buku Kas",
      "Pemasukan",
      "Pengeluaran",
      "Tunggakan",
    ]);

    // Sheet 2: Buku Kas Umum (Unified Ledger: Pemasukan & Pengeluaran)
    const bkuSheet = wb.getWorksheet("Buku Kas")!;
    expect(bkuSheet).toBeDefined();
    // 3 items in samplePayload (2 tx + 1 exp), so rows 2, 3, 4 are items, row 5 is subtotal, row 6 is total saldo akhir
    const bkuSubtotalRow = bkuSheet.getRow(5);
    expect(bkuSubtotalRow.getCell(3).value).toBe("SUBTOTAL MUTASI PERIODE");
    const bkuIncomeSum = bkuSubtotalRow.getCell(5).value as {
      formula: string;
      result: number;
    };
    expect(bkuIncomeSum.formula).toBe("SUM(E2:E4)");
    expect(bkuIncomeSum.result).toBe(samplePayload.summary.totalIncomePeriod);

    const bkuFinalRow = bkuSheet.getRow(6);
    expect(bkuFinalRow.getCell(3).value).toBe("TOTAL SALDO AKHIR");
    expect(bkuFinalRow.getCell(7).value).toBe(
      samplePayload.summary.totalAllTimeBalance
    );

    const txSheet = wb.getWorksheet("Pemasukan")!;
    const totalTxCell = txSheet.getRow(4).getCell(5).value as {
      formula: string;
      result: number;
    };
    expect(totalTxCell.formula).toBe("SUM(E2:E3)");
    expect(totalTxCell.result).toBe(samplePayload.summary.totalIncomePeriod);

    const expSheet = wb.getWorksheet("Pengeluaran")!;
    const totalExpCell = expSheet.getRow(3).getCell(5).value as {
      formula: string;
      result: number;
    };
    expect(totalExpCell.formula).toBe("SUM(E2:E2)");
    expect(totalExpCell.result).toBe(samplePayload.summary.totalExpensePeriod);

    const arrearsSheet = wb.getWorksheet("Tunggakan")!;
    const totalArrearsCell = arrearsSheet.getRow(3).getCell(7).value as {
      formula: string;
      result: number;
    };
    expect(totalArrearsCell.formula).toBe("SUM(G2:G2)");
    expect(totalArrearsCell.result).toBe(samplePayload.summary.totalArrears);
  });

  it("menghasilkan buffer Word (.docx) yang valid", async () => {
    const buf = await generateWordReport(samplePayload);
    expect(Buffer.isBuffer(buf)).toBe(true);
    expect(buf.byteLength).toBeGreaterThan(1000);
    // Magic bytes PK (ZIP/DOCX)
    expect(buf[0]).toBe(0x50);
    expect(buf[1]).toBe(0x4b);
  });

  it("menghasilkan buffer PDF (.pdf) yang valid", async () => {
    const buf = await generatePdfReport(samplePayload);
    expect(Buffer.isBuffer(buf)).toBe(true);
    expect(buf.byteLength).toBeGreaterThan(500);
    // Magic bytes %PDF
    expect(buf.subarray(0, 4).toString("ascii")).toBe("%PDF");
  });

  it("dapat memproses data asli dari getReportPayload", async () => {
    const { getReportPayload } = await import("./report-data");
    const payload = await getReportPayload("month", "2026-11-06");
    expect(payload).toBeDefined();
    expect(payload.summary).toBeDefined();

    const excelBuf = await generateExcelReport(payload);
    expect(Buffer.isBuffer(excelBuf)).toBe(true);

    const wordBuf = await generateWordReport(payload);
    expect(Buffer.isBuffer(wordBuf)).toBe(true);

    const pdfBuf = await generatePdfReport(payload);
    expect(Buffer.isBuffer(pdfBuf)).toBe(true);
  });
});
