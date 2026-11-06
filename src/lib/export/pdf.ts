import PdfPrinter from "pdfmake";
import type { TDocumentDefinitions } from "pdfmake/interfaces";
import { ReportPayload } from "./report-data";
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

  // 1. Tabel Pemasukan
  const txBody = [
    [
      { text: "No", bold: true, color: "#FFFFFF", fillColor: "#012061" },
      { text: "Tanggal", bold: true, color: "#FFFFFF", fillColor: "#012061" },
      { text: "NIM", bold: true, color: "#FFFFFF", fillColor: "#012061" },
      {
        text: "Nama Mahasiswa",
        bold: true,
        color: "#FFFFFF",
        fillColor: "#012061",
      },
      { text: "Nominal", bold: true, color: "#FFFFFF", fillColor: "#012061" },
      { text: "Catatan", bold: true, color: "#FFFFFF", fillColor: "#012061" },
    ],
    ...(payload.summary.recentTransactions.length > 0
      ? payload.summary.recentTransactions.map((tx, idx) => [
          String(idx + 1),
          formatDateID(tx.paid_at),
          tx.student?.nim || "-",
          tx.student?.full_name || "Mahasiswa",
          formatRupiah(tx.amount),
          tx.note || "-",
        ])
      : [
          [
            "-",
            "Tidak ada transaksi pemasukan pada periode ini",
            "-",
            "-",
            "Rp 0",
            "-",
          ],
        ]),
  ];

  // 2. Tabel Pengeluaran
  const expBody = [
    [
      { text: "No", bold: true, color: "#FFFFFF", fillColor: "#012061" },
      { text: "Tanggal", bold: true, color: "#FFFFFF", fillColor: "#012061" },
      { text: "Kategori", bold: true, color: "#FFFFFF", fillColor: "#012061" },
      {
        text: "Keperluan / Keterangan",
        bold: true,
        color: "#FFFFFF",
        fillColor: "#012061",
      },
      { text: "Nominal", bold: true, color: "#FFFFFF", fillColor: "#012061" },
    ],
    ...(payload.expenses && payload.expenses.length > 0
      ? payload.expenses.map((exp, idx) => [
          String(idx + 1),
          formatDateID(exp.spent_at),
          exp.category,
          exp.description,
          formatRupiah(exp.amount),
        ])
      : [
          [
            "-",
            "Tidak ada pengeluaran pada periode ini",
            "-",
            "-",
            "Rp 0",
          ],
        ]),
  ];

  // 3. Tabel Tunggakan
  const arrearBody = [
    [
      { text: "No", bold: true, color: "#FFFFFF", fillColor: "#012061" },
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
      },
    ],
    ...(payload.arrears.length > 0
      ? payload.arrears.map((item, idx) => [
          String(idx + 1),
          item.student.nim,
          item.student.full_name,
          `${item.unpaidWeeks} minggu`,
          formatRupiah(item.arrearsAmount),
        ])
      : [["-", "-", "Seluruh mahasiswa aktif lunas", "0 minggu", "Rp 0"]]),
  ];

  const docDefinition: TDocumentDefinitions = {
    defaultStyle: {
      font: "Helvetica",
      fontSize: 9,
      color: "#0B1220",
    },
    pageMargins: [40, 40, 40, 40],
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
        fontSize: 10,
        color: "#42526B",
        alignment: "center",
        margin: [0, 4, 0, 16],
      },
      {
        text: "1. Ringkasan Arus Kas",
        fontSize: 11,
        bold: true,
        color: "#012061",
        margin: [0, 0, 0, 6],
      },
      {
        table: {
          widths: ["45%", "55%"],
          body: [
            ["Institusi", "Digitech University"],
            ["Nama Kelas", payload.className],
            ["Periode Rekap", payload.summary.periodLabel],
            [
              "Total Pemasukan Kas Periode",
              {
                text: formatRupiah(payload.summary.totalIncomePeriod),
                bold: true,
              },
            ],
            [
              "Total Pengeluaran Kas Periode",
              {
                text: formatRupiah(payload.summary.totalExpensePeriod),
                bold: true,
              },
            ],
            [
              "Surplus / Defisit Periode (Net)",
              {
                text: formatRupiah(payload.summary.netBalancePeriod),
                bold: true,
              },
            ],
            [
              "SALDO KAS BERSIH SAAT INI",
              {
                text: formatRupiah(payload.summary.totalAllTimeBalance),
                bold: true,
              },
            ],
            [
              "Status Mahasiswa Aktif",
              `${payload.summary.lunasCount} Lunas / ${payload.summary.menunggakCount} Menunggak`,
            ],
            [
              "Total Tunggakan Saat Ini",
              { text: formatRupiah(payload.summary.totalArrears), bold: true },
            ],
          ],
        },
        margin: [0, 0, 0, 16],
      },
      {
        text: "2. Daftar Transaksi Pemasukan Kas",
        fontSize: 11,
        bold: true,
        color: "#012061",
        margin: [0, 0, 0, 6],
      },
      {
        table: {
          headerRows: 1,
          widths: [24, 75, 65, "*", 75, 90],
          body: txBody,
        },
        margin: [0, 0, 0, 16],
      },
      {
        text: "3. Daftar Pengeluaran Kas",
        fontSize: 11,
        bold: true,
        color: "#012061",
        margin: [0, 0, 0, 6],
      },
      {
        table: {
          headerRows: 1,
          widths: [24, 75, 80, "*", 85],
          body: expBody,
        },
        margin: [0, 0, 0, 16],
      },
      {
        text: "4. Daftar Tunggakan Mahasiswa",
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
        margin: [0, 0, 0, 28],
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
