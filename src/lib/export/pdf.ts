import PdfPrinter from "pdfmake";
import type { TableCell, TDocumentDefinitions } from "pdfmake/interfaces";
import { buildUnifiedCashFlowRows, ReportPayload } from "./report-data";
import { formatDateID, formatRupiah } from "@/lib/utils/format";

const STANDARD_FONTS = {
  Helvetica: {
    normal: "Helvetica",
    bold: "Helvetica-Bold",
    italics: "Helvetica-Oblique",
    bolditalics: "Helvetica-BoldOblique",
  },
};

export async function generatePdfReport(
  payload: ReportPayload
): Promise<Buffer> {
  const printer = new PdfPrinter(STANDARD_FONTS);
  const cashFlowRows = buildUnifiedCashFlowRows(payload);

  const totalPdfIncome = cashFlowRows.reduce(
    (sum, r) => sum + r.incomeAmount,
    0
  );
  const totalPdfExpense = cashFlowRows.reduce(
    (sum, r) => sum + r.expenseAmount,
    0
  );

  // 1. Unified Cash Flow Table Body (Buku Kas Umum: Pemasukan & Pengeluaran)
  const unifiedBody: TableCell[][] = [
    [
      {
        text: "No",
        bold: true,
        color: "#FFFFFF",
        fillColor: "#012061",
        alignment: "center",
      },
      { text: "Tanggal", bold: true, color: "#FFFFFF", fillColor: "#012061" },
      {
        text: "Keterangan / Transaksi",
        bold: true,
        color: "#FFFFFF",
        fillColor: "#012061",
      },
      {
        text: "Pemasukan (Rp)",
        bold: true,
        color: "#FFFFFF",
        fillColor: "#012061",
        alignment: "right",
      },
      {
        text: "Pengeluaran (Rp)",
        bold: true,
        color: "#FFFFFF",
        fillColor: "#012061",
        alignment: "right",
      },
      {
        text: "Saldo (Rp)",
        bold: true,
        color: "#FFFFFF",
        fillColor: "#012061",
        alignment: "right",
      },
    ],
    ...(cashFlowRows.length > 0
      ? cashFlowRows.map((item) => [
          { text: String(item.no), alignment: "center" as const },
          { text: item.formattedDate },
          {
            text:
              item.categoryOrNote && item.categoryOrNote !== "-"
                ? `${item.description} (${item.categoryOrNote})`
                : item.description,
          },
          {
            text:
              item.incomeAmount > 0 ? formatRupiah(item.incomeAmount) : "-",
            alignment: "right" as const,
          },
          {
            text:
              item.expenseAmount > 0 ? formatRupiah(item.expenseAmount) : "-",
            alignment: "right" as const,
          },
          {
            text: formatRupiah(item.runningBalance),
            bold: true,
            alignment: "right" as const,
          },
        ])
      : [
          [
            { text: "-", alignment: "center" as const },
            { text: "-" },
            {
              text: "Tidak ada transaksi pemasukan maupun pengeluaran pada periode ini",
            },
            { text: "Rp 0", alignment: "right" as const },
            { text: "Rp 0", alignment: "right" as const },
            { text: "Rp 0", alignment: "right" as const },
          ],
        ]),
    // Subtotal Row
    [
      {
        text: "SUBTOTAL MUTASI PERIODE",
        bold: true,
        alignment: "right",
        colSpan: 3,
        fillColor: "#F1F5F9",
      },
      {},
      {},
      {
        text: formatRupiah(totalPdfIncome),
        bold: true,
        alignment: "right",
        fillColor: "#F1F5F9",
      },
      {
        text: formatRupiah(totalPdfExpense),
        bold: true,
        alignment: "right",
        fillColor: "#F1F5F9",
      },
      {
        text: formatRupiah(totalPdfIncome - totalPdfExpense),
        bold: true,
        alignment: "right",
        fillColor: "#F1F5F9",
      },
    ],
    // Total Saldo Akhir Row (Prominent Highlight matching Gambar 2)
    [
      {
        text: "TOTAL SALDO AKHIR",
        bold: true,
        color: "#FFFFFF",
        alignment: "right",
        colSpan: 3,
        fillColor: "#012061",
      },
      {},
      {},
      {
        text: formatRupiah(payload.summary.totalAllTimeBalance),
        bold: true,
        fontSize: 10,
        color: "#FFFFFF",
        alignment: "center",
        colSpan: 3,
        fillColor: "#012061",
      },
      {},
      {},
    ],
  ];

  // 2. Tabel Tunggakan Mahasiswa
  const arrearBody: TableCell[][] = [
    [
      {
        text: "No",
        bold: true,
        color: "#FFFFFF",
        fillColor: "#012061",
        alignment: "center",
      },
      { text: "NIM", bold: true, color: "#FFFFFF", fillColor: "#012061" },
      {
        text: "Nama Mahasiswa",
        bold: true,
        color: "#FFFFFF",
        fillColor: "#012061",
      },
      {
        text: "Minggu Menunggak",
        bold: true,
        color: "#FFFFFF",
        fillColor: "#012061",
      },
      {
        text: "Total Tunggakan",
        bold: true,
        color: "#FFFFFF",
        fillColor: "#012061",
        alignment: "right",
      },
    ],
    ...(payload.arrears.length > 0
      ? payload.arrears.map((item, idx) => [
          { text: String(idx + 1), alignment: "center" as const },
          { text: item.student.nim },
          { text: item.student.full_name },
          { text: `${item.unpaidWeeks} minggu` },
          {
            text: formatRupiah(item.arrearsAmount),
            alignment: "right" as const,
          },
        ])
      : [
          [
            { text: "-", alignment: "center" as const },
            { text: "-" },
            { text: "Seluruh mahasiswa aktif lunas" },
            { text: "0 minggu" },
            { text: "Rp 0", alignment: "right" as const },
          ],
        ]),
  ];

  const docDefinition: TDocumentDefinitions = {
    defaultStyle: {
      font: "Helvetica",
      fontSize: 9,
      color: "#0B1220",
    },
    pageMargins: [36, 36, 36, 36],
    content: [
      {
        text: "KAS KELAS DIGITECH UNIVERSITY",
        fontSize: 10,
        bold: true,
        color: "#012061",
        alignment: "center",
      },
      {
        text: payload.title,
        fontSize: 14,
        bold: true,
        alignment: "center",
        margin: [0, 2, 0, 0],
      },
      {
        text: `Periode: ${payload.summary.periodLabel} · Tanggal Cetak: ${payload.printedAtLabel}`,
        fontSize: 9,
        color: "#42526B",
        alignment: "center",
        margin: [0, 4, 0, 14],
      },
      {
        text: "1. Ringkasan Arus Kas",
        fontSize: 11,
        bold: true,
        color: "#012061",
        margin: [0, 0, 0, 6],
      },
      // Executive Summary Box (Pemasukan vs Pengeluaran -> Saldo Akhir) matching Gambar 2
      {
        table: {
          widths: ["50%", "50%"],
          body: [
            [
              {
                text: "PEMASUKAN KAS",
                bold: true,
                color: "#012061",
                alignment: "center",
                fillColor: "#F8FAFC",
              },
              {
                text: "PENGELUARAN KAS",
                bold: true,
                color: "#012061",
                alignment: "center",
                fillColor: "#F8FAFC",
              },
            ],
            [
              {
                text: formatRupiah(payload.summary.totalIncomePeriod),
                bold: true,
                fontSize: 12,
                color: "#012061",
                alignment: "center",
                margin: [0, 4, 0, 4],
              },
              {
                text: formatRupiah(payload.summary.totalExpensePeriod),
                bold: true,
                fontSize: 12,
                color: "#42526B",
                alignment: "center",
                margin: [0, 4, 0, 4],
              },
            ],
            [
              {
                text: `TOTAL SALDO AKHIR: ${formatRupiah(payload.summary.totalAllTimeBalance)}`,
                bold: true,
                fontSize: 11,
                color: "#FFFFFF",
                alignment: "center",
                fillColor: "#012061",
                colSpan: 2,
                margin: [0, 5, 0, 5],
              },
              {},
            ],
          ],
        },
        margin: [0, 0, 0, 10],
      },
      // Metadata Details Table
      {
        table: {
          widths: ["45%", "55%"],
          body: [
            [{ text: "Institusi" }, { text: "Digitech University" }],
            [{ text: "Nama Kelas" }, { text: payload.className }],
            ...(payload.settings.initial_balance && payload.settings.initial_balance > 0
              ? [
                  [
                    { text: "Saldo Awal Kas Fisik" },
                    {
                      text: `${formatRupiah(payload.settings.initial_balance)} (${payload.settings.initial_balance_note || "Kas Fisik"})`,
                      bold: true,
                    },
                  ],
                ]
              : []),
            [{ text: "Periode Rekap" }, { text: payload.summary.periodLabel }],
            [
              { text: "Status Mahasiswa Aktif" },
              {
                text: `${payload.summary.lunasCount} Lunas / ${payload.summary.menunggakCount} Menunggak`,
              },
            ],
            [
              { text: "Total Tunggakan Kas Kelas" },
              { text: formatRupiah(payload.summary.totalArrears), bold: true },
            ],
          ],
        },
        margin: [0, 0, 0, 16],
      },
      {
        text: "2. Buku Kas Umum (Pemasukan & Pengeluaran Kas)",
        fontSize: 11,
        bold: true,
        color: "#012061",
        margin: [0, 0, 0, 6],
      },
      {
        table: {
          headerRows: 1,
          widths: [20, 68, "*", 72, 72, 72],
          body: unifiedBody,
        },
        margin: [0, 0, 0, 16],
      },
      {
        text: "3. Daftar Tunggakan Mahasiswa",
        fontSize: 11,
        bold: true,
        color: "#012061",
        margin: [0, 0, 0, 6],
      },
      {
        table: {
          headerRows: 1,
          widths: [24, 75, "*", 95, 95],
          body: arrearBody,
        },
        margin: [0, 0, 0, 24],
      },
      {
        text: `Mengetahui, ${payload.printedAtLabel}\nBendahara ${payload.className}\n\n\n\n( ____________________________ )`,
        alignment: "right",
        margin: [0, 10, 0, 0],
      },
    ],
  };

  return await new Promise<Buffer>((resolve, reject) => {
    try {
      const pdfDoc = printer.createPdfKitDocument(docDefinition);
      const chunks: Buffer[] = [];
      pdfDoc.on("data", (chunk: Buffer) => chunks.push(chunk));
      pdfDoc.on("end", () => resolve(Buffer.concat(chunks)));
      pdfDoc.on("error", (err: Error) => reject(err));
      pdfDoc.end();
    } catch (err) {
      reject(err);
    }
  });
}
