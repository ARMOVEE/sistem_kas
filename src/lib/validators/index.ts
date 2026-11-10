import { z } from "zod";
import { DEFAULT_MONTHLY_IURAN } from "@/lib/kas/constants";

function isValidISODate(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export const checkStatusSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Nama wajib diisi.")
    .max(120, "Nama terlalu panjang."),
  nim: z
    .string()
    .trim()
    .regex(/^[0-9]{5,15}$/, "NIM hanya boleh berisi angka (5-15 digit)."),
});

export const studentSchema = z.object({
  nim: z
    .string()
    .trim()
    .regex(/^[0-9]{5,15}$/, "NIM wajib berupa angka (5-15 digit)."),
  full_name: z
    .string()
    .trim()
    .min(2, "Nama mahasiswa minimal 2 karakter.")
    .max(120, "Nama mahasiswa maksimal 120 karakter."),
  is_active: z.boolean().default(true),
});

export const paymentSchema = z.object({
  student_id: z.string().trim().min(1, "Mahasiswa wajib dipilih."),
  amount: z.coerce
    .number()
    .int("Nominal harus berupa bilangan bulat.")
    .min(1, "Nominal pembayaran minimal Rp 1.")
    .max(50_000_000, "Nominal pembayaran terlalu besar."),
  paid_at: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal bayar tidak valid (YYYY-MM-DD).")
    .refine(isValidISODate, "Tanggal pembayaran tidak valid."),
  note: z
    .string()
    .trim()
    .max(250, "Catatan maksimal 250 karakter.")
    .optional()
    .nullable(),
});

export const kasSettingsSchema = z.object({
  weekly_amount: z.coerce
    .number()
    .int("Nominal kas harus berupa bilangan bulat.")
    .min(1, "Nominal kas minimal Rp 1.")
    .max(10_000_000, "Nominal kas terlalu besar.")
    .default(DEFAULT_MONTHLY_IURAN),
  start_date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal mulai tidak valid (YYYY-MM-DD).")
    .refine(isValidISODate, "Tanggal mulai tidak valid."),
  class_name: z
    .string()
    .trim()
    .min(2, "Nama kelas minimal 2 karakter.")
    .max(80, "Nama kelas maksimal 80 karakter.")
    .default("Kelas C3.25"),
  initial_balance: z.coerce
    .number()
    .int("Saldo awal harus berupa bilangan bulat.")
    .min(0, "Saldo awal tidak boleh bernilai negatif.")
    .max(500_000_000, "Saldo awal terlalu besar.")
    .default(0),
  initial_balance_note: z
    .string()
    .trim()
    .max(250, "Catatan saldo awal maksimal 250 karakter.")
    .optional()
    .nullable(),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Format email tidak valid.").max(120),
  password: z
    .string()
    .min(8, "Password minimal 8 karakter.")
    .max(128, "Password maksimal 128 karakter."),
});

export const expenseSchema = z.object({
  amount: z.coerce
    .number()
    .int("Nominal harus berupa bilangan bulat.")
    .min(1, "Nominal pengeluaran minimal Rp 1.")
    .max(50_000_000, "Nominal pengeluaran terlalu besar."),
  spent_at: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal pengeluaran tidak valid (YYYY-MM-DD).")
    .refine(isValidISODate, "Tanggal pengeluaran tidak valid."),
  category: z
    .string()
    .trim()
    .min(2, "Kategori minimal 2 karakter.")
    .max(60, "Kategori maksimal 60 karakter.")
    .default("Operasional"),
  description: z
    .string()
    .trim()
    .min(3, "Keterangan pengeluaran minimal 3 karakter.")
    .max(250, "Keterangan pengeluaran maksimal 250 karakter."),
});
