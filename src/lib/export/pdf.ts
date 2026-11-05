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

  const txBody = [
    [
      { text: "No", bold: true },
      { text: "Tanggal", bold: true },
      { text: "NIM", bold: true },
      { text: "Nama Mahasiswa", bold: true },
      { text: "Nominal", bold: true },
      { text: "Catatan", bold: true },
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
            "Tidak ada transaksi pada periode ini",
            "-",
            "-",
            "Rp 0",
            "-",
          ],
        ]),
  ];

  const arrearBody = [
    [
      { text: "No", bold: true },
      { text: "NIM", bold: true },
      { text: "Nama Mahasiswa", bold: true },
      { text: "Minggu Menunggak", bold: true },
      { text: "Total Tunggakan", bold: true },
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
    },
    pageMargins: [40, 40, 40, 40],
    content: [
      {
        text: payload.title,
        fontSize: 14,
        bold: true,
        alignment: "center",
      },
      {
        text: `Periode: ${payload.summary.periodLabel} · Tanggal Cetak: ${payload.printedAtLabel}`,
        fontSize: 10,
        alignment: "center",
        margin: [0, 4, 0, 16],
      },
      {
        text: "1. Ringkasan Rekapitulasi",
        fontSize: 11,
        bold: true,
        margin: [0, 0, 0, 6],
      },
      {
        table: {
          widths: ["45%", "55%"],
          body: [
            ["Nama Kelas", payload.className],
            ["Periode Rekap", payload.summary.periodLabel],
            [
              "Total Pemasukan Periode",
              { text: formatRupiah(payload.summary.totalIncomePeriod), bold: true },
            ],
            [
              "Jumlah Transaksi Periode",
              `${payload.summary.transactionCountPeriod} transaksi`,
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
        text: "2. Daftar Transaksi Pemasukan",
        fontSize: 11,
        bold: true,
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
        text: "3. Daftar Tunggakan Mahasiswa",
        fontSize: 11,
        bold: true,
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

