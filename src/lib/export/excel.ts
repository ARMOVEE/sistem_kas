import ExcelJS from "exceljs";
import { ReportPayload } from "./report-data";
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
  // SHEET 1: RINGKASAN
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
  summarySheet.addRow([
    "Iuran Mingguan",
    payload.settings.weekly_amount,
  ]).getCell(2).numFmt = currencyFormat;
  summarySheet.addRow([
    "Tanggal Mulai Kas",
    formatDateID(payload.settings.start_date),
  ]);
  summarySheet.addRow([]);

  const rIncome = summarySheet.addRow([
    "Total Pemasukan Periode",
    payload.summary.totalIncomePeriod,
  ]);
  rIncome.getCell(1).font = { bold: true };
  rIncome.getCell(2).numFmt = currencyFormat;
  rIncome.getCell(2).font = { bold: true };

  const rAllTime = summarySheet.addRow([
    "Total Kas Keseluruhan",
    payload.summary.totalAllTimeIncome,
  ]);
  rAllTime.getCell(2).numFmt = currencyFormat;

  summarySheet.addRow([
    "Jumlah Transaksi Periode",
    payload.summary.transactionCountPeriod,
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
    "Total Tunggakan Saat Ini",
    payload.summary.totalArrears,
  ]);
  rArrears.getCell(1).font = { bold: true };
  rArrears.getCell(2).numFmt = currencyFormat;
  rArrears.getCell(2).font = { bold: true };

  // ==========================================================
  // SHEET 2: TRANSAKSI (Memakai rumus SUM sesuai PRD 6.7)
  // ==========================================================
  const txSheet = workbook.addWorksheet("Transaksi");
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
  // SHEET 3: TUNGGAKAN (Memakai rumus SUM sesuai PRD 6.7)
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
