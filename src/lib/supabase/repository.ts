import "server-only";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { Expense, KasSettings, Payment, Student } from "@/types";
import { createAdminSupabaseClient } from "./admin";
import { isSupabaseConfigured } from "./client";
import {
  INITIAL_EXPENSES_C325,
  INITIAL_KAS_SETTINGS,
  INITIAL_PAYMENTS_C325,
  INITIAL_STUDENTS_C325,
} from "./seed-data";

interface LocalDatabaseSchema {
  settings: KasSettings;
  students: Student[];
  payments: Payment[];
  expenses: Expense[];
}

const LOCAL_DB_PATH = path.join(process.cwd(), ".local-db.json");

function readLocalDb(): LocalDatabaseSchema {
  try {
    if (fs.existsSync(LOCAL_DB_PATH)) {
      const raw = fs.readFileSync(LOCAL_DB_PATH, "utf-8");
      const parsed = JSON.parse(raw) as Partial<LocalDatabaseSchema>;
      if (parsed.settings && Array.isArray(parsed.students) && Array.isArray(parsed.payments)) {
        return {
          settings: {
            ...INITIAL_KAS_SETTINGS,
            ...parsed.settings,
          },
          students: parsed.students,
          payments: parsed.payments,
          expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
        };
      }
    }
  } catch {
    // Fallback ke initial seed jika file rusak
  }

  const initial: LocalDatabaseSchema = {
    settings: { ...INITIAL_KAS_SETTINGS },
    students: INITIAL_STUDENTS_C325.map((s) => ({ ...s })),
    payments: INITIAL_PAYMENTS_C325.map((p) => ({ ...p })),
    expenses: INITIAL_EXPENSES_C325.map((e) => ({ ...e })),
  };

  try {
    writeLocalDb(initial);
  } catch {
    // Inisialisasi awal read-only dapat ditoleransi
  }
  return initial;
}

function assertProductionSupabaseConfig(): void {
  const isProd = Boolean(process.env.VERCEL || process.env.NODE_ENV === "production");
  if (isProd) {
    if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error(
        "Konfigurasi Supabase produksi tidak lengkap. Wajib mengatur NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, dan SUPABASE_SERVICE_ROLE_KEY di Environment Variables Vercel. Mode file lokal (.local-db.json) dilarang pada serverless produksi."
      );
    }
  }
}

export function isUsingSupabase(): boolean {
  assertProductionSupabaseConfig();
  return Boolean(
    isSupabaseConfigured() &&
      Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY)
  );
}

function writeLocalDb(data: LocalDatabaseSchema): void {
  assertProductionSupabaseConfig();
  try {
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    if (process.env.VERCEL) {
      throw new Error(
        "Lingkungan Vercel bersifat read-only. Wajib mengisi SUPABASE_SERVICE_ROLE_KEY di Vercel Settings -> Environment Variables agar perubahan tersimpan ke Supabase."
      );
    }
    throw new Error(
      `Gagal menulis database lokal: ${err instanceof Error ? err.message : String(err)}`
    );
  }
}

export async function getKasSettings(): Promise<KasSettings> {
  if (isUsingSupabase()) {
    const supabase = createAdminSupabaseClient();
    const { data, error } = await supabase
      .from("kas_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (!error && data) {
      return {
        id: data.id,
        weekly_amount: Number(data.weekly_amount),
        start_date: String(data.start_date),
        class_name: data.class_name || "Kelas C3.25",
        updated_at: String(data.updated_at),
        initial_balance: Number(data.initial_balance || 0),
        initial_balance_note: data.initial_balance_note || null,
      };
    }
  }

  const localSettings = readLocalDb().settings;
  return {
    ...localSettings,
    initial_balance: Number(localSettings.initial_balance || 0),
    initial_balance_note: localSettings.initial_balance_note || null,
  };
}

export async function updateKasSettingsRepo(input: {
  weekly_amount: number;
  start_date: string;
  class_name?: string;
  initial_balance?: number;
  initial_balance_note?: string | null;
}): Promise<KasSettings> {
  const now = new Date().toISOString();
  if (isUsingSupabase()) {
    const supabase = createAdminSupabaseClient();
    const payload = {
      id: 1,
      weekly_amount: input.weekly_amount,
      start_date: input.start_date,
      class_name: input.class_name || "Kelas C3.25",
      initial_balance: input.initial_balance ?? 0,
      initial_balance_note: input.initial_balance_note ?? null,
      updated_at: now,
    };
    const { data, error } = await supabase
      .from("kas_settings")
      .upsert(payload)
      .select("*")
      .single();

    if (error) {
      throw new Error("Gagal menyimpan pengaturan kas ke database.");
    }
    return {
      id: data.id,
      weekly_amount: Number(data.weekly_amount),
      start_date: String(data.start_date),
      class_name: data.class_name || "Kelas C3.25",
      updated_at: String(data.updated_at),
      initial_balance: Number(data.initial_balance || 0),
      initial_balance_note: data.initial_balance_note || null,
    };
  }

  const db = readLocalDb();
  db.settings = {
    ...db.settings,
    weekly_amount: input.weekly_amount,
    start_date: input.start_date,
    class_name: input.class_name || db.settings.class_name || "Kelas C3.25",
    initial_balance:
      input.initial_balance !== undefined
        ? input.initial_balance
        : (db.settings.initial_balance || 0),
    initial_balance_note:
      input.initial_balance_note !== undefined
        ? input.initial_balance_note
        : (db.settings.initial_balance_note || null),
    updated_at: now,
  };
  writeLocalDb(db);
  return db.settings;
}

export async function getAllStudents(): Promise<Student[]> {
  if (isUsingSupabase()) {
    const supabase = createAdminSupabaseClient();
    const { data, error } = await supabase
      .from("students")
      .select("*")
      .order("full_name", { ascending: true });

    if (error) {
      throw new Error("Gagal mengambil daftar mahasiswa.");
    }
    return (data || []) as Student[];
  }

  const db = readLocalDb();
  return [...db.students].sort((a, b) => a.full_name.localeCompare(b.full_name, "id"));
}

export async function getStudentByNim(nim: string): Promise<Student | null> {
  if (isUsingSupabase()) {
    const supabase = createAdminSupabaseClient();
    const { data, error } = await supabase
      .from("students")
      .select("*")
      .eq("nim", nim)
      .maybeSingle();

    if (error || !data) return null;
    return data as Student;
  }

  const db = readLocalDb();
  return db.students.find((s) => s.nim === nim) ?? null;
}

export async function getStudentById(id: string): Promise<Student | null> {
  if (isUsingSupabase()) {
    const supabase = createAdminSupabaseClient();
    const { data, error } = await supabase
      .from("students")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error || !data) return null;
    return data as Student;
  }

  const db = readLocalDb();
  return db.students.find((s) => s.id === id) ?? null;
}

export async function createStudentRepo(input: {
  nim: string;
  full_name: string;
}): Promise<Student> {
  if (isUsingSupabase()) {
    const supabase = createAdminSupabaseClient();
    const { data, error } = await supabase
      .from("students")
      .insert({
        nim: input.nim,
        full_name: input.full_name,
        is_active: true,
      })
      .select("*")
      .single();

    if (error) {
      if (error.code === "23505") {
        throw new Error(`NIM ${input.nim} sudah terdaftar.`);
      }
      throw new Error("Gagal menambahkan mahasiswa baru.");
    }
    return data as Student;
  }

  const db = readLocalDb();
  if (db.students.some((s) => s.nim === input.nim)) {
    throw new Error(`NIM ${input.nim} sudah terdaftar.`);
  }

  const newStudent: Student = {
    id: `c325-${crypto.randomUUID().slice(0, 8)}`,
    nim: input.nim,
    full_name: input.full_name,
    is_active: true,
    created_at: new Date().toISOString(),
  };

  db.students.push(newStudent);
  writeLocalDb(db);
  return newStudent;
}

export async function updateStudentRepo(input: {
  id: string;
  nim: string;
  full_name: string;
  is_active: boolean;
}): Promise<Student> {
  if (isUsingSupabase()) {
    const supabase = createAdminSupabaseClient();
    const { data, error } = await supabase
      .from("students")
      .update({
        nim: input.nim,
        full_name: input.full_name,
        is_active: input.is_active,
      })
      .eq("id", input.id)
      .select("*")
      .single();

    if (error) {
      if (error.code === "23505") {
        throw new Error(`NIM ${input.nim} sudah digunakan mahasiswa lain.`);
      }
      throw new Error("Gagal memperbarui data mahasiswa.");
    }
    return data as Student;
  }

  const db = readLocalDb();
  const idx = db.students.findIndex((s) => s.id === input.id);
  if (idx === -1) {
    throw new Error("Data mahasiswa tidak ditemukan.");
  }

  if (db.students.some((s, i) => i !== idx && s.nim === input.nim)) {
    throw new Error(`NIM ${input.nim} sudah digunakan mahasiswa lain.`);
  }

  db.students[idx] = {
    ...db.students[idx],
    nim: input.nim,
    full_name: input.full_name,
    is_active: input.is_active,
  };
  writeLocalDb(db);
  return db.students[idx];
}

export async function getPaymentsByStudentId(studentId: string): Promise<Payment[]> {
  if (isUsingSupabase()) {
    const supabase = createAdminSupabaseClient();
    const { data, error } = await supabase
      .from("payments")
      .select("*")
      .eq("student_id", studentId)
      .order("paid_at", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error("Gagal mengambil riwayat pembayaran.");
    }
    return (data || []) as Payment[];
  }

  const db = readLocalDb();
  return db.payments
    .filter((p) => p.student_id === studentId)
    .sort((a, b) => {
      if (a.paid_at !== b.paid_at) return b.paid_at.localeCompare(a.paid_at);
      return b.created_at.localeCompare(a.created_at);
    });
}

export async function getAllPayments(): Promise<Payment[]> {
  if (isUsingSupabase()) {
    const supabase = createAdminSupabaseClient();
    const { data, error } = await supabase
      .from("payments")
      .select("*, student:students(nim, full_name)")
      .order("paid_at", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error("Gagal mengambil daftar pembayaran.");
    }
    return (data || []) as Payment[];
  }

  const db = readLocalDb();
  const studentMap = new Map(db.students.map((s) => [s.id, s]));
  return db.payments
    .map((p) => {
      const st = studentMap.get(p.student_id);
      return {
        ...p,
        student: st ? { nim: st.nim, full_name: st.full_name } : undefined,
      };
    })
    .sort((a, b) => {
      if (a.paid_at !== b.paid_at) return b.paid_at.localeCompare(a.paid_at);
      return b.created_at.localeCompare(a.created_at);
    });
}

export async function createPaymentRepo(input: {
  student_id: string;
  amount: number;
  paid_at: string;
  note: string | null;
  created_by: string | null;
}): Promise<Payment> {
  if (isUsingSupabase()) {
    const supabase = createAdminSupabaseClient();
    const { data, error } = await supabase
      .from("payments")
      .insert({
        student_id: input.student_id,
        amount: input.amount,
        paid_at: input.paid_at,
        note: input.note,
        created_by: input.created_by,
      })
      .select("*, student:students(nim, full_name)")
      .single();

    if (error) {
      throw new Error("Gagal menyimpan transaksi pembayaran.");
    }
    return data as Payment;
  }

  const db = readLocalDb();
  const student = db.students.find((s) => s.id === input.student_id);
  if (!student) {
    throw new Error("Mahasiswa tidak ditemukan.");
  }

  const newPayment: Payment = {
    id: `pay-${crypto.randomUUID().slice(0, 8)}`,
    student_id: input.student_id,
    amount: input.amount,
    paid_at: input.paid_at,
    note: input.note,
    created_by: input.created_by,
    created_at: new Date().toISOString(),
    student: {
      nim: student.nim,
      full_name: student.full_name,
    },
  };

  db.payments.push(newPayment);
  writeLocalDb(db);
  return newPayment;
}

export async function updatePaymentRepo(input: {
  id: string;
  student_id: string;
  amount: number;
  paid_at: string;
  note: string | null;
}): Promise<Payment> {
  if (isUsingSupabase()) {
    const supabase = createAdminSupabaseClient();
    const { data, error } = await supabase
      .from("payments")
      .update({
        student_id: input.student_id,
        amount: input.amount,
        paid_at: input.paid_at,
        note: input.note,
      })
      .eq("id", input.id)
      .select("*, student:students(nim, full_name)")
      .single();

    if (error) {
      throw new Error("Gagal memperbarui transaksi pembayaran.");
    }
    return data as Payment;
  }

  const db = readLocalDb();
  const idx = db.payments.findIndex((p) => p.id === input.id);
  if (idx === -1) {
    throw new Error("Transaksi pembayaran tidak ditemukan.");
  }
  const student = db.students.find((s) => s.id === input.student_id);
  if (!student) {
    throw new Error("Mahasiswa tidak ditemukan.");
  }

  db.payments[idx] = {
    ...db.payments[idx],
    student_id: input.student_id,
    amount: input.amount,
    paid_at: input.paid_at,
    note: input.note,
  };
  writeLocalDb(db);
  return {
    ...db.payments[idx],
    student: { nim: student.nim, full_name: student.full_name },
  };
}

export async function deletePaymentRepo(id: string): Promise<void> {
  if (isUsingSupabase()) {
    const supabase = createAdminSupabaseClient();
    const { data, error } = await supabase
      .from("payments")
      .delete()
      .eq("id", id)
      .select("id");

    if (error) {
      throw new Error("Gagal menghapus transaksi pembayaran dari database.");
    }
    if (!data || data.length === 0) {
      throw new Error(
        "Transaksi pembayaran tidak ditemukan di database atau operasi tidak diizinkan."
      );
    }
    return;
  }

  const db = readLocalDb();
  const nextPayments = db.payments.filter((p) => p.id !== id);
  if (nextPayments.length === db.payments.length) {
    throw new Error("Transaksi tidak ditemukan.");
  }
  db.payments = nextPayments;
  writeLocalDb(db);
}

// ============================================================
// PENGELUARAN KAS (EXPENSES)
// ============================================================

export async function getAllExpenses(): Promise<Expense[]> {
  if (isUsingSupabase()) {
    const supabase = createAdminSupabaseClient();
    const { data, error } = await supabase
      .from("expenses")
      .select("*")
      .order("spent_at", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error("Gagal mengambil daftar pengeluaran kas.");
    }
    return (data || []) as Expense[];
  }

  const db = readLocalDb();
  return (db.expenses || []).sort((a, b) => {
    if (a.spent_at !== b.spent_at) return b.spent_at.localeCompare(a.spent_at);
    return b.created_at.localeCompare(a.created_at);
  });
}

export async function createExpenseRepo(input: {
  amount: number;
  spent_at: string;
  category: string;
  description: string;
  created_by: string | null;
}): Promise<Expense> {
  if (isUsingSupabase()) {
    const supabase = createAdminSupabaseClient();
    const { data, error } = await supabase
      .from("expenses")
      .insert({
        amount: input.amount,
        spent_at: input.spent_at,
        category: input.category,
        description: input.description,
        created_by: input.created_by,
      })
      .select("*")
      .single();

    if (error) {
      throw new Error("Gagal menyimpan pengeluaran kas.");
    }
    return data as Expense;
  }

  const db = readLocalDb();
  const newExpense: Expense = {
    id: `exp-${crypto.randomUUID().slice(0, 8)}`,
    amount: input.amount,
    spent_at: input.spent_at,
    category: input.category,
    description: input.description,
    created_by: input.created_by,
    created_at: new Date().toISOString(),
  };

  db.expenses = db.expenses || [];
  db.expenses.push(newExpense);
  writeLocalDb(db);
  return newExpense;
}

export async function updateExpenseRepo(input: {
  id: string;
  amount: number;
  spent_at: string;
  category: string;
  description: string;
}): Promise<Expense> {
  if (isUsingSupabase()) {
    const supabase = createAdminSupabaseClient();
    const { data, error } = await supabase
      .from("expenses")
      .update({
        amount: input.amount,
        spent_at: input.spent_at,
        category: input.category,
        description: input.description,
      })
      .eq("id", input.id)
      .select("*")
      .single();

    if (error) {
      throw new Error("Gagal memperbarui pengeluaran kas.");
    }
    return data as Expense;
  }

  const db = readLocalDb();
  db.expenses = db.expenses || [];
  const idx = db.expenses.findIndex((e) => e.id === input.id);
  if (idx === -1) {
    throw new Error("Pengeluaran kas tidak ditemukan.");
  }

  db.expenses[idx] = {
    ...db.expenses[idx],
    amount: input.amount,
    spent_at: input.spent_at,
    category: input.category,
    description: input.description,
  };
  writeLocalDb(db);
  return db.expenses[idx];
}

export async function deleteExpenseRepo(id: string): Promise<void> {
  if (isUsingSupabase()) {
    const supabase = createAdminSupabaseClient();
    const { data, error } = await supabase
      .from("expenses")
      .delete()
      .eq("id", id)
      .select("id");

    if (error) {
      throw new Error("Gagal menghapus pengeluaran kas dari database.");
    }
    if (!data || data.length === 0) {
      throw new Error(
        "Pengeluaran kas tidak ditemukan di database atau operasi tidak diizinkan."
      );
    }
    return;
  }

  const db = readLocalDb();
  db.expenses = db.expenses || [];
  const nextExpenses = db.expenses.filter((e) => e.id !== id);
  if (nextExpenses.length === db.expenses.length) {
    throw new Error("Pengeluaran kas tidak ditemukan.");
  }
  db.expenses = nextExpenses;
  writeLocalDb(db);
}


