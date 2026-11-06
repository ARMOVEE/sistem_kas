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
import { ReportPayload } from "./report-data";
import { formatDateID, formatRupiah } from "@/lib/utils/format";

function createCell(text: string, bold = false, isHeader = false): TableCell {
  return new TableCell({
    shading: isHeader
      ? {
          fill: "012061",
          type: ShadingType.CLEAR,
          color: "auto",
        }
      : undefined,
    children: [
      new Paragraph({
        children: [
          new TextRun({
            text,
            bold: bold || isHeader,
            size: 20,
            color: isHeader ? "FFFFFF" : "0B1220",
          }),
        ],
      }),
    ],
  });
}

export async function generateWordReport(
  payload: ReportPayload
): Promise<Buffer> {
  // 1. Tabel Ringkasan Arus Kas
  const summaryRows: TableRow[] = [
    new TableRow({
      children: [
        createCell("Institusi", true),
        createCell("Digitech University"),
      ],
    }),
    new TableRow({
      children: [createCell("Nama Kelas", true), createCell(payload.className)],
    }),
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
        createCell("Total Pemasukan Kas Periode", true),
        createCell(formatRupiah(payload.summary.totalIncomePeriod), true),
      ],
    }),
    new TableRow({
      children: [
        createCell("Total Pengeluaran Kas Periode", true),
        createCell(formatRupiah(payload.summary.totalExpensePeriod), true),
      ],
    }),
    new TableRow({
      children: [
        createCell("Surplus / Defisit Periode (Net)", true),
        createCell(formatRupiah(payload.summary.netBalancePeriod), true),
      ],
    }),
    new TableRow({
      children: [
        createCell("SALDO KAS BERSIH SAAT INI", true),
        createCell(formatRupiah(payload.summary.totalAllTimeBalance), true),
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
        createCell("Total Tunggakan Kas Kelas", true),
        createCell(formatRupiah(payload.summary.totalArrears), true),
      ],
    }),
  ];

  // 2. Tabel Pemasukan
  const txHeader = new TableRow({
    children: [
      createCell("No", true, true),
      createCell("Tanggal", true, true),
      createCell("NIM", true, true),
      createCell("Nama Mahasiswa", true, true),
      createCell("Nominal", true, true),
      createCell("Catatan", true, true),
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
              createCell("Tidak ada transaksi pemasukan pada periode ini"),
              createCell("-"),
              createCell("-"),
              createCell("Rp 0"),
              createCell("-"),
            ],
          }),
        ];

  // 3. Tabel Pengeluaran
  const expHeader = new TableRow({
    children: [
      createCell("No", true, true),
      createCell("Tanggal", true, true),
      createCell("Kategori", true, true),
      createCell("Keperluan / Keterangan", true, true),
      createCell("Nominal", true, true),
    ],
  });

  const expRows =
    payload.expenses && payload.expenses.length > 0
      ? payload.expenses.map(
          (exp, idx) =>
            new TableRow({
              children: [
                createCell(String(idx + 1)),
                createCell(formatDateID(exp.spent_at)),
                createCell(exp.category),
                createCell(exp.description),
                createCell(formatRupiah(exp.amount)),
              ],
            })
        )
      : [
          new TableRow({
            children: [
              createCell("-"),
              createCell("Tidak ada pengeluaran pada periode ini"),
              createCell("-"),
              createCell("-"),
              createCell("Rp 0"),
            ],
          }),
        ];

  // 4. Tabel Tunggakan
  const arrearHeader = new TableRow({
    children: [
      createCell("No", true, true),
      createCell("NIM", true, true),
      createCell("Nama Mahasiswa", true, true),
      createCell("Minggu Belum Bayar", true, true),
      createCell("Total Tunggakan", true, true),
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
            spacing: { after: 300 },
            children: [
              new TextRun({
                text: `Periode: ${payload.summary.periodLabel} · Dicetak: ${payload.printedAtLabel}`,
                size: 20,
                color: "42526B",
              }),
            ],
          }),

          new Paragraph({
            spacing: { before: 200, after: 120 },
            children: [
              new TextRun({
                text: "1. Ringkasan Arus Kas",
                bold: true,
                size: 24,
                color: "012061",
              }),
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
                text: "2. Daftar Transaksi Pemasukan Kas",
                bold: true,
                size: 24,
                color: "012061",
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
                text: "3. Daftar Pengeluaran Kas",
                bold: true,
                size: 24,
                color: "012061",
              }),
            ],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [expHeader, ...expRows],
          }),

          new Paragraph({
            spacing: { before: 300, after: 120 },
            children: [
              new TextRun({
                text: "4. Daftar Tunggakan Mahasiswa",
                bold: true,
                size: 24,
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
