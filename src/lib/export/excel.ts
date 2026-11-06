import ExcelJS from "exceljs";
import { buildUnifiedCashFlowRows, ReportPayload } from "./report-data";
import { formatDateID } from "@/lib/utils/format";

function styleHeaderRow(row: ExcelJS.Row) {
  row.font = { bold: true, color: { argb: "FFFFFFFF" } };
  row.eachCell((cell) => {
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF012061" },
    };
    cell.alignment = { vertical: "middle" };
  });
}

export async function generateExcelReport(
  payload: ReportPayload
): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = `Bendahara ${payload.className}`;
  workbook.created = new Date();

  const currencyFormat = '"Rp"#,##0';

  // ==========================================================
  // SHEET 1: RINGKASAN ARUS KAS (Matching Gambar 2)
  // ==========================================================
  const summarySheet = workbook.addWorksheet("Ringkasan");
  summarySheet.columns = [
    { header: "Keterangan", key: "label", width: 38 },
    { header: "Nilai", key: "value", width: 28 },
  ];

  summarySheet.mergeCells("A1:B1");
  const titleCell = summarySheet.getCell("A1");
  titleCell.value = payload.title;
  titleCell.font = { bold: true, size: 13, color: { argb: "FF012061" } };

  summarySheet.addRow(["Institusi", "Digitech University"]);
  summarySheet.addRow(["Kelas", payload.className]);
  summarySheet.addRow(["Periode Rekap", payload.summary.periodLabel]);
  summarySheet.addRow(["Tanggal Cetak", payload.printedAtLabel]);
  summarySheet.addRow([]);

  // Executive Summary Box (Gambar 2)
  const rExecHeader = summarySheet.addRow([
    "RINGKASAN ARUS KAS",
    "NOMINAL",
  ]);
  rExecHeader.font = { bold: true, color: { argb: "FFFFFFFF" } };
  rExecHeader.getCell(1).fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF012061" },
  };
  rExecHeader.getCell(2).fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF012061" },
  };

  if (payload.settings.initial_balance && payload.settings.initial_balance > 0) {
    const rInitial = summarySheet.addRow([
      "Saldo Awal Kas Fisik",
      payload.settings.initial_balance,
    ]);
    rInitial.getCell(1).font = { bold: true };
    rInitial.getCell(2).numFmt = currencyFormat;
    rInitial.getCell(2).font = { bold: true };
  }

  const rIncome = summarySheet.addRow([
    "Total Pemasukan Kas Periode",
    payload.summary.totalIncomePeriod,
  ]);
  rIncome.getCell(1).font = { bold: true };
  rIncome.getCell(2).numFmt = currencyFormat;
  rIncome.getCell(2).font = { bold: true };

  const rExpense = summarySheet.addRow([
    "Total Pengeluaran Kas Periode",
    payload.summary.totalExpensePeriod,
  ]);
  rExpense.getCell(1).font = { bold: true };
  rExpense.getCell(2).numFmt = currencyFormat;
  rExpense.getCell(2).font = { bold: true };

  const rNet = summarySheet.addRow([
    "Surplus / Defisit Periode (Net)",
    payload.summary.netBalancePeriod,
  ]);
  rNet.getCell(1).font = { bold: true };
  rNet.getCell(2).numFmt = currencyFormat;
  rNet.getCell(2).font = { bold: true };

  // TOTAL SALDO AKHIR (Navy Highlight)
  const rFinalBalance = summarySheet.addRow([
    "TOTAL SALDO AKHIR",
    payload.summary.totalAllTimeBalance,
  ]);
  rFinalBalance.font = { bold: true, color: { argb: "FFFFFFFF" } };
  rFinalBalance.getCell(1).fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF012061" },
  };
  rFinalBalance.getCell(2).fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF012061" },
  };
  rFinalBalance.getCell(2).numFmt = currencyFormat;

  summarySheet.addRow([]);

  summarySheet.addRow([
    "Jumlah Transaksi Pemasukan",
    payload.summary.transactionCountPeriod,
  ]);
  summarySheet.addRow([
    "Jumlah Transaksi Pengeluaran",
    payload.summary.expenseCountPeriod,
  ]);
  summarySheet.addRow([
    "Jumlah Mahasiswa Aktif",
    payload.summary.activeStudentCount,
  ]);
  summarySheet.addRow([
    "Jumlah Mahasiswa Lunas",
    payload.summary.lunasCount,
  ]);
  summarySheet.addRow([
    "Jumlah Mahasiswa Menunggak",
    payload.summary.menunggakCount,
  ]);

  const rArrears = summarySheet.addRow([
    "Total Tunggakan Kas Kelas",
    payload.summary.totalArrears,
  ]);
  rArrears.getCell(1).font = { bold: true };
  rArrears.getCell(2).numFmt = currencyFormat;
  rArrears.getCell(2).font = { bold: true };

  // ==========================================================
  // SHEET 2: BUKU KAS (Unified: Pemasukan & Pengeluaran Kas)
  // ==========================================================
  const bkuSheet = workbook.addWorksheet("Buku Kas");
  bkuSheet.columns = [
    { header: "No", key: "no", width: 6 },
    { header: "Tanggal", key: "date", width: 18 },
    { header: "Keterangan / Transaksi", key: "description", width: 36 },
    { header: "Kategori / Catatan", key: "category", width: 22 },
    { header: "Pemasukan (Rp)", key: "income", width: 18 },
    { header: "Pengeluaran (Rp)", key: "expense", width: 18 },
    { header: "Saldo (Rp)", key: "balance", width: 18 },
  ];

  styleHeaderRow(bkuSheet.getRow(1));

  const cashFlowRows = buildUnifiedCashFlowRows(payload);
  cashFlowRows.forEach((item) => {
    const row = bkuSheet.addRow({
      no: item.no,
      date: item.formattedDate,
      description: item.description,
      category: item.categoryOrNote || "-",
      income: item.incomeAmount > 0 ? item.incomeAmount : 0,
      expense: item.expenseAmount > 0 ? item.expenseAmount : 0,
      balance: item.runningBalance,
    });
    row.getCell("income").numFmt = currencyFormat;
    row.getCell("expense").numFmt = currencyFormat;
    row.getCell("balance").numFmt = currencyFormat;
  });

  const lastBkuRow = Math.max(2, cashFlowRows.length + 1);
  const totalBkuIncome = cashFlowRows.reduce(
    (sum, r) => sum + r.incomeAmount,
    0
  );
  const totalBkuExpense = cashFlowRows.reduce(
    (sum, r) => sum + r.expenseAmount,
    0
  );

  // Subtotal Row
  const totalBkuRow = bkuSheet.addRow({
    no: "",
    date: "",
    description: "SUBTOTAL MUTASI PERIODE",
    category: "",
    income:
      cashFlowRows.length > 0
        ? {
            formula: `SUM(E2:E${lastBkuRow})`,
            result: totalBkuIncome,
          }
        : 0,
    expense:
      cashFlowRows.length > 0
        ? {
            formula: `SUM(F2:F${lastBkuRow})`,
            result: totalBkuExpense,
          }
        : 0,
    balance:
      cashFlowRows.length > 0
        ? {
            formula: `E${lastBkuRow + 1}-F${lastBkuRow + 1}`,
            result: totalBkuIncome - totalBkuExpense,
          }
        : 0,
  });
  totalBkuRow.font = { bold: true };
  totalBkuRow.getCell("income").numFmt = currencyFormat;
  totalBkuRow.getCell("expense").numFmt = currencyFormat;
  totalBkuRow.getCell("balance").numFmt = currencyFormat;

  // Final Balance Row (TOTAL SALDO AKHIR)
  const finalBkuRow = bkuSheet.addRow({
    no: "",
    date: "",
    description: "TOTAL SALDO AKHIR",
    category: "",
    income: "",
    expense: "",
    balance: payload.summary.totalAllTimeBalance,
  });
  finalBkuRow.font = { bold: true, color: { argb: "FFFFFFFF" } };
  finalBkuRow.eachCell((cell) => {
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF012061" },
    };
  });
  finalBkuRow.getCell("balance").numFmt = currencyFormat;

  // ==========================================================
  // SHEET 3: PEMASUKAN KAS (Memakai rumus SUM)
  // ==========================================================
  const txSheet = workbook.addWorksheet("Pemasukan");
  txSheet.columns = [
    { header: "No", key: "no", width: 6 },
    { header: "Tanggal Bayar", key: "paid_at", width: 18 },
    { header: "NIM / NPM", key: "nim", width: 16 },
    { header: "Nama Mahasiswa", key: "full_name", width: 32 },
    { header: "Nominal (Rp)", key: "amount", width: 18 },
    { header: "Catatan", key: "note", width: 30 },
  ];

  styleHeaderRow(txSheet.getRow(1));

  const transactions = payload.summary.recentTransactions;
  transactions.forEach((tx, index) => {
    const row = txSheet.addRow({
      no: index + 1,
      paid_at: formatDateID(tx.paid_at),
      nim: tx.student?.nim || "-",
      full_name: tx.student?.full_name || "Mahasiswa",
      amount: tx.amount,
      note: tx.note || "-",
    });
    row.getCell("amount").numFmt = currencyFormat;
  });

  const lastTxRow = Math.max(2, transactions.length + 1);
  const totalTxRow = txSheet.addRow({
    no: "",
    paid_at: "",
    nim: "",
    full_name: "TOTAL PEMASUKAN PERIODE",
    amount:
      transactions.length > 0
        ? {
            formula: `SUM(E2:E${lastTxRow})`,
            result: payload.summary.totalIncomePeriod,
          }
        : 0,
    note: "",
  });
  totalTxRow.font = { bold: true };
  totalTxRow.getCell("amount").numFmt = currencyFormat;

  // ==========================================================
  // SHEET 4: PENGELUARAN KAS (Memakai rumus SUM)
  // ==========================================================
  const expSheet = workbook.addWorksheet("Pengeluaran");
  expSheet.columns = [
    { header: "No", key: "no", width: 6 },
    { header: "Tanggal", key: "spent_at", width: 18 },
    { header: "Kategori", key: "category", width: 22 },
    { header: "Keperluan / Keterangan", key: "description", width: 36 },
    { header: "Nominal (Rp)", key: "amount", width: 18 },
  ];

  styleHeaderRow(expSheet.getRow(1));

  const expenses = payload.expenses || [];
  expenses.forEach((exp, index) => {
    const row = expSheet.addRow({
      no: index + 1,
      spent_at: formatDateID(exp.spent_at),
      category: exp.category,
      description: exp.description,
      amount: exp.amount,
    });
    row.getCell("amount").numFmt = currencyFormat;
  });

  const lastExpRow = Math.max(2, expenses.length + 1);
  const totalExpRow = expSheet.addRow({
    no: "",
    spent_at: "",
    category: "",
    description: "TOTAL PENGELUARAN PERIODE",
    amount:
      expenses.length > 0
        ? {
            formula: `SUM(E2:E${lastExpRow})`,
            result: payload.summary.totalExpensePeriod,
          }
        : 0,
  });
  totalExpRow.font = { bold: true };
  totalExpRow.getCell("amount").numFmt = currencyFormat;

  // ==========================================================
  // SHEET 5: TUNGGAKAN (Memakai rumus SUM)
  // ==========================================================
  const arrearsSheet = workbook.addWorksheet("Tunggakan");
  arrearsSheet.columns = [
    { header: "No", key: "no", width: 6 },
    { header: "NIM / NPM", key: "nim", width: 16 },
    { header: "Nama Mahasiswa", key: "full_name", width: 32 },
    { header: "Total Wajib (Rp)", key: "required", width: 18 },
    { header: "Sudah Dibayar (Rp)", key: "paid", width: 18 },
    { header: "Minggu Menunggak", key: "weeks", width: 18 },
    { header: "Sisa Tunggakan (Rp)", key: "arrears", width: 20 },
  ];

  styleHeaderRow(arrearsSheet.getRow(1));

  payload.arrears.forEach((item, index) => {
    const row = arrearsSheet.addRow({
      no: index + 1,
      nim: item.student.nim,
      full_name: item.student.full_name,
      required: item.totalRequired,
      paid: item.totalPaid,
      weeks: `${item.unpaidWeeks} minggu`,
      arrears: item.arrearsAmount,
    });
    row.getCell("required").numFmt = currencyFormat;
    row.getCell("paid").numFmt = currencyFormat;
    row.getCell("arrears").numFmt = currencyFormat;
  });

  const lastArrearRow = Math.max(2, payload.arrears.length + 1);
  const totalArrearRow = arrearsSheet.addRow({
    no: "",
    nim: "",
    full_name: "TOTAL TUNGGAKAN",
    required: "",
    paid: "",
    weeks: "",
    arrears:
      payload.arrears.length > 0
        ? {
            formula: `SUM(G2:G${lastArrearRow})`,
            result: payload.summary.totalArrears,
          }
        : 0,
  });
  totalArrearRow.font = { bold: true };
  totalArrearRow.getCell("arrears").numFmt = currencyFormat;

  const arrayBuffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
}
