import {
  AlignmentType,
  Document,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import { buildUnifiedCashFlowRows, ReportPayload } from "./report-data";
import { formatRupiah } from "@/lib/utils/format";

function createCell(
  text: string,
  options?: {
    bold?: boolean;
    isHeader?: boolean;
    align?: (typeof AlignmentType)[keyof typeof AlignmentType];
    fillColor?: string;
    textColor?: string;
    columnSpan?: number;
    fontSize?: number;
  }
): TableCell {
  const {
    bold = false,
    isHeader = false,
    align = AlignmentType.LEFT,
    fillColor,
    textColor,
    columnSpan,
    fontSize = 18,
  } = options || {};

  const resolvedFill = fillColor || (isHeader ? "012061" : undefined);
  const resolvedTextColor = textColor || (isHeader ? "FFFFFF" : "0B1220");

  return new TableCell({
    columnSpan,
    shading: resolvedFill
      ? {
          fill: resolvedFill,
          type: ShadingType.CLEAR,
          color: "auto",
        }
      : undefined,
    children: [
      new Paragraph({
        alignment: align,
        children: [
          new TextRun({
            text,
            bold: bold || isHeader,
            size: fontSize,
            color: resolvedTextColor,
          }),
        ],
      }),
    ],
  });
}

export async function generateWordReport(
  payload: ReportPayload
): Promise<Buffer> {
  const cashFlowRows = buildUnifiedCashFlowRows(payload);

  // 1. Executive Summary Table (Matching Gambar 2: Pemasukan vs Pengeluaran -> Saldo Akhir)
  const execSummaryTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          createCell("PEMASUKAN KAS", {
            bold: true,
            align: AlignmentType.CENTER,
            fillColor: "F8FAFC",
            textColor: "012061",
            fontSize: 20,
          }),
          createCell("PENGELUARAN KAS", {
            bold: true,
            align: AlignmentType.CENTER,
            fillColor: "F8FAFC",
            textColor: "012061",
            fontSize: 20,
          }),
        ],
      }),
      new TableRow({
        children: [
          createCell(formatRupiah(payload.summary.totalIncomePeriod), {
            bold: true,
            align: AlignmentType.CENTER,
            textColor: "012061",
            fontSize: 24,
          }),
          createCell(formatRupiah(payload.summary.totalExpensePeriod), {
            bold: true,
            align: AlignmentType.CENTER,
            textColor: "42526B",
            fontSize: 24,
          }),
        ],
      }),
      new TableRow({
        children: [
          createCell(
            `TOTAL SALDO AKHIR: ${formatRupiah(payload.summary.totalAllTimeBalance)}`,
            {
              bold: true,
              align: AlignmentType.CENTER,
              fillColor: "012061",
              textColor: "FFFFFF",
              columnSpan: 2,
              fontSize: 22,
            }
          ),
        ],
      }),
    ],
  });

  // Metadata Table
  const metadataRows: TableRow[] = [
    new TableRow({
      children: [
        createCell("Institusi", { bold: true }),
        createCell("Digitech University"),
      ],
    }),
    new TableRow({
      children: [
        createCell("Nama Kelas", { bold: true }),
        createCell(payload.className),
      ],
    }),
    ...(payload.settings.initial_balance && payload.settings.initial_balance > 0
      ? [
          new TableRow({
            children: [
              createCell("Saldo Awal Kas Fisik", { bold: true }),
              createCell(
                `${formatRupiah(payload.settings.initial_balance)} (${payload.settings.initial_balance_note || "Kas Fisik"})`,
                { bold: true }
              ),
            ],
          }),
        ]
      : []),
    new TableRow({
      children: [
        createCell("Periode Laporan", { bold: true }),
        createCell(payload.summary.periodLabel),
      ],
    }),
    new TableRow({
      children: [
        createCell("Tanggal Cetak", { bold: true }),
        createCell(payload.printedAtLabel),
      ],
    }),
    new TableRow({
      children: [
        createCell("Status Mahasiswa Aktif", { bold: true }),
        createCell(
          `${payload.summary.lunasCount} Lunas / ${payload.summary.menunggakCount} Menunggak`
        ),
      ],
    }),
    new TableRow({
      children: [
        createCell("Total Tunggakan Kas Kelas", { bold: true }),
        createCell(formatRupiah(payload.summary.totalArrears), { bold: true }),
      ],
    }),
  ];

  // 2. Unified Cash Flow Table (Buku Kas Umum: Pemasukan & Pengeluaran)
  const unifiedHeader = new TableRow({
    children: [
      createCell("No", { isHeader: true, align: AlignmentType.CENTER }),
      createCell("Tanggal", { isHeader: true }),
      createCell("Keterangan / Transaksi", { isHeader: true }),
      createCell("Pemasukan (Rp)", {
        isHeader: true,
        align: AlignmentType.RIGHT,
      }),
      createCell("Pengeluaran (Rp)", {
        isHeader: true,
        align: AlignmentType.RIGHT,
      }),
      createCell("Saldo (Rp)", {
        isHeader: true,
        align: AlignmentType.RIGHT,
      }),
    ],
  });

  const unifiedDataRows =
    cashFlowRows.length > 0
      ? cashFlowRows.map(
          (item) =>
            new TableRow({
              children: [
                createCell(String(item.no), { align: AlignmentType.CENTER }),
                createCell(item.formattedDate),
                createCell(
                  item.categoryOrNote && item.categoryOrNote !== "-"
                    ? `${item.description} (${item.categoryOrNote})`
                    : item.description
                ),
                createCell(
                  item.incomeAmount > 0 ? formatRupiah(item.incomeAmount) : "-",
                  { align: AlignmentType.RIGHT }
                ),
                createCell(
                  item.expenseAmount > 0
                    ? formatRupiah(item.expenseAmount)
                    : "-",
                  { align: AlignmentType.RIGHT }
                ),
                createCell(formatRupiah(item.runningBalance), {
                  bold: true,
                  align: AlignmentType.RIGHT,
                }),
              ],
            })
        )
      : [
          new TableRow({
            children: [
              createCell("-", { align: AlignmentType.CENTER }),
              createCell("-"),
              createCell(
                "Tidak ada transaksi pemasukan maupun pengeluaran pada periode ini"
              ),
              createCell("Rp 0", { align: AlignmentType.RIGHT }),
              createCell("Rp 0", { align: AlignmentType.RIGHT }),
              createCell("Rp 0", { align: AlignmentType.RIGHT }),
            ],
          }),
        ];

  const totalWordIncome = cashFlowRows.reduce(
    (sum, r) => sum + r.incomeAmount,
    0
  );
  const totalWordExpense = cashFlowRows.reduce(
    (sum, r) => sum + r.expenseAmount,
    0
  );

  // Subtotal Row
  const subtotalRow = new TableRow({
    children: [
      createCell("SUBTOTAL MUTASI PERIODE", {
        bold: true,
        align: AlignmentType.RIGHT,
        columnSpan: 3,
        fillColor: "F1F5F9",
      }),
      createCell(formatRupiah(totalWordIncome), {
        bold: true,
        align: AlignmentType.RIGHT,
        fillColor: "F1F5F9",
      }),
      createCell(formatRupiah(totalWordExpense), {
        bold: true,
        align: AlignmentType.RIGHT,
        fillColor: "F1F5F9",
      }),
      createCell(formatRupiah(totalWordIncome - totalWordExpense), {
        bold: true,
        align: AlignmentType.RIGHT,
        fillColor: "F1F5F9",
      }),
    ],
  });

  // Total Saldo Akhir Highlight Row
  const totalSaldoAkhirRow = new TableRow({
    children: [
      createCell("TOTAL SALDO AKHIR", {
        bold: true,
        align: AlignmentType.RIGHT,
        columnSpan: 3,
        fillColor: "012061",
        textColor: "FFFFFF",
        fontSize: 20,
      }),
      createCell(formatRupiah(payload.summary.totalAllTimeBalance), {
        bold: true,
        align: AlignmentType.CENTER,
        columnSpan: 3,
        fillColor: "012061",
        textColor: "FFFFFF",
        fontSize: 20,
      }),
    ],
  });

  // 3. Tabel Tunggakan Mahasiswa
  const arrearHeader = new TableRow({
    children: [
      createCell("No", { isHeader: true, align: AlignmentType.CENTER }),
      createCell("NIM", { isHeader: true }),
      createCell("Nama Mahasiswa", { isHeader: true }),
      createCell("Minggu Menunggak", { isHeader: true }),
      createCell("Total Tunggakan", {
        isHeader: true,
        align: AlignmentType.RIGHT,
      }),
    ],
  });

  const arrearRows =
    payload.arrears.length > 0
      ? payload.arrears.map(
          (item, idx) =>
            new TableRow({
              children: [
                createCell(String(idx + 1), { align: AlignmentType.CENTER }),
                createCell(item.student.nim),
                createCell(item.student.full_name),
                createCell(`${item.unpaidWeeks} minggu`),
                createCell(formatRupiah(item.arrearsAmount), {
                  bold: true,
                  align: AlignmentType.RIGHT,
                }),
              ],
            })
        )
      : [
          new TableRow({
            children: [
              createCell("-", { align: AlignmentType.CENTER }),
              createCell("-"),
              createCell("Seluruh mahasiswa aktif sudah lunas"),
              createCell("0 minggu"),
              createCell("Rp 0", { align: AlignmentType.RIGHT }),
            ],
          }),
        ];

  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: "KAS KELAS DIGITECH UNIVERSITY",
                bold: true,
                size: 22,
                color: "012061",
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: payload.title,
                bold: true,
                size: 28,
                color: "0B1220",
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 240 },
            children: [
              new TextRun({
                text: `Periode: ${payload.summary.periodLabel} · Dicetak: ${payload.printedAtLabel}`,
                size: 18,
                color: "42526B",
              }),
            ],
          }),

          // 1. Ringkasan Arus Kas
          new Paragraph({
            spacing: { before: 180, after: 100 },
            children: [
              new TextRun({
                text: "1. Ringkasan Arus Kas",
                bold: true,
                size: 22,
                color: "012061",
              }),
            ],
          }),
          execSummaryTable,
          new Paragraph({
            spacing: { before: 120, after: 80 },
            children: [
              new TextRun({
                text: "Detail Informasi Kas",
                bold: true,
                size: 18,
                color: "42526B",
              }),
            ],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: metadataRows,
          }),

          // 2. Buku Kas Umum (Pemasukan & Pengeluaran)
          new Paragraph({
            spacing: { before: 260, after: 100 },
            children: [
              new TextRun({
                text: "2. Buku Kas Umum (Pemasukan & Pengeluaran Kas)",
                bold: true,
                size: 22,
                color: "012061",
              }),
            ],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              unifiedHeader,
              ...unifiedDataRows,
              subtotalRow,
              totalSaldoAkhirRow,
            ],
          }),

          // 3. Daftar Tunggakan Mahasiswa
          new Paragraph({
            spacing: { before: 260, after: 100 },
            children: [
              new TextRun({
                text: "3. Daftar Tunggakan Mahasiswa",
                bold: true,
                size: 22,
                color: "012061",
              }),
            ],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [arrearHeader, ...arrearRows],
          }),

          // Kolom Tanda Tangan Bendahara
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            spacing: { before: 500 },
            children: [
              new TextRun({
                text: `Mengetahui, ${payload.printedAtLabel}`,
                size: 18,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            spacing: { after: 700 },
            children: [
              new TextRun({
                text: `Bendahara ${payload.className}`,
                bold: true,
                size: 18,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            children: [
              new TextRun({
                text: "( ____________________________ )",
                bold: true,
                size: 18,
              }),
            ],
          }),
        ],
      },
    ],
  });

  return await Packer.toBuffer(doc);
}
