"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrearItem, DashboardSummary, Expense, KasSettings, Payment, Student } from "@/types";
import { formatDateID, formatRupiah, getJakartaTodayISO } from "@/lib/utils/format";
import {
  createPaymentAction,
  deletePaymentAction,
  updatePaymentAction,
} from "@/app/admin/(protected)/payments/actions";
import {
  createExpenseAction,
  deleteExpenseAction,
  updateExpenseAction,
} from "@/app/admin/(protected)/expenses/actions";
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  ChevronRight,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Loader2,
  MessageSquare,
  Pencil,
  PlusCircle,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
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
  expenses?: Expense[];
}

export interface BotActionData {
  type:
    | "create_payment"
    | "create_expense"
    | "delete_payment"
    | "delete_expense"
    | "update_payment"
    | "update_expense"
    | "download";
  status: "pending" | "executing" | "success" | "error" | "cancelled";
  payload: Record<string, any>;
  title: string;
  description: string;
  details?: { label: string; value: string }[];
  errorMessage?: string;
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
  action?: BotActionData;
}

const QUICK_PROMPTS = [
  "Catat kas Adam 10rb",
  "Catat pengeluaran beli spidol 15rb",
  "Unduh laporan Word",
  "Unduh laporan Excel",
  "Berapa sisa saldo kas?",
  "Siapa yang menunggak?",
];

function getTimeString(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(
    now.getMinutes()
  ).padStart(2, "0")}`;
}

// Parser nominal bahasa Indonesia fleksibel
function parseRupiahInput(text: string): number | null {
  const normalized = text.toLowerCase().replace(/rp\.?\s*/g, "").trim();

  // Pola ribu: 10rb, 10k, 10 ribu, 15,5rb
  const ribuMatch = normalized.match(/(\d+(?:[.,]\d+)?)\s*(?:rb|k|ribu)/i);
  if (ribuMatch) {
    const num = parseFloat(ribuMatch[1].replace(",", "."));
    return Math.round(num * 1000);
  }

  // Pola juta: 1jt, 1.5jt, 1 juta
  const jutaMatch = normalized.match(/(\d+(?:[.,]\d+)?)\s*(?:jt|juta)/i);
  if (jutaMatch) {
    const num = parseFloat(jutaMatch[1].replace(",", "."));
    return Math.round(num * 1000000);
  }

  // Pola angka standar: 10.000, 10000, 2500
  const plainMatch = normalized.match(/\b\d{1,3}(?:\.\d{3})+\b|\b\d{4,9}\b/);
  if (plainMatch) {
    const clean = plainMatch[0].replace(/\./g, "").replace(/,/g, "");
    return parseInt(clean, 10);
  }

  return null;
}

// Pencari mahasiswa cerdas berdasarkan nama / NIM
function findStudentMatch(query: string, students: Student[]): Student | null {
  const q = query.toLowerCase();

  // 1. Cek NIM
  const byNim = students.find((s) => s.nim && q.includes(s.nim.toLowerCase()));
  if (byNim) return byNim;

  // 2. Cek nama lengkap
  const byFullName = students.find((s) =>
    q.includes(s.full_name.toLowerCase())
  );
  if (byFullName) return byFullName;

  // 3. Cek kata nama (nama depan/panggilan >= 3 huruf)
  let bestMatch: Student | null = null;
  let maxLen = 0;
  for (const s of students) {
    const words = s.full_name.toLowerCase().split(/\s+/);
    for (const w of words) {
      if (w.length >= 3 && q.includes(w)) {
        if (w.length > maxLen) {
          maxLen = w.length;
          bestMatch = s;
        }
      }
    }
  }
  return bestMatch;
}

// Detektor kategori pengeluaran otomatis
function determineExpenseCategory(query: string): string {
  const q = query.toLowerCase();
  if (
    q.includes("fotokopi") ||
    q.includes("print") ||
    q.includes("kertas") ||
    q.includes("spidol") ||
    q.includes("pulpen") ||
    q.includes("atk") ||
    q.includes("jilid")
  ) {
    return "ATK/Fotokopi";
  }
  if (
    q.includes("makan") ||
    q.includes("minum") ||
    q.includes("snack") ||
    q.includes("kue") ||
    q.includes("aqua") ||
    q.includes("kopi") ||
    q.includes("konsumsi") ||
    q.includes("nasi")
  ) {
    return "Konsumsi";
  }
  if (
    q.includes("acara") ||
    q.includes("lomba") ||
    q.includes("seminar") ||
    q.includes("workshop") ||
    q.includes("kegiatan") ||
    q.includes("spanduk") ||
    q.includes("piala")
  ) {
    return "Kegiatan";
  }
  if (
    q.includes("santunan") ||
    q.includes("jenguk") ||
    q.includes("duka") ||
    q.includes("sosial") ||
    q.includes("bantuan")
  ) {
    return "Sosial";
  }
  return "Operasional";
}

export function DashboardBot({
  summary,
  arrearsList,
  settings,
  students,
  payments,
  expenses = [],
}: DashboardBotProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const initialBotMessage: ChatMessage = useMemo(
    () => ({
      id: "msg-welcome",
      sender: "bot",
      text: `Halo Bendahara ${settings.class_name}! Saya asisten cerdas kas kelas.\n\nSaya bisa langsung membantu Anda:\n• Input / Catat: Pembayaran kas mahasiswa atau pengeluaran kas\n• Edit & Hapus: Mengoreksi atau membatalkan data transaksi\n• Laporan: Menyiapkan dan mengunduh berkas Word (.docx) atau Excel (.xlsx)\n• Analisis: Cek saldo riil, rekapan kas, dan daftar penunggak`,
      timestamp: getTimeString(),
      quickActions: [
        { label: "Catat bayar kas", prompt: "Catat kas Adam 10rb" },
        { label: "Catat pengeluaran", prompt: "Catat pengeluaran beli spidol 15rb" },
        { label: "Unduh laporan Word", prompt: "Unduh laporan Word" },
        { label: "Unduh laporan Excel", prompt: "Unduh laporan Excel" },
        { label: "Cek saldo kas", prompt: "Berapa sisa saldo kas?" },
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

  // Handler eksekusi tindakan Server Action langsung dari Bot
  async function handleExecuteAction(messageId: string, action: BotActionData) {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === messageId && m.action
          ? { ...m, action: { ...m.action, status: "executing" } }
          : m
      )
    );

    try {
      if (action.type === "create_payment") {
        const fd = new FormData();
        fd.set("student_id", action.payload.studentId);
        fd.set("amount", String(action.payload.amount));
        fd.set("paid_at", action.payload.paidAt);
        fd.set("note", action.payload.note);

        const res = await createPaymentAction(fd);
        if (!res.success) {
          throw new Error(res.error || "Gagal mencatat pembayaran kas.");
        }

        setMessages((prev) =>
          prev.map((m) =>
            m.id === messageId && m.action
              ? { ...m, action: { ...m.action, status: "success" } }
              : m
          )
        );
        router.refresh();

        setMessages((prev) => [
          ...prev,
          {
            id: `msg-success-${Date.now()}`,
            sender: "bot",
            text: `Pembayaran ${action.payload.studentName} sebesar ${formatRupiah(
              action.payload.amount
            )} berhasil disimpan ke buku kas!`,
            timestamp: getTimeString(),
          },
        ]);
      } else if (action.type === "create_expense") {
        const fd = new FormData();
        fd.set("amount", String(action.payload.amount));
        fd.set("spent_at", action.payload.spentAt);
        fd.set("category", action.payload.category);
        fd.set("description", action.payload.description);

        const res = await createExpenseAction(fd);
        if (!res.success) {
          throw new Error(res.error || "Gagal mencatat pengeluaran kas.");
        }

        setMessages((prev) =>
          prev.map((m) =>
            m.id === messageId && m.action
              ? { ...m, action: { ...m.action, status: "success" } }
              : m
          )
        );
        router.refresh();

        setMessages((prev) => [
          ...prev,
          {
            id: `msg-success-${Date.now()}`,
            sender: "bot",
            text: `Pengeluaran ${action.payload.description} sebesar ${formatRupiah(
              action.payload.amount
            )} berhasil disimpan dan saldo kas telah diperbarui!`,
            timestamp: getTimeString(),
          },
        ]);
      } else if (action.type === "delete_payment") {
        const fd = new FormData();
        fd.set("id", action.payload.id);

        const res = await deletePaymentAction(fd);
        if (!res.success) {
          throw new Error(res.error || "Gagal menghapus pembayaran kas.");
        }

        setMessages((prev) =>
          prev.map((m) =>
            m.id === messageId && m.action
              ? { ...m, action: { ...m.action, status: "success" } }
              : m
          )
        );
        router.refresh();

        setMessages((prev) => [
          ...prev,
          {
            id: `msg-success-${Date.now()}`,
            sender: "bot",
            text: `Transaksi pembayaran ${action.payload.studentName} telah dihapus dari sistem.`,
            timestamp: getTimeString(),
          },
        ]);
      } else if (action.type === "delete_expense") {
        const fd = new FormData();
        fd.set("id", action.payload.id);

        const res = await deleteExpenseAction(fd);
        if (!res.success) {
          throw new Error(res.error || "Gagal menghapus pengeluaran kas.");
        }

        setMessages((prev) =>
          prev.map((m) =>
            m.id === messageId && m.action
              ? { ...m, action: { ...m.action, status: "success" } }
              : m
          )
        );
        router.refresh();

        setMessages((prev) => [
          ...prev,
          {
            id: `msg-success-${Date.now()}`,
            sender: "bot",
            text: `Data pengeluaran ${action.payload.description} telah berhasil dihapus.`,
            timestamp: getTimeString(),
          },
        ]);
      } else if (action.type === "update_payment") {
        const fd = new FormData();
        fd.set("id", action.payload.id);
        fd.set("student_id", action.payload.studentId);
        fd.set("amount", String(action.payload.amount));
        fd.set("paid_at", action.payload.paidAt);
        fd.set("note", action.payload.note);

        const res = await updatePaymentAction(fd);
        if (!res.success) {
          throw new Error(res.error || "Gagal memperbarui pembayaran kas.");
        }

        setMessages((prev) =>
          prev.map((m) =>
            m.id === messageId && m.action
              ? { ...m, action: { ...m.action, status: "success" } }
              : m
          )
        );
        router.refresh();

        setMessages((prev) => [
          ...prev,
          {
            id: `msg-success-${Date.now()}`,
            sender: "bot",
            text: `Transaksi pembayaran ${action.payload.studentName} berhasil diperbarui menjadi ${formatRupiah(
              action.payload.amount
            )}.`,
            timestamp: getTimeString(),
          },
        ]);
      } else if (action.type === "update_expense") {
        const fd = new FormData();
        fd.set("id", action.payload.id);
        fd.set("amount", String(action.payload.amount));
        fd.set("spent_at", action.payload.spentAt);
        fd.set("category", action.payload.category);
        fd.set("description", action.payload.description);

        const res = await updateExpenseAction(fd);
        if (!res.success) {
          throw new Error(res.error || "Gagal memperbarui pengeluaran kas.");
        }

        setMessages((prev) =>
          prev.map((m) =>
            m.id === messageId && m.action
              ? { ...m, action: { ...m.action, status: "success" } }
              : m
          )
        );
        router.refresh();

        setMessages((prev) => [
          ...prev,
          {
            id: `msg-success-${Date.now()}`,
            sender: "bot",
            text: `Data pengeluaran berhasil diperbarui menjadi ${formatRupiah(
              action.payload.amount
            )}.`,
            timestamp: getTimeString(),
          },
        ]);
      }
    } catch (err) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId && m.action
            ? {
                ...m,
                action: {
                  ...m.action,
                  status: "error",
                  errorMessage:
                    err instanceof Error
                      ? err.message
                      : "Terjadi kesalahan saat memproses data.",
                },
              }
            : m
        )
      );
    }
  }

  // Handler batalkan aksi
  function handleCancelAction(messageId: string) {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === messageId && m.action
          ? { ...m, action: { ...m.action, status: "cancelled" } }
          : m
      )
    );
  }

  // Handler picu unduhan berkas langsung
  async function triggerDownload(format: "xlsx" | "docx" | "pdf") {
    try {
      const url = `/api/admin/reports/export?format=${encodeURIComponent(
        format
      )}&period=${encodeURIComponent(summary.period)}&date=${encodeURIComponent(
        summary.refDate
      )}`;

      const res = await fetch(url, {
        method: "GET",
        credentials: "same-origin",
      });

      if (!res.ok) {
        throw new Error("Gagal mengunduh berkas laporan");
      }

      const blob = await res.blob();
      const disposition = res.headers.get("Content-Disposition") || "";
      const match = disposition.match(/filename="([^"]+)"/);
      const filename =
        match?.[1] ||
        `laporan-kas-${summary.period}-${summary.refDate}.${format}`;

      const objUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(objUrl);

      setMessages((prev) => [
        ...prev,
        {
          id: `msg-dl-${Date.now()}`,
          sender: "bot",
          text: `Berkas ${filename} berhasil diunduh ke perangkat Anda.`,
          timestamp: getTimeString(),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-dl-err-${Date.now()}`,
          sender: "bot",
          text: "Gagal mengunduh berkas. Pastikan sesi bendahara Anda masih aktif.",
          timestamp: getTimeString(),
        },
      ]);
    }
  }

  // Brain / Processor Bahasa Alami Bot
  function generateAnswer(query: string): ChatMessage {
    const q = query.trim().toLowerCase();
    const ts = getTimeString();
    const id = `msg-bot-${Date.now()}`;
    const todayISO = getJakartaTodayISO();

    // 1. INTENT UNDUH / EKSPOR LAPORAN
    if (
      q.includes("unduh") ||
      q.includes("download") ||
      q.includes("ekspor") ||
      q.includes("export") ||
      (q.includes("laporan") &&
        (q.includes("word") ||
          q.includes("excel") ||
          q.includes("pdf") ||
          q.includes("minta") ||
          q.includes("siapkan") ||
          q.includes("buat")))
    ) {
      return {
        id,
        sender: "bot",
        text: `Laporan keuangan Kas ${settings.class_name} periode ${summary.periodLabel} siap diunduh. Silakan pilih format berkas di bawah ini:`,
        timestamp: ts,
        action: {
          type: "download",
          status: "pending",
          payload: { period: summary.period, date: summary.refDate },
          title: "Unduh Laporan Keuangan",
          description: `Periode: ${summary.periodLabel}`,
          details: [
            { label: "Periode", value: summary.periodLabel },
            {
              label: "Saldo Kas Bersih",
              value: formatRupiah(summary.totalAllTimeBalance),
            },
            {
              label: "Total Pemasukan",
              value: formatRupiah(summary.totalIncomePeriod),
            },
            {
              label: "Total Pengeluaran",
              value: formatRupiah(summary.totalExpensePeriod),
            },
          ],
        },
      };
    }

    // 2. INTENT HAPUS / REMOVE DATA
    if (
      q.includes("hapus") ||
      q.includes("batalkan") ||
      q.includes("delete") ||
      q.includes("remove")
    ) {
      // 2a. Hapus pengeluaran
      if (
        q.includes("pengeluaran") ||
        q.includes("beli") ||
        q.includes("fotokopi") ||
        q.includes("konsumsi")
      ) {
        // Cari pengeluaran yang cocok dengan kata kunci
        const matchedExp = expenses.find((exp) => {
          const desc = exp.description.toLowerCase();
          const words = q.split(/\s+/).filter((w) => w.length >= 3);
          return words.some(
            (w) =>
              w !== "hapus" &&
              w !== "pengeluaran" &&
              w !== "biaya" &&
              desc.includes(w)
          );
        }) || expenses[0]; // fallback ke yang paling baru

        if (matchedExp) {
          return {
            id,
            sender: "bot",
            text: `Saya menemukan data pengeluaran berikut. Apakah Anda yakin ingin menghapusnya?`,
            timestamp: ts,
            action: {
              type: "delete_expense",
              status: "pending",
              payload: {
                id: matchedExp.id,
                description: matchedExp.description,
                amount: matchedExp.amount,
              },
              title: "Konfirmasi Hapus Pengeluaran",
              description: matchedExp.description,
              details: [
                { label: "Keterangan", value: matchedExp.description },
                { label: "Nominal", value: formatRupiah(matchedExp.amount) },
                {
                  label: "Tanggal",
                  value: formatDateID(matchedExp.spent_at),
                },
                { label: "Kategori", value: matchedExp.category },
              ],
            },
          };
        }
      }

      // 2b. Hapus pembayaran mahasiswa
      const matchedStudent = findStudentMatch(q, students);
      if (matchedStudent) {
        const studentPayments = payments.filter(
          (p) => p.student_id === matchedStudent.id
        );
        const lastPay = studentPayments[0]; // paling baru
        if (lastPay) {
          return {
            id,
            sender: "bot",
            text: `Saya menemukan pembayaran kas terakhir atas nama ${matchedStudent.full_name}. Apakah ingin dihapus?`,
            timestamp: ts,
            action: {
              type: "delete_payment",
              status: "pending",
              payload: {
                id: lastPay.id,
                studentName: matchedStudent.full_name,
                amount: lastPay.amount,
              },
              title: "Konfirmasi Hapus Pembayaran",
              description: `Hapus pembayaran ${matchedStudent.full_name}`,
              details: [
                { label: "Mahasiswa", value: matchedStudent.full_name },
                { label: "NIM", value: matchedStudent.nim },
                { label: "Nominal", value: formatRupiah(lastPay.amount) },
                { label: "Tanggal Bayar", value: formatDateID(lastPay.paid_at) },
              ],
            },
          };
        }
      }

      return {
        id,
        sender: "bot",
        text: "Sebutkan nama mahasiswa atau keterangan pengeluaran yang ingin dihapus. Contoh: 'Hapus pembayaran Adam' atau 'Hapus pengeluaran fotokopi'.",
        timestamp: ts,
      };
    }

    // 3. INTENT EDIT / UBAH DATA
    if (
      q.includes("ubah") ||
      q.includes("ganti") ||
      q.includes("edit") ||
      q.includes("koreksi") ||
      q.includes("update")
    ) {
      const nominal = parseRupiahInput(q);

      // 3a. Ubah pengeluaran
      if (q.includes("pengeluaran") || q.includes("beli") || q.includes("biaya")) {
        const matchedExp = expenses.find((exp) => {
          const desc = exp.description.toLowerCase();
          const words = q.split(/\s+/).filter((w) => w.length >= 3);
          return words.some(
            (w) =>
              w !== "ubah" &&
              w !== "ganti" &&
              w !== "pengeluaran" &&
              desc.includes(w)
          );
        }) || expenses[0];

        if (matchedExp && nominal && nominal >= 500) {
          return {
            id,
            sender: "bot",
            text: `Saya telah menyiapkan perubahan nominal untuk pengeluaran "${matchedExp.description}". Silakan konfirmasi untuk menyimpan:`,
            timestamp: ts,
            action: {
              type: "update_expense",
              status: "pending",
              payload: {
                id: matchedExp.id,
                amount: nominal,
                spentAt: matchedExp.spent_at,
                category: matchedExp.category,
                description: matchedExp.description,
              },
              title: "Ubah Nominal Pengeluaran",
              description: matchedExp.description,
              details: [
                { label: "Keterangan", value: matchedExp.description },
                {
                  label: "Nominal Semula",
                  value: formatRupiah(matchedExp.amount),
                },
                { label: "Nominal Baru", value: formatRupiah(nominal) },
                {
                  label: "Tanggal",
                  value: formatDateID(matchedExp.spent_at),
                },
              ],
            },
          };
        }
      }

      // 3b. Ubah pembayaran mahasiswa
      const matchedStudent = findStudentMatch(q, students);
      if (matchedStudent && nominal && nominal >= 500) {
        const studentPayments = payments.filter(
          (p) => p.student_id === matchedStudent.id
        );
        const lastPay = studentPayments[0];
        if (lastPay) {
          return {
            id,
            sender: "bot",
            text: `Saya telah menyiapkan koreksi pembayaran untuk ${matchedStudent.full_name}. Silakan konfirmasi untuk menyimpan:`,
            timestamp: ts,
            action: {
              type: "update_payment",
              status: "pending",
              payload: {
                id: lastPay.id,
                studentId: matchedStudent.id,
                studentName: matchedStudent.full_name,
                amount: nominal,
                paidAt: lastPay.paid_at,
                note: lastPay.note || "Kas",
              },
              title: "Ubah Pembayaran Kas",
              description: `Ubah nominal pembayaran ${matchedStudent.full_name}`,
              details: [
                { label: "Mahasiswa", value: matchedStudent.full_name },
                {
                  label: "Nominal Semula",
                  value: formatRupiah(lastPay.amount),
                },
                { label: "Nominal Baru", value: formatRupiah(nominal) },
                {
                  label: "Tanggal Bayar",
                  value: formatDateID(lastPay.paid_at),
                },
              ],
            },
          };
        }
      }

      return {
        id,
        sender: "bot",
        text: "Sebutkan nama dan nominal baru untuk melakukan perubahan. Contoh: 'Ubah pembayaran Adam jadi 10rb' atau 'Ubah pengeluaran fotokopi jadi 12rb'.",
        timestamp: ts,
      };
    }

    // 4. INTENT INPUT PENGELUARAN KAS
    if (
      q.includes("pengeluaran") ||
      q.includes("kas keluar") ||
      q.includes("beli") ||
      q.includes("biaya") ||
      q.includes("fotokopi") ||
      q.includes("konsumsi")
    ) {
      const nominal = parseRupiahInput(q);
      if (nominal && nominal >= 500) {
        const category = determineExpenseCategory(q);

        // Ambil keterangan bersih dari teks
        let desc = query
          .replace(
            /catat\s*(?:pengeluaran|kas\s*keluar|biaya)?/i,
            ""
          )
          .replace(/input\s*(?:pengeluaran|biaya)?/i, "")
          .replace(/tambah\s*(?:pengeluaran|biaya)?/i, "")
          .replace(/sebesar\s*rp\.?\s*[\d.,k|rb|ribu]+/i, "")
          .replace(/rp\.?\s*[\d.,k|rb|ribu]+/i, "")
          .replace(/\b\d+\s*(?:rb|k|ribu)\b/i, "")
          .trim();

        if (!desc || desc.length < 3) {
          desc = `Pengeluaran ${category}`;
        }

        return {
          id,
          sender: "bot",
          text: `Saya telah menyiapkan pencatatan pengeluaran kas sebesar ${formatRupiah(
            nominal
          )} untuk "${desc}". Silakan konfirmasi:`,
          timestamp: ts,
          action: {
            type: "create_expense",
            status: "pending",
            payload: {
              amount: nominal,
              spentAt: todayISO,
              category,
              description: desc,
            },
            title: "Catat Pengeluaran Kas",
            description: desc,
            details: [
              { label: "Keperluan", value: desc },
              { label: "Kategori", value: category },
              { label: "Nominal", value: formatRupiah(nominal) },
              { label: "Tanggal", value: formatDateID(todayISO) },
            ],
          },
        };
      }
    }

    // 5. INTENT INPUT PEMBAYARAN KAS
    if (
      q.includes("bayar") ||
      q.includes("pembayaran") ||
      q.includes("catat kas") ||
      q.includes("iuran") ||
      q.includes("input kas") ||
      q.includes("masuk kas") ||
      q.includes("setor")
    ) {
      const matchedStudent = findStudentMatch(q, students);
      const nominal = parseRupiahInput(q) || settings.weekly_amount;
      const isTransfer = q.includes("transfer") || q.includes("tf");
      const note = isTransfer ? "Kas (Transfer)" : "Kas (Tunai)";

      if (matchedStudent) {
        return {
          id,
          sender: "bot",
          text: `Saya telah menyiapkan pencatatan pembayaran kas untuk ${
            matchedStudent.full_name
          } sebesar ${formatRupiah(nominal)}. Silakan konfirmasi untuk menyimpan:`,
          timestamp: ts,
          action: {
            type: "create_payment",
            status: "pending",
            payload: {
              studentId: matchedStudent.id,
              studentName: matchedStudent.full_name,
              amount: nominal,
              paidAt: todayISO,
              note,
            },
            title: "Catat Pembayaran Kas",
            description: `Pembayaran iuran ${matchedStudent.full_name}`,
            details: [
              { label: "Mahasiswa", value: matchedStudent.full_name },
              { label: "NIM", value: matchedStudent.nim },
              { label: "Nominal", value: formatRupiah(nominal) },
              { label: "Metode", value: note },
              { label: "Tanggal", value: formatDateID(todayISO) },
            ],
          },
        };
      }
    }

    // 6. Q&A: Ringkasan kondisi kas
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
        text:
          `Berikut ikhtisar kondisi kas ${settings.class_name} saat ini:\n\n` +
          `• Saldo kas bersih: ${formatRupiah(summary.totalAllTimeBalance)}\n` +
          `• Total pemasukan: ${formatRupiah(
            summary.totalAllTimeIncome
          )} (periode ini: ${formatRupiah(summary.totalIncomePeriod)})\n` +
          `• Total pengeluaran: ${formatRupiah(
            summary.totalAllTimeExpense
          )} (periode ini: ${formatRupiah(summary.totalExpensePeriod)})\n` +
          `• Mahasiswa lunas: ${summary.lunasCount} orang (${lunasPct}% dari ${summary.activeStudentCount} aktif)\n` +
          `• Mahasiswa menunggak: ${summary.menunggakCount} orang (total tunggakan ${formatRupiah(
            summary.totalArrears
          )})`,
        timestamp: ts,
        highlight: {
          type: "stats",
          data: [
            {
              label: "Saldo Bersih",
              value: formatRupiah(summary.totalAllTimeBalance),
            },
            {
              label: "Pemasukan",
              value: formatRupiah(summary.totalAllTimeIncome),
            },
            {
              label: "Pengeluaran",
              value: formatRupiah(summary.totalAllTimeExpense),
            },
            {
              label: "Tunggakan",
              value: formatRupiah(summary.totalArrears),
            },
          ],
        },
        quickActions: [
          { label: "Catat Pembayaran", prompt: "Catat kas Adam 10rb" },
          { label: "Catat Pengeluaran", prompt: "Catat pengeluaran beli spidol 15rb" },
          { label: "Unduh Laporan Word", prompt: "Unduh laporan Word" },
          { label: "Unduh Laporan Excel", prompt: "Unduh laporan Excel" },
        ],
      };
    }

    // 7. Q&A: Saldo kas
    if (
      q.includes("total kas") ||
      q.includes("saldo") ||
      q.includes("uang kas") ||
      q.includes("terkumpul")
    ) {
      return {
        id,
        sender: "bot",
        text:
          `Rincian saldo kas ${settings.class_name} saat ini:\n\n` +
          (summary.initialBalance
            ? `• Saldo awal kas fisik: ${formatRupiah(summary.initialBalance)}\n`
            : "") +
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
            {
              label: "Saldo Bersih",
              value: formatRupiah(summary.totalAllTimeBalance),
            },
            {
              label: "Total Masuk",
              value: formatRupiah(summary.totalAllTimeIncome),
            },
            {
              label: "Total Keluar",
              value: formatRupiah(summary.totalAllTimeExpense),
            },
          ],
        },
        quickActions: [
          { label: "Catat Pengeluaran", prompt: "Catat pengeluaran beli spidol 15rb" },
          { label: "Unduh Laporan Excel", prompt: "Unduh laporan Excel" },
        ],
      };
    }

    // 8. Q&A: Pengeluaran kas
    if (q.includes("pengeluaran") || q.includes("biaya") || q.includes("keluar")) {
      return {
        id,
        sender: "bot",
        text:
          `Data pengeluaran kas ${settings.class_name}:\n\n` +
          `• Pengeluaran periode ${summary.periodLabel}: ${formatRupiah(
            summary.totalExpensePeriod
          )} (${summary.expenseCountPeriod} transaksi)\n` +
          `• Total seluruh pengeluaran: ${formatRupiah(
            summary.totalAllTimeExpense
          )}\n` +
          `• Saldo kas bersih tersisa: ${formatRupiah(
            summary.totalAllTimeBalance
          )}\n\n` +
          `Anda dapat langsung mencatat pengeluaran baru dengan mengetik: "Catat pengeluaran beli spidol 15rb"`,
        timestamp: ts,
        highlight: {
          type: "stats",
          data: [
            {
              label: "Pengeluaran Periode",
              value: formatRupiah(summary.totalExpensePeriod),
            },
            {
              label: "Total Pengeluaran",
              value: formatRupiah(summary.totalAllTimeExpense),
            },
            {
              label: "Sisa Saldo Kas",
              value: formatRupiah(summary.totalAllTimeBalance),
            },
          ],
        },
        quickActions: [
          { label: "Catat Pengeluaran Baru", prompt: "Catat pengeluaran beli spidol 15rb" },
          { label: "Unduh Laporan Keuangan", prompt: "Unduh laporan Word" },
        ],
      };
    }

    // 9. Q&A: Mahasiswa menunggak lama (>= 3 minggu)
    if (
      q.includes("3 minggu") ||
      q.includes("terbanyak") ||
      q.includes("terlama") ||
      q.includes("kritis")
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
            `${idx + 1}. ${item.student.full_name} (${item.student.nim}): ${
              item.unpaidWeeks
            } minggu (${formatRupiah(item.arrearsAmount)})`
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
          { label: "Catat Pembayaran", prompt: "Catat kas Adam 10rb" },
        ],
      };
    }

    // 10. Q&A: Siapa saja yang menunggak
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
            `${idx + 1}. ${item.student.full_name} (${item.unpaidWeeks} bulan, kurang ${formatRupiah(
              item.arrearsAmount
            )})`
        )
        .join("\n");

      return {
        id,
        sender: "bot",
        text: `Saat ini terdapat ${arrearsList.length} mahasiswa yang memiliki tunggakan dengan total nilai ${formatRupiah(
          summary.totalArrears
        )}.\n\nBerikut 5 tunggakan nominal terbesar:\n${topFive}`,
        timestamp: ts,
        highlight: {
          type: "warning",
          data: [
            { label: "Total Mahasiswa", value: `${arrearsList.length} orang` },
            {
              label: "Total Tunggakan",
              value: formatRupiah(summary.totalArrears),
            },
          ],
        },
        quickActions: [
          { label: "Buka Halaman Tunggakan", href: "/admin/arrears" },
          { label: "Tunggakan >= 3 Minggu", prompt: "Tunggakan lebih dari 3 minggu" },
        ],
      };
    }

    // 11. Q&A: Pencarian nama mahasiswa
    const directStudent = findStudentMatch(q, students);
    if (directStudent) {
      const arrearData = arrearsList.find((a) => a.student.id === directStudent.id);
      const studentPayments = payments.filter((p) => p.student_id === directStudent.id);
      const totalPaid = studentPayments.reduce((sum, p) => sum + p.amount, 0);

      if (!directStudent.is_active) {
        return {
          id,
          sender: "bot",
          text: `Mahasiswa ${directStudent.full_name} (NIM: ${directStudent.nim}) berstatus NONAKTIF.`,
          timestamp: ts,
        };
      }

      if (!arrearData || arrearData.arrearsAmount === 0) {
        return {
          id,
          sender: "bot",
          text:
            `Status ${directStudent.full_name} (NIM: ${directStudent.nim}) adalah LUNAS!\n\n` +
            `• Total iuran terbayar: ${formatRupiah(totalPaid)}\n` +
            `• Jumlah transaksi pembayaran: ${studentPayments.length} kali\n` +
            `• Tunggakan: Rp 0`,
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
        text:
          `Data ${directStudent.full_name} (NIM: ${directStudent.nim}):\n\n` +
          `• Status: MENUNGGAK\n` +
          `• Sisa tunggakan: ${formatRupiah(arrearData.arrearsAmount)}\n` +
          `• Durasi belum bayar: ${arrearData.unpaidWeeks} bulan\n` +
          `• Sudah dibayar: ${formatRupiah(
            arrearData.totalPaid
          )} dari total wajib ${formatRupiah(arrearData.totalRequired)}\n` +
          `• Pembayaran terakhir: ${
            arrearData.lastPaymentDate
              ? formatDateID(arrearData.lastPaymentDate)
              : "Belum pernah"
          }`,
        timestamp: ts,
        highlight: {
          type: "warning",
          data: [
            { label: "Status", value: "MENUNGGAK" },
            {
              label: "Tunggakan",
              value: formatRupiah(arrearData.arrearsAmount),
            },
            { label: "Durasi", value: `${arrearData.unpaidWeeks} bln` },
          ],
        },
        quickActions: [
          {
            label: `Catat Bayar ${directStudent.full_name.split(" ")[0]}`,
            prompt: `Catat kas ${directStudent.full_name.split(" ")[0]} 10rb`,
          },
        ],
      };
    }

    // Default Fallback
    return {
      id,
      sender: "bot",
      text:
        `Saya siap membantu tugas pembukuan Anda. Anda bisa mengetik instruksi langsung:\n\n` +
        `• Catat pembayaran: "Catat kas Adam 10rb"\n` +
        `• Catat pengeluaran: "Catat pengeluaran beli spidol 15rb"\n` +
        `• Hapus transaksi: "Hapus pembayaran Adam" / "Hapus pengeluaran fotokopi"\n` +
        `• Ubah transaksi: "Ubah pembayaran Adam jadi 10rb"\n` +
        `• Unduh laporan: "Unduh laporan Word" atau "Unduh laporan Excel"\n` +
        `• Informasi kas: "Berapa sisa saldo kas?" atau "Siapa yang menunggak?"`,
      timestamp: ts,
      quickActions: [
        { label: "Catat kas Adam 10rb", prompt: "Catat kas Adam 10rb" },
        {
          label: "Catat pengeluaran beli spidol",
          prompt: "Catat pengeluaran beli spidol 15rb",
        },
        { label: "Unduh laporan Word", prompt: "Unduh laporan Word" },
        { label: "Unduh laporan Excel", prompt: "Unduh laporan Excel" },
      ],
    };
  }

  function handleSend(customPrompt?: string) {
    const textToSend = customPrompt || input;
    if (!textToSend.trim() || isTyping) return;

    const userMsg: ChatMessage = {
      id: `msg-user-${Date.now()}`,
      sender: "user",
      text: textToSend.trim(),
      timestamp: getTimeString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    setTimeout(() => {
      const botAnswer = generateAnswer(textToSend);
      setMessages((prev) => [...prev, botAnswer]);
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
      {/* Floating Trigger Button di pojok kanan bawah (di atas bottom-nav saat mobile) */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Buka Asisten Kas Cerdas"
        className="fixed bottom-20 right-4 z-30 inline-flex h-11 items-center gap-2 rounded-full bg-brand-600 px-4 text-xs font-semibold text-neutral-0 shadow-elevated transition-transform hover:scale-105 hover:bg-brand-700 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 sm:bottom-6 sm:right-6"
      >
        <Sparkles className="h-4 w-4 animate-pulse text-warning-400" />
        <span>Tanya Asisten</span>
      </button>

      {/* Floating Chat Modal Panel */}
      {isOpen && (
        <>
          {/* Mobile backdrop */}
          <div
            className="fixed inset-0 z-40 bg-neutral-900/40 backdrop-blur-xs sm:hidden"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-label="Asisten Cerdas Kas Kelas"
            className="fixed inset-x-0 bottom-0 top-12 z-50 flex flex-col overflow-hidden rounded-t-2xl border-t border-neutral-200 bg-neutral-0 shadow-2xl sm:inset-x-auto sm:top-auto sm:bottom-6 sm:right-6 sm:h-[560px] sm:w-[400px] sm:rounded-2xl sm:border"
          >
          {/* Header Panel */}
          <div className="flex h-14 items-center justify-between border-b border-neutral-200 bg-brand-600 px-4 text-neutral-0">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-0/15">
                <Bot className="h-5 w-5 text-neutral-0" />
              </div>
              <div className="flex flex-col leading-tight">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-semibold">
                    Asisten Kas Cerdas
                  </span>
                  <span className="inline-block h-2 w-2 rounded-full bg-success-400" />
                </div>
                <span className="text-[11px] text-brand-100">
                  {settings.class_name} · Operasi Langsung Aktif
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleResetChat}
                title="Mulai percakapan baru"
                className="rounded-md p-1.5 text-brand-100 transition-colors hover:bg-neutral-0/15 hover:text-neutral-0"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Tutup asisten"
                className="rounded-md p-1.5 text-brand-100 transition-colors hover:bg-neutral-0/15 hover:text-neutral-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Quick Prompts Carousel Bar */}
          <div className="flex gap-1.5 overflow-x-auto border-b border-neutral-100 bg-neutral-25 px-3 py-2 no-scrollbar">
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

                    {/* Kartu Aksi Interaktif (Action Card) */}
                    {msg.action && (
                      <div className="mt-3 rounded-lg border border-neutral-200 bg-neutral-0 p-3 shadow-xs text-neutral-900 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 font-semibold text-xs">
                            {msg.action.type.startsWith("create") && (
                              <PlusCircle className="h-4 w-4 text-brand-600 shrink-0" />
                            )}
                            {msg.action.type.startsWith("delete") && (
                              <Trash2 className="h-4 w-4 text-danger-600 shrink-0" />
                            )}
                            {msg.action.type.startsWith("update") && (
                              <Pencil className="h-4 w-4 text-brand-600 shrink-0" />
                            )}
                            {msg.action.type === "download" && (
                              <Download className="h-4 w-4 text-brand-600 shrink-0" />
                            )}
                            <span className="truncate">{msg.action.title}</span>
                          </div>

                          {msg.action.status === "pending" && (
                            <span className="shrink-0 inline-flex items-center rounded-full bg-warning-50 px-2 py-0.5 text-[10px] font-semibold text-warning-700 border border-warning-200">
                              Perlu Konfirmasi
                            </span>
                          )}
                          {msg.action.status === "executing" && (
                            <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-semibold text-brand-700 border border-brand-200">
                              <Loader2 className="h-3 w-3 animate-spin" />
                              Memproses...
                            </span>
                          )}
                          {msg.action.status === "success" && (
                            <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-success-50 px-2 py-0.5 text-[10px] font-semibold text-success-700 border border-success-200">
                              <CheckCircle2 className="h-3 w-3" />
                              Berhasil
                            </span>
                          )}
                          {msg.action.status === "cancelled" && (
                            <span className="shrink-0 inline-flex items-center rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-medium text-neutral-600">
                              Dibatalkan
                            </span>
                          )}
                          {msg.action.status === "error" && (
                            <span className="shrink-0 inline-flex items-center rounded-full bg-danger-50 px-2 py-0.5 text-[10px] font-semibold text-danger-700 border border-danger-200">
                              Gagal
                            </span>
                          )}
                        </div>

                        {/* Rincian Data */}
                        {msg.action.details && msg.action.details.length > 0 && (
                          <div className="rounded-md bg-neutral-25 p-2 space-y-1 text-[11px] border border-neutral-100">
                            {msg.action.details.map((d, i) => (
                              <div key={i} className="flex justify-between items-center">
                                <span className="text-neutral-500">{d.label}:</span>
                                <span className="font-semibold text-neutral-900">{d.value}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {msg.action.errorMessage && (
                          <p className="text-[11px] text-danger-600 font-medium">
                            {msg.action.errorMessage}
                          </p>
                        )}

                        {/* Tombol Konfirmasi Aksi */}
                        {msg.action.status === "pending" && (
                          <div className="flex items-center gap-2 pt-1 border-t border-neutral-100">
                            <button
                              type="button"
                              onClick={() => handleExecuteAction(msg.id, msg.action!)}
                              className={`flex-1 rounded-md py-1.5 px-3 text-xs font-semibold text-neutral-0 transition-colors ${
                                msg.action.type.startsWith("delete")
                                  ? "bg-danger-600 hover:bg-danger-700"
                                  : "bg-brand-600 hover:bg-brand-700"
                              }`}
                            >
                              {msg.action.type.startsWith("delete")
                                ? "Ya, Hapus Sekarang"
                                : msg.action.type.startsWith("update")
                                  ? "Simpan Perubahan"
                                  : "Konfirmasi Simpan"}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCancelAction(msg.id)}
                              className="rounded-md border border-neutral-300 py-1.5 px-3 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
                            >
                              Batal
                            </button>
                          </div>
                        )}

                        {/* Tombol Unduh Berkas Langsung */}
                        {msg.action.type === "download" && (
                          <div className="flex flex-col gap-1.5 pt-1 border-t border-neutral-100">
                            <button
                              type="button"
                              onClick={() => triggerDownload("docx")}
                              className="inline-flex items-center justify-center gap-2 rounded-md bg-brand-600 py-1.5 px-3 text-xs font-semibold text-neutral-0 hover:bg-brand-700 transition-colors cursor-pointer"
                            >
                              <FileText className="h-3.5 w-3.5" />
                              <span>Unduh Word (.docx)</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => triggerDownload("xlsx")}
                              className="inline-flex items-center justify-center gap-2 rounded-md border border-neutral-300 bg-neutral-0 py-1.5 px-3 text-xs font-semibold text-neutral-800 hover:bg-neutral-50 transition-colors cursor-pointer"
                            >
                              <FileSpreadsheet className="h-3.5 w-3.5 text-success-700" />
                              <span>Unduh Excel (.xlsx)</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => triggerDownload("pdf")}
                              className="inline-flex items-center justify-center gap-2 rounded-md border border-neutral-300 bg-neutral-0 py-1.5 px-3 text-xs font-semibold text-neutral-800 hover:bg-neutral-50 transition-colors cursor-pointer"
                            >
                              <FileText className="h-3.5 w-3.5 text-danger-700" />
                              <span>Unduh PDF (.pdf)</span>
                            </button>
                          </div>
                        )}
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
                  Asisten sedang memproses permintaan...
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
                aria-label="Pesan untuk Asisten Kas Cerdas"
                placeholder="Ketik instruksi: 'catat kas...', 'unduh laporan...', 'hapus...'"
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
                aria-label="Kirim instruksi"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-brand-600 text-neutral-0 transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-400 cursor-pointer"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
        </>
      )}
    </>
  );
}
