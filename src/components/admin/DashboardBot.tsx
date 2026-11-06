"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrearItem, DashboardSummary, KasSettings, Payment, Student } from "@/types";
import { formatDateID, formatRupiah } from "@/lib/utils/format";
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  MessageSquare,
  RotateCcw,
  Send,
  Sparkles,
  TrendingUp,
  Wallet,
  X,
} from "lucide-react";

interface DashboardBotProps {
  summary: DashboardSummary;
  arrearsList: ArrearItem[];
  settings: KasSettings;
  students: Student[];
  payments: Payment[];
}

interface ChatMessage {
  id: string;
  sender: "bot" | "user";
  text: string;
  timestamp: string;
  quickActions?: { label: string; href?: string; prompt?: string }[];
  highlight?: {
    type: "stats" | "warning" | "success" | "info";
    data?: { label: string; value: string }[];
  };
}

const QUICK_PROMPTS = [
  "Ringkas kondisi kas",
  "Berapa sisa saldo kas?",
  "Pengeluaran kas bulan ini",
  "Siapa yang menunggak?",
  "Tunggakan lebih dari 3 minggu",
  "Saran untuk bendahara",
];

function getTimeString(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(
    now.getMinutes()
  ).padStart(2, "0")}`;
}

export function DashboardBot({
  summary,
  arrearsList,
  settings,
  students,
  payments,
}: DashboardBotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const initialBotMessage: ChatMessage = useMemo(
    () => ({
      id: "msg-welcome",
      sender: "bot",
      text: `Halo Bendahara ${settings.class_name}! Saya asisten khusus dashboard kas kelas. Anda bisa menanyakan ringkasan keuangan, daftar mahasiswa menunggak, cek status mahasiswa tertentu, atau rekomendasi pembukuan.`,
      timestamp: getTimeString(),
      quickActions: [
        { label: "Ringkas kondisi kas", prompt: "Ringkas kondisi kas" },
        { label: "Saldo kas bersih", prompt: "Berapa sisa saldo kas?" },
        { label: "Pengeluaran kas", prompt: "Pengeluaran kas bulan ini" },
        { label: "Daftar tunggakan", prompt: "Siapa yang menunggak?" },
      ],
    }),
    [settings.class_name]
  );

  const [messages, setMessages] = useState<ChatMessage[]>([initialBotMessage]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        inputRef.current?.focus();
      }, 150);
    }
  }, [isOpen, messages]);

  function handleResetChat() {
    setMessages([
      {
        ...initialBotMessage,
        id: `msg-welcome-${Date.now()}`,
        timestamp: getTimeString(),
      },
    ]);
  }

  function generateAnswer(query: string): ChatMessage {
    const q = query.trim().toLowerCase();
    const ts = getTimeString();
    const id = `msg-bot-${Date.now()}`;

    // 1. Ringkasan kondisi kas
    if (
      q.includes("ringkas") ||
      q.includes("summary") ||
      q.includes("kondisi") ||
      q.includes("ikhtisar") ||
      q.includes("rekap")
    ) {
      const lunasPct =
        summary.activeStudentCount > 0
          ? Math.round((summary.lunasCount / summary.activeStudentCount) * 100)
          : 0;

      return {
        id,
        sender: "bot",
        text: `Berikut ikhtisar kondisi kas ${settings.class_name} saat ini:\n\n` +
          `• Saldo kas bersih: ${formatRupiah(summary.totalAllTimeBalance)}\n` +
          `• Total pemasukan: ${formatRupiah(summary.totalAllTimeIncome)} (periode ini: ${formatRupiah(summary.totalIncomePeriod)})\n` +
          `• Total pengeluaran: ${formatRupiah(summary.totalAllTimeExpense)} (periode ini: ${formatRupiah(summary.totalExpensePeriod)})\n` +
          `• Mahasiswa lunas: ${summary.lunasCount} orang (${lunasPct}% dari ${summary.activeStudentCount} aktif)\n` +
          `• Mahasiswa menunggak: ${summary.menunggakCount} orang (total tunggakan ${formatRupiah(summary.totalArrears)})`,
        timestamp: ts,
        highlight: {
          type: "stats",
          data: [
            { label: "Saldo Bersih", value: formatRupiah(summary.totalAllTimeBalance) },
            { label: "Pemasukan", value: formatRupiah(summary.totalAllTimeIncome) },
            { label: "Pengeluaran", value: formatRupiah(summary.totalAllTimeExpense) },
            { label: "Tunggakan", value: formatRupiah(summary.totalArrears) },
          ],
        },
        quickActions: [
          { label: "Kelola Pengeluaran", href: "/admin/expenses" },
          { label: "Lihat Daftar Tunggakan", href: "/admin/arrears" },
          { label: "Catat Pembayaran Baru", href: "/admin/payments" },
        ],
      };
    }

    // 2. Total kas / saldo kas
    if (
      q.includes("total kas") ||
      q.includes("saldo") ||
      q.includes("uang kas") ||
      q.includes("terkumpul")
    ) {
      return {
        id,
        sender: "bot",
        text: `Rincian saldo kas ${settings.class_name} saat ini:\n\n` +
          `• Total pemasukan kas: ${formatRupiah(summary.totalAllTimeIncome)}\n` +
          `• Total pengeluaran kas: ${formatRupiah(summary.totalAllTimeExpense)}\n` +
          `• Sisa saldo kas bersih: ${formatRupiah(summary.totalAllTimeBalance)}\n\n` +
          `Pada periode ${summary.periodLabel}, pemasukan tercatat ${formatRupiah(
            summary.totalIncomePeriod
          )} dan pengeluaran ${formatRupiah(summary.totalExpensePeriod)}.`,
        timestamp: ts,
        highlight: {
          type: "success",
          data: [
            { label: "Saldo Bersih", value: formatRupiah(summary.totalAllTimeBalance) },
            { label: "Total Masuk", value: formatRupiah(summary.totalAllTimeIncome) },
            { label: "Total Keluar", value: formatRupiah(summary.totalAllTimeExpense) },
          ],
        },
        quickActions: [
          { label: "Kelola Pengeluaran", href: "/admin/expenses" },
          { label: "Lihat Semua Pembayaran", href: "/admin/payments" },
        ],
      };
    }

    // 2b. Pengeluaran kas
    if (
      q.includes("pengeluaran") ||
      q.includes("biaya") ||
      q.includes("belanja") ||
      q.includes("keluar")
    ) {
      return {
        id,
        sender: "bot",
        text: `Data pengeluaran kas ${settings.class_name}:\n\n` +
          `• Pengeluaran periode ${summary.periodLabel}: ${formatRupiah(summary.totalExpensePeriod)} (${summary.expenseCountPeriod} transaksi)\n` +
          `• Total seluruh pengeluaran: ${formatRupiah(summary.totalAllTimeExpense)}\n` +
          `• Saldo kas bersih tersisa: ${formatRupiah(summary.totalAllTimeBalance)}\n\n` +
          `Laporan pengeluaran dapat diunduh lengkap bersama rekapan pemasukan dalam format Word dan Excel.`,
        timestamp: ts,
        highlight: {
          type: "stats",
          data: [
            { label: "Pengeluaran Periode", value: formatRupiah(summary.totalExpensePeriod) },
            { label: "Total Pengeluaran", value: formatRupiah(summary.totalAllTimeExpense) },
            { label: "Sisa Saldo Kas", value: formatRupiah(summary.totalAllTimeBalance) },
          ],
        },
        quickActions: [
          { label: "Kelola Pengeluaran", href: "/admin/expenses" },
          { label: "Catat Pengeluaran Baru", href: "/admin/expenses" },
        ],
      };
    }

    // 3. Mahasiswa menunggak lama (kritis / >= 3 minggu)
    if (
      q.includes("3 minggu") ||
      q.includes("terbanyak") ||
      q.includes("terlama") ||
      q.includes("kritis") ||
      q.includes("parah")
    ) {
      const over3 = arrearsList.filter((a) => a.unpaidWeeks >= 3);
      if (over3.length === 0) {
        return {
          id,
          sender: "bot",
          text: "Kabar baik! Tidak ada mahasiswa yang menunggak 3 minggu atau lebih. Seluruh penunggak masih dalam kategori 1 sampai 2 minggu.",
          timestamp: ts,
          highlight: {
            type: "success",
            data: [{ label: "Tunggakan >= 3 Minggu", value: "0 orang" }],
          },
        };
      }

      const listText = over3
        .slice(0, 6)
        .map(
          (item, idx) =>
            `${idx + 1}. ${item.student.full_name} (${item.student.nim}): ${item.unpaidWeeks} minggu (${formatRupiah(item.arrearsAmount)})`
        )
        .join("\n");

      return {
        id,
        sender: "bot",
        text: `Ada ${over3.length} mahasiswa yang menunggak 3 minggu atau lebih:\n\n${listText}${
          over3.length > 6 ? `\n...dan ${over3.length - 6} mahasiswa lainnya.` : ""
        }\n\nDisarankan segera mengingatkan mahasiswa bersangkutan.`,
        timestamp: ts,
        highlight: {
          type: "warning",
          data: [
            { label: "Penunggak Kritis", value: `${over3.length} mahasiswa` },
          ],
        },
        quickActions: [
          { label: "Buka Halaman Tunggakan", href: "/admin/arrears" },
          { label: "Ekspor Daftar CSV", href: "/admin/arrears" },
        ],
      };
    }

    // 4. Daftar siapa saja yang menunggak
    if (
      q.includes("menunggak") ||
      q.includes("belum bayar") ||
      q.includes("tunggakan") ||
      q.includes("utang")
    ) {
      if (arrearsList.length === 0) {
        return {
          id,
          sender: "bot",
          text: "Luar biasa! Tidak ada tunggakan kas sama sekali. Seluruh mahasiswa aktif sudah berstatus lunas.",
          timestamp: ts,
        };
      }

      const topFive = arrearsList
        .slice(0, 5)
        .map(
          (item, idx) =>
            `${idx + 1}. ${item.student.full_name} (${item.unpaidWeeks} minggu, kurang ${formatRupiah(item.arrearsAmount)})`
        )
        .join("\n");

      return {
        id,
        sender: "bot",
        text: `Saat ini terdapat ${arrearsList.length} mahasiswa yang memiliki tunggakan dengan total nilai ${formatRupiah(
          summary.totalArrears
        )}.\n\nBerikut 5 tunggakan nominal terbesar:\n${topFive}\n\nAnda dapat melihat daftar lengkap dan mengunduh berkas CSV di halaman Tunggakan.`,
        timestamp: ts,
        highlight: {
          type: "warning",
          data: [
            { label: "Total Mahasiswa", value: `${arrearsList.length} orang` },
            { label: "Total Tunggakan", value: formatRupiah(summary.totalArrears) },
          ],
        },
        quickActions: [
          { label: "Lihat Semua Tunggakan", href: "/admin/arrears" },
          { label: "Tunggakan >= 3 Minggu", prompt: "Tunggakan lebih dari 3 minggu" },
        ],
      };
    }

    // 5. Pencarian nama atau NIM mahasiswa tertentu
    const matchedStudent = students.find((s) => {
      const name = s.full_name.toLowerCase();
      const nim = s.nim.toLowerCase();
      return q.includes(name) || q.includes(nim) || (name.split(" ")[0].length >= 3 && q.includes(name.split(" ")[0]));
    });

    if (matchedStudent) {
      const arrearData = arrearsList.find((a) => a.student.id === matchedStudent.id);
      const studentPayments = payments.filter((p) => p.student_id === matchedStudent.id);
      const totalPaid = studentPayments.reduce((sum, p) => sum + p.amount, 0);

      if (!matchedStudent.is_active) {
        return {
          id,
          sender: "bot",
          text: `Mahasiswa ${matchedStudent.full_name} (NIM: ${matchedStudent.nim}) berstatus NONAKTIF sehingga tidak dihitung dalam kewajiban kas mingguan.`,
          timestamp: ts,
        };
      }

      if (!arrearData || arrearData.arrearsAmount === 0) {
        return {
          id,
          sender: "bot",
          text: `Status ${matchedStudent.full_name} (NIM: ${matchedStudent.nim}) adalah LUNAS!\n\n` +
            `• Total iuran terbayar: ${formatRupiah(totalPaid)}\n` +
            `• Jumlah transaksi pembayaran: ${studentPayments.length} kali\n` +
            `• Tunggakan: Rp 0 (Semua iuran sampai minggu ini sudah terpenuhi).`,
          timestamp: ts,
          highlight: {
            type: "success",
            data: [
              { label: "Status", value: "LUNAS" },
              { label: "Total Bayar", value: formatRupiah(totalPaid) },
            ],
          },
        };
      }

      return {
        id,
        sender: "bot",
        text: `Data ${matchedStudent.full_name} (NIM: ${matchedStudent.nim}):\n\n` +
          `• Status: MENUNGGAK\n` +
          `• Sisa tunggakan: ${formatRupiah(arrearData.arrearsAmount)}\n` +
          `• Durasi belum bayar: ${arrearData.unpaidWeeks} minggu\n` +
          `• Sudah dibayar: ${formatRupiah(arrearData.totalPaid)} dari total wajib ${formatRupiah(arrearData.totalRequired)}\n` +
          `• Pembayaran terakhir: ${arrearData.lastPaymentDate ? formatDateID(arrearData.lastPaymentDate) : "Belum pernah"}`,
        timestamp: ts,
        highlight: {
          type: "warning",
          data: [
            { label: "Status", value: "MENUNGGAK" },
            { label: "Tunggakan", value: formatRupiah(arrearData.arrearsAmount) },
            { label: "Durasi", value: `${arrearData.unpaidWeeks} mgg` },
          ],
        },
        quickActions: [
          { label: "Catat Pembayaran Mahasiswa Ini", href: "/admin/payments" },
        ],
      };
    }

    // 6. Mahasiswa yang sudah lunas
    if (q.includes("lunas") || q.includes("beres")) {
      const lunasCount = summary.lunasCount;
      const lunasPct =
        summary.activeStudentCount > 0
          ? Math.round((lunasCount / summary.activeStudentCount) * 100)
          : 0;

      return {
        id,
        sender: "bot",
        text: `Sebanyak ${lunasCount} mahasiswa aktif (${lunasPct}%) telah melunasi seluruh iuran kas sampai minggu ini. Terima kasih kepada mahasiswa yang tepat waktu membayar iuran!`,
        timestamp: ts,
        highlight: {
          type: "success",
          data: [
            { label: "Mahasiswa Lunas", value: `${lunasCount} orang` },
            { label: "Persentase", value: `${lunasPct}%` },
          ],
        },
        quickActions: [
          { label: "Lihat yang Menunggak", prompt: "Siapa yang menunggak?" },
        ],
      };
    }

    // 7. Aturan / Nominal kas
    if (
      q.includes("nominal") ||
      q.includes("aturan") ||
      q.includes("iuran") ||
      q.includes("berapa seminggu") ||
      q.includes("per minggu")
    ) {
      return {
        id,
        sender: "bot",
        text: `Aturan kas ${settings.class_name} saat ini:\n\n` +
          `• Nominal iuran mingguan: ${formatRupiah(settings.weekly_amount)} per mahasiswa\n` +
          `• Tanggal mulai kas: ${formatDateID(settings.start_date)}\n` +
          `• Anda dapat mengubah nominal atau tanggal mulai di menu Pengaturan Kas.`,
        timestamp: ts,
        quickActions: [
          { label: "Buka Pengaturan Kas", href: "/admin/settings" },
        ],
      };
    }

    // 8. Cara unduh laporan
    if (q.includes("unduh") || q.includes("download") || q.includes("laporan") || q.includes("export")) {
      return {
        id,
        sender: "bot",
        text: "Anda dapat mengunduh laporan resmi kas kapan saja melalui tombol 'Unduh laporan' di bagian atas dashboard. Tersedia 3 format:\n\n" +
          "1. Excel (.xlsx): Rekap 3 sheet lengkap dengan rumus SUM otomatis.\n" +
          "2. Word (.docx): Dokumen formal dengan kop kelas C3.25 dan tanda tangan bendahara.\n" +
          "3. PDF (.pdf): Siap cetak dan dibagikan langsung ke grup kelas.",
        timestamp: ts,
      };
    }

    // 9. Saran / Rekomendasi untuk bendahara
    if (
      q.includes("saran") ||
      q.includes("rekomendasi") ||
      q.includes("tindakan") ||
      q.includes("tips")
    ) {
      const over3Count = arrearsList.filter((a) => a.unpaidWeeks >= 3).length;
      return {
        id,
        sender: "bot",
        text: `Rekomendasi tindakan bendahara minggu ini:\n\n` +
          `1. Prioritas Penagihan: Terdapat ${over3Count} mahasiswa yang menunggak >= 3 minggu. Kirim pengingat ramah ke nomor mereka.\n` +
          `2. Transparansi: Bagikan laporan berkala format PDF ke grup kelas agar mahasiswa mengetahui kewajibannya.\n` +
          `3. Verifikasi Transaksi: Pastikan seluruh setoran tunai dan transfer hari ini langsung diinput melalui menu Pembayaran agar data publik selalu mutakhir.`,
        timestamp: ts,
        quickActions: [
          { label: "Penunggak >= 3 Minggu", prompt: "Tunggakan lebih dari 3 minggu" },
          { label: "Catat Pembayaran", href: "/admin/payments" },
        ],
      };
    }

    // 10. Fallback cerdas
    return {
      id,
      sender: "bot",
      text: `Saya mengerti Anda menanyakan tentang "${query}". Berikut beberapa topik yang bisa saya bantu dengan data kas saat ini:`,
      timestamp: ts,
      quickActions: [
        { label: "Ringkas kondisi kas", prompt: "Ringkas kondisi kas" },
        { label: "Daftar mahasiswa menunggak", prompt: "Siapa yang menunggak?" },
        { label: "Total kas terkumpul", prompt: "Berapa total kas terkumpul?" },
        { label: "Saran bendahara", prompt: "Saran untuk bendahara" },
      ],
    };
  }

  function handleSend(userPrompt?: string) {
    const textToSend = (userPrompt || input).trim();
    if (!textToSend || isTyping) return;

    const userMessage: ChatMessage = {
      id: `msg-user-${Date.now()}`,
      sender: "user",
      text: textToSend,
      timestamp: getTimeString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);

    setTimeout(() => {
      const botResponse = generateAnswer(textToSend);
      setMessages((prev) => [...prev, botResponse]);
      setIsTyping(false);
    }, 450);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <>
      {/* Floating Launcher Button */}
      <div className="fixed left-4 bottom-20 z-40 sm:left-auto sm:right-6 sm:bottom-6">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-label="Buka Chat Bot Asisten Kas Dashboard"
          className="shadow-elevated group flex h-11 sm:h-12 items-center gap-2 rounded-full border border-brand-500/20 bg-brand-600 px-3.5 sm:px-5 text-xs font-semibold text-neutral-0 transition-transform hover:scale-105 hover:bg-brand-700 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 sm:text-sm"
        >
          <div className="relative flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full bg-neutral-0/15">
            <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-neutral-0" aria-hidden="true" />
            <span
              className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-brand-600"
              aria-hidden="true"
            />
          </div>
          <span className="font-semibold tracking-wide">
            {isOpen ? "Tutup Asisten" : "Tanya Asisten"}
          </span>
        </button>
      </div>

      {/* Slide-Over / Popover Window */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Asisten Kas Kelas C3.25"
          className="shadow-elevated fixed right-2 bottom-20 z-50 flex h-[540px] max-h-[85vh] w-[95vw] max-w-[400px] flex-col overflow-hidden rounded-xl border border-neutral-200 bg-neutral-0 transition-all sm:right-6 sm:bottom-20 sm:w-[410px]"
        >
          {/* Header Panel */}
          <div className="flex items-center justify-between border-b border-neutral-200 bg-brand-600 px-4 py-3.5 text-neutral-0">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-neutral-0/15 text-neutral-0">
                <Bot className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-sm font-semibold tracking-tight">
                  Asisten Kas {settings.class_name}
                </h3>
                <p className="text-[11px] text-neutral-100/80">
                  Konsultasi & analisis kas langsung
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleResetChat}
                title="Mulai percakapan baru"
                className="rounded-md p-1.5 text-neutral-100/80 transition-colors hover:bg-neutral-0/15 hover:text-neutral-0"
                aria-label="Bersihkan chat"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Tutup asisten"
                className="rounded-md p-1.5 text-neutral-100/80 transition-colors hover:bg-neutral-0/15 hover:text-neutral-0"
                aria-label="Tutup jendela chat"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Quick Prompts Bar */}
          <div className="flex items-center gap-1.5 overflow-x-auto border-b border-neutral-100 bg-neutral-25 px-3 py-2 text-xs">
            <span className="shrink-0 text-[11px] font-semibold text-neutral-500">
              Coba:
            </span>
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => handleSend(prompt)}
                disabled={isTyping}
                className="shrink-0 rounded-full border border-neutral-200 bg-neutral-0 px-2.5 py-1 text-[11px] font-medium text-neutral-700 transition-colors hover:border-brand-500 hover:bg-brand-50 hover:text-brand-700 disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Chat Messages List */}
          <div className="flex-1 space-y-3.5 overflow-y-auto p-4 text-xs">
            {messages.map((msg) => {
              const isUser = msg.sender === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    isUser ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-lg px-3.5 py-2.5 leading-relaxed ${
                      isUser
                        ? "bg-brand-600 text-neutral-0 rounded-br-none"
                        : "border border-neutral-200 bg-neutral-25 text-neutral-900 rounded-bl-none"
                    }`}
                  >
                    <p className="whitespace-pre-line text-xs font-normal">
                      {msg.text}
                    </p>

                    {/* Highlight Box jika ada */}
                    {msg.highlight && (
                      <div
                        className={`mt-2.5 grid grid-cols-2 gap-2 rounded-md border p-2 text-left ${
                          msg.highlight.type === "warning"
                            ? "border-warning-200 bg-warning-50 text-warning-700"
                            : msg.highlight.type === "success"
                              ? "border-success-200 bg-success-50 text-success-700"
                              : "border-neutral-200 bg-neutral-0 text-neutral-900"
                        }`}
                      >
                        {msg.highlight.data?.map((item, idx) => (
                          <div key={idx} className="flex flex-col">
                            <span className="text-[10px] font-medium opacity-80">
                              {item.label}
                            </span>
                            <span className="num text-xs font-bold">
                              {item.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Quick Actions / Link Rekomendasi */}
                    {msg.quickActions && msg.quickActions.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5 pt-2 border-t border-neutral-200/60">
                        {msg.quickActions.map((action, idx) => {
                          if (action.href) {
                            return (
                              <Link
                                key={idx}
                                href={action.href}
                                onClick={() => setIsOpen(false)}
                                className="inline-flex items-center gap-1 rounded-[4px] bg-neutral-0 px-2 py-1 text-[11px] font-semibold text-brand-600 border border-neutral-200 shadow-2xs hover:bg-neutral-50"
                              >
                                <span>{action.label}</span>
                                <ExternalLink className="h-3 w-3" />
                              </Link>
                            );
                          }
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => handleSend(action.prompt || action.label)}
                              disabled={isTyping}
                              className="inline-flex items-center gap-1 rounded-[4px] bg-neutral-0 px-2 py-1 text-[11px] font-semibold text-brand-600 border border-neutral-200 shadow-2xs hover:bg-neutral-50 disabled:opacity-50"
                            >
                              <span>{action.label}</span>
                              <ChevronRight className="h-3 w-3" />
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <span className="mt-1 text-[10px] text-neutral-400">
                    {msg.timestamp}
                  </span>
                </div>
              );
            })}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-neutral-25 px-3 py-2 text-neutral-500 w-fit">
                <Bot className="h-3.5 w-3.5 text-brand-600" />
                <span className="text-[11px] font-medium">
                  Asisten sedang menganalisis data...
                </span>
                <span className="flex gap-1">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-600" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-600 [animation-delay:0.2s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-600 [animation-delay:0.4s]" />
                </span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Form Bar */}
          <div className="border-t border-neutral-200 bg-neutral-0 p-2.5">
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                aria-label="Pesan untuk Asisten Kas"
                placeholder="Tanyakan kas, mahasiswa, tunggakan..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isTyping}
                className="h-10 flex-1 rounded-md border border-neutral-300 bg-neutral-0 px-3 text-xs text-neutral-900 placeholder:text-neutral-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-100 focus:outline-none disabled:bg-neutral-100"
              />
              <button
                type="button"
                onClick={() => handleSend()}
                disabled={!input.trim() || isTyping}
                aria-label="Kirim pertanyaan"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-brand-600 text-neutral-0 transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-400"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
