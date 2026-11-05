import {
  AlignmentType,
  BorderStyle,
  Document,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import { ReportPayload } from "./report-data";
import { formatDateID, formatRupiah } from "@/lib/utils/format";

function createCell(text: string, bold = false): TableCell {
  return new TableCell({
    children: [
      new Paragraph({
        children: [new TextRun({ text, bold, size: 20 })],
      }),
    ],
  });
}

export async function generateWordReport(
  payload: ReportPayload
): Promise<Buffer> {
  // Tabel Ringkasan
  const summaryRows: TableRow[] = [
    new TableRow({
      children: [
        createCell("Periode Laporan", true),
        createCell(payload.summary.periodLabel),
      ],
    }),
    new TableRow({
      children: [
        createCell("Tanggal Cetak", true),
        createCell(payload.printedAtLabel),
      ],
    }),
    new TableRow({
      children: [
        createCell("Total Pemasukan Periode", true),
        createCell(formatRupiah(payload.summary.totalIncomePeriod), true),
      ],
    }),
    new TableRow({
      children: [
        createCell("Jumlah Transaksi Periode", true),
        createCell(`${payload.summary.transactionCountPeriod} transaksi`),
      ],
    }),
    new TableRow({
      children: [
        createCell("Mahasiswa Lunas / Menunggak", true),
        createCell(
          `${payload.summary.lunasCount} Lunas / ${payload.summary.menunggakCount} Menunggak`
        ),
      ],
    }),
    new TableRow({
      children: [
        createCell("Total Tunggakan Kelas", true),
        createCell(formatRupiah(payload.summary.totalArrears), true),
      ],
    }),
  ];

  // Tabel Transaksi
  const txHeader = new TableRow({
    children: [
      createCell("No", true),
      createCell("Tanggal", true),
      createCell("NIM", true),
      createCell("Nama Mahasiswa", true),
      createCell("Nominal", true),
      createCell("Catatan", true),
    ],
  });

  const txRows =
    payload.summary.recentTransactions.length > 0
      ? payload.summary.recentTransactions.map(
          (tx, idx) =>
            new TableRow({
              children: [
                createCell(String(idx + 1)),
                createCell(formatDateID(tx.paid_at)),
                createCell(tx.student?.nim || "-"),
                createCell(tx.student?.full_name || "Mahasiswa"),
                createCell(formatRupiah(tx.amount)),
                createCell(tx.note || "-"),
              ],
            })
        )
      : [
          new TableRow({
            children: [
              createCell("-"),
              createCell("Tidak ada transaksi pada periode ini"),
              createCell("-"),
              createCell("-"),
              createCell("Rp 0"),
              createCell("-"),
            ],
          }),
        ];

  // Tabel Tunggakan
  const arrearHeader = new TableRow({
    children: [
      createCell("No", true),
      createCell("NIM", true),
      createCell("Nama Mahasiswa", true),
      createCell("Minggu Belum Bayar", true),
      createCell("Total Tunggakan", true),
    ],
  });

  const arrearRows =
    payload.arrears.length > 0
      ? payload.arrears.map(
          (item, idx) =>
            new TableRow({
              children: [
                createCell(String(idx + 1)),
                createCell(item.student.nim),
                createCell(item.student.full_name),
                createCell(`${item.unpaidWeeks} minggu`),
                createCell(formatRupiah(item.arrearsAmount)),
              ],
            })
        )
      : [
          new TableRow({
            children: [
              createCell("-"),
              createCell("-"),
              createCell("Seluruh mahasiswa aktif sudah lunas"),
              createCell("0 minggu"),
              createCell("Rp 0"),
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
                text: payload.title,
                bold: true,
                size: 28,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 300 },
            children: [
              new TextRun({
                text: `Periode: ${payload.summary.periodLabel} · Dicetak: ${payload.printedAtLabel}`,
                size: 20,
              }),
            ],
          }),

          new Paragraph({
            spacing: { before: 200, after: 120 },
            children: [
              new TextRun({ text: "1. Ringkasan Rekapitulasi", bold: true, size: 24 }),
            ],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: summaryRows,
          }),

          new Paragraph({
            spacing: { before: 300, after: 120 },
            children: [
              new TextRun({
                text: "2. Daftar Transaksi Pemasukan",
                bold: true,
                size: 24,
              }),
            ],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [txHeader, ...txRows],
          }),

          new Paragraph({
            spacing: { before: 300, after: 120 },
            children: [
              new TextRun({
                text: "3. Daftar Tunggakan Mahasiswa",
                bold: true,
                size: 24,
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
            spacing: { before: 600 },
            children: [
              new TextRun({
                text: `Mengetahui, ${payload.printedAtLabel}`,
                size: 20,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            spacing: { after: 800 },
            children: [
              new TextRun({
                text: `Bendahara ${payload.className}`,
                bold: true,
                size: 20,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            borders: {
              bottom: { style: BorderStyle.NONE, size: 0, color: "auto" },
            },
            children: [
              new TextRun({
                text: "( ____________________________ )",
                bold: true,
                size: 20,
              }),
            ],
          }),
        ],
      },
    ],
  });

  return await Packer.toBuffer(doc);
}
