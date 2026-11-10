"use client";

import React, { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Expense } from "@/types";
import { formatRupiah, formatShortDateID } from "@/lib/utils/format";
import { getPeriodBounds } from "@/lib/kas/period";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Dialog } from "@/components/ui/Dialog";
import { Toast } from "@/components/ui/Toast";
import { SummaryCard } from "@/components/ui/SummaryCard";
import { ExportButton } from "@/components/admin/ExportButton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/Table";
import {
  createExpenseAction,
  deleteExpenseAction,
  updateExpenseAction,
} from "./actions";
import { Plus, Search, Receipt, ArrowUpDown } from "lucide-react";

interface ExpensesClientProps {
  initialExpenses: Expense[];
  todayISO: string;
  classNameLabel: string;
  isReadOnly?: boolean;
}

const EXPENSE_CATEGORIES = [
  "Konsumsi",
  "ATK/Fotokopi",
  "Kegiatan",
  "Sosial",
  "Operasional",
  "Lainnya",
] as const;

type PeriodFilter = "ALL" | "MONTH" | "PREV_MONTH";

function getCategoryBadgeClass(category: string): string {
  switch (category) {
    case "Konsumsi":
      return "border-warning-200 bg-warning-50 text-warning-700";
    case "ATK/Fotokopi":
      return "border-brand-200 bg-brand-50 text-brand-700";
    case "Kegiatan":
      return "border-purple-200 bg-purple-50 text-purple-700";
    case "Sosial":
      return "border-success-200 bg-success-50 text-success-700";
    case "Operasional":
      return "border-neutral-300 bg-neutral-100 text-neutral-800";
    default:
      return "border-neutral-200 bg-neutral-50 text-neutral-600";
  }
}

export function ExpensesClient({
  initialExpenses,
  todayISO,
  classNameLabel,
  isReadOnly = false,
}: ExpensesClientProps) {
  const router = useRouter();
  const [deletedExpenseIds, setDeletedExpenseIds] = useState<Set<string>>(new Set());
  const [expenses, setExpenses] = useState<Expense[]>(initialExpenses);
  const [search, setSearch] = useState("");
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>("MONTH");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");

  useEffect(() => {
    setExpenses(initialExpenses.filter((e) => !deletedExpenseIds.has(e.id)));
  }, [initialExpenses, deletedExpenseIds]);

  // Dialog Catat Pengeluaran Baru
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [spentAt, setSpentAt] = useState(todayISO);
  const [category, setCategory] = useState<string>("Operasional");
  const [description, setDescription] = useState("");
  const [addError, setAddError] = useState<string | null>(null);

  // Dialog Ubah Pengeluaran
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [editAmount, setEditAmount] = useState("");
  const [editSpentAt, setEditSpentAt] = useState("");
  const [editCategory, setEditCategory] = useState<string>("Operasional");
  const [editDescription, setEditDescription] = useState("");
  const [editError, setEditError] = useState<string | null>(null);

  // Dialog Hapus Pengeluaran
  const [deletingExpense, setDeletingExpense] = useState<Expense | null>(null);

  // Toast
  const [toast, setToast] = useState<{
    isOpen: boolean;
    message: string;
    variant: "success" | "error";
  }>({
    isOpen: false,
    message: "",
    variant: "success",
  });

  const [isPending, startTransition] = useTransition();

  const bounds = useMemo(() => {
    const monthRange = getPeriodBounds("month", todayISO);

    // Bulan lalu
    const [yearStr, monthStr] = todayISO.split("-");
    const currentYear = Number(yearStr);
    const currentMonth = Number(monthStr);
    const prevMonthYear = currentMonth === 1 ? currentYear - 1 : currentYear;
    const prevMonthNum = currentMonth === 1 ? 12 : currentMonth - 1;
    const prevMonthRefDate = `${prevMonthYear}-${String(prevMonthNum).padStart(2, "0")}-15`;
    const prevMonthRange = getPeriodBounds("month", prevMonthRefDate);

    return {
      monthStart: monthRange.startDate,
      monthEnd: monthRange.endDate,
      prevMonthStart: prevMonthRange.startDate,
      prevMonthEnd: prevMonthRange.endDate,
    };
  }, [todayISO]);

  // Ringkasan metrik
  const metrics = useMemo(() => {
    let monthTotal = 0;
    let monthCount = 0;
    let allTotal = 0;

    for (const exp of expenses) {
      allTotal += exp.amount;
      if (exp.spent_at >= bounds.monthStart && exp.spent_at <= bounds.monthEnd) {
        monthTotal += exp.amount;
        monthCount++;
      }
    }

    return {
      monthTotal,
      monthCount,
      allTotal,
      allCount: expenses.length,
    };
  }, [expenses, bounds]);

  // Data filter
  const filteredExpenses = useMemo(() => {
    const q = search.trim().toLowerCase();

    return expenses.filter((item) => {
      // Filter periode
      if (periodFilter === "MONTH") {
        if (item.spent_at < bounds.monthStart || item.spent_at > bounds.monthEnd) {
          return false;
        }
      } else if (periodFilter === "PREV_MONTH") {
        if (item.spent_at < bounds.prevMonthStart || item.spent_at > bounds.prevMonthEnd) {
          return false;
        }
      }

      // Filter kategori
      if (categoryFilter !== "ALL" && item.category !== categoryFilter) {
        return false;
      }

      // Pencarian kata kunci
      if (q) {
        const descMatch = item.description.toLowerCase().includes(q);
        const catMatch = item.category.toLowerCase().includes(q);
        return descMatch || catMatch;
      }

      return true;
    });
  }, [expenses, search, periodFilter, categoryFilter, bounds]);

  // Handler Submit Tambah
  function handleAddSubmit() {
    const numAmount = Number(amount.replace(/\D/g, ""));
    if (!numAmount || numAmount < 500) {
      setAddError("Nominal pengeluaran minimal Rp 500.");
      return;
    }
    if (!spentAt) {
      setAddError("Pilih tanggal pengeluaran.");
      return;
    }
    if (!description.trim() || description.trim().length < 3) {
      setAddError("Keterangan pengeluaran minimal 3 karakter.");
      return;
    }

    setAddError(null);
    const fd = new FormData();
    fd.set("amount", String(numAmount));
    fd.set("spent_at", spentAt);
    fd.set("category", category);
    fd.set("description", description.trim());

    startTransition(async () => {
      const res = await createExpenseAction(fd);
      if (res.success) {
        if (res.expense) {
          setExpenses((prev) => [res.expense!, ...prev]);
        }
        setIsAddOpen(false);
        setAmount("");
        setDescription("");
        setToast({
          isOpen: true,
          message: "Pengeluaran kas berhasil dicatat.",
          variant: "success",
        });
        router.refresh();
      } else {
        setAddError(res.error || "Gagal mencatat pengeluaran.");
      }
    });
  }

  // Handler Buka Edit
  function openEditDialog(item: Expense) {
    setEditingExpense(item);
    setEditAmount(String(item.amount));
    setEditSpentAt(item.spent_at);
    setEditCategory(item.category);
    setEditDescription(item.description);
    setEditError(null);
  }

  // Handler Submit Edit
  function handleEditSubmit() {
    if (!editingExpense) return;
    const numAmount = Number(editAmount.replace(/\D/g, ""));
    if (!numAmount || numAmount < 500) {
      setEditError("Nominal pengeluaran minimal Rp 500.");
      return;
    }
    if (!editSpentAt) {
      setEditError("Pilih tanggal pengeluaran.");
      return;
    }
    if (!editDescription.trim() || editDescription.trim().length < 3) {
      setEditError("Keterangan pengeluaran minimal 3 karakter.");
      return;
    }

    setEditError(null);
    const fd = new FormData();
    fd.set("id", editingExpense.id);
    fd.set("amount", String(numAmount));
    fd.set("spent_at", editSpentAt);
    fd.set("category", editCategory);
    fd.set("description", editDescription.trim());

    startTransition(async () => {
      const res = await updateExpenseAction(fd);
      if (res.success) {
        if (res.expense) {
          setExpenses((prev) =>
            prev.map((e) => (e.id === res.expense!.id ? res.expense! : e))
          );
        }
        setEditingExpense(null);
        setToast({
          isOpen: true,
          message: "Data pengeluaran berhasil diperbarui.",
          variant: "success",
        });
        router.refresh();
      } else {
        setEditError(res.error || "Gagal memperbarui pengeluaran.");
      }
    });
  }

  // Handler Hapus
  function handleDeleteSubmit() {
    if (!deletingExpense) return;
    const targetId = deletingExpense.id;
    const fd = new FormData();
    fd.set("id", targetId);

    startTransition(async () => {
      const res = await deleteExpenseAction(fd);
      if (res.success) {
        setDeletedExpenseIds((prev) => new Set(prev).add(targetId));
        setExpenses((prev) => prev.filter((e) => e.id !== targetId));
        setDeletingExpense(null);
        setToast({
          isOpen: true,
          message: "Data pengeluaran berhasil dihapus.",
          variant: "success",
        });
        router.refresh();
      } else {
        setToast({
          isOpen: true,
          message: res.error || "Gagal menghapus pengeluaran.",
          variant: "error",
        });
      }
    });
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900">
            Pengeluaran Kas ({classNameLabel})
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            Pencatatan uang keluar kas kelas untuk operasional, konsumsi, dan kegiatan.
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center justify-between gap-2.5 sm:w-auto sm:justify-end">
          {!isReadOnly && (
            <Button
              variant="primary"
              onClick={() => {
                setAddError(null);
                setAmount("");
                setDescription("");
                setSpentAt(todayISO);
                setCategory("Operasional");
                setIsAddOpen(true);
              }}
            >
              <Plus className="h-4 w-4 mr-1.5" aria-hidden="true" />
              <span>Catat pengeluaran</span>
            </Button>
          )}
          <div className="ml-auto sm:ml-0">
            <ExportButton period="month" refDate={todayISO} />
          </div>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          label="Pengeluaran Bulan Ini"
          value={formatRupiah(metrics.monthTotal)}
          helperText={`${metrics.monthCount} transaksi tercatat bulan ini`}
        />
        <SummaryCard
          label="Total Seluruh Pengeluaran"
          value={formatRupiah(metrics.allTotal)}
          helperText={`${metrics.allCount} transaksi keseluruhan`}
        />
        <SummaryCard
          label="Rata-rata per Pengeluaran"
          value={
            metrics.allCount > 0
              ? formatRupiah(Math.round(metrics.allTotal / metrics.allCount))
              : "Rp 0"
          }
          helperText="Rata-rata nominal per pencatatan"
        />
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col gap-3 rounded-lg border border-neutral-200 bg-neutral-0 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari keterangan atau kategori..."
            className="h-10 w-full rounded-md border border-neutral-300 bg-neutral-0 pl-9 pr-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Filter Periode */}
          <div className="inline-flex rounded-md border border-neutral-200 bg-neutral-50 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setPeriodFilter("MONTH")}
              className={`rounded px-3 py-1.5 font-medium transition-colors ${
                periodFilter === "MONTH"
                  ? "bg-neutral-0 text-brand-700 shadow-xs font-semibold"
                  : "text-neutral-600 hover:text-neutral-900"
              }`}
            >
              Bulan ini
            </button>
            <button
              type="button"
              onClick={() => setPeriodFilter("PREV_MONTH")}
              className={`rounded px-3 py-1.5 font-medium transition-colors ${
                periodFilter === "PREV_MONTH"
                  ? "bg-neutral-0 text-brand-700 shadow-xs font-semibold"
                  : "text-neutral-600 hover:text-neutral-900"
              }`}
            >
              Bulan lalu
            </button>
            <button
              type="button"
              onClick={() => setPeriodFilter("ALL")}
              className={`rounded px-3 py-1.5 font-medium transition-colors ${
                periodFilter === "ALL"
                  ? "bg-neutral-0 text-brand-700 shadow-xs font-semibold"
                  : "text-neutral-600 hover:text-neutral-900"
              }`}
            >
              Semua
            </button>
          </div>

          {/* Filter Kategori */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-9 rounded-md border border-neutral-300 bg-neutral-0 px-2.5 text-xs font-medium text-neutral-700 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          >
            <option value="ALL">Semua Kategori</option>
            {EXPENSE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Desktop & Tablet Table */}
      <div className="hidden sm:block overflow-hidden rounded-lg border border-neutral-200 bg-neutral-0 shadow-xs">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-32">Tanggal</TableHead>
              <TableHead className="w-36">Kategori</TableHead>
              <TableHead>Keperluan / Keterangan</TableHead>
              <TableHead isNumeric className="w-36">
                Nominal
              </TableHead>
              {!isReadOnly && <TableHead className="w-28 text-right">Aksi</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredExpenses.length > 0 ? (
              filteredExpenses.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="text-neutral-600 font-normal">
                    {formatShortDateID(item.spent_at)}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex h-6 items-center rounded-full border px-2.5 text-xs font-medium ${getCategoryBadgeClass(
                        item.category
                      )}`}
                    >
                      {item.category}
                    </span>
                  </TableCell>
                  <TableCell className="font-medium text-neutral-900">
                    {item.description}
                  </TableCell>
                  <TableCell isNumeric className="font-semibold text-neutral-900">
                    {formatRupiah(item.amount)}
                  </TableCell>
                  {!isReadOnly && (
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => openEditDialog(item)}
                          className="text-xs font-medium text-brand-600 hover:text-brand-700 cursor-pointer"
                        >
                          Ubah
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingExpense(item)}
                          className="text-xs font-medium text-danger-700 hover:underline cursor-pointer"
                        >
                          Hapus
                        </button>
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={isReadOnly ? 4 : 5}
                  className="py-12 text-center text-sm text-neutral-500"
                >
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Receipt className="h-8 w-8 text-neutral-400" />
                    <p className="font-medium text-neutral-700">
                      Belum ada data pengeluaran kas
                    </p>
                    <p className="text-xs text-neutral-500">
                      Klik tombol &quot;Catat pengeluaran&quot; untuk menambahkan bukti kas keluar.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Mobile Card List View */}
      <div className="sm:hidden rounded-lg border border-neutral-200 bg-neutral-0 divide-y divide-neutral-200">
        {filteredExpenses.length > 0 ? (
          filteredExpenses.map((item) => (
            <div key={item.id} className="p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span
                  className={`inline-flex h-6 items-center rounded-full border px-2.5 text-xs font-medium ${getCategoryBadgeClass(
                    item.category
                  )}`}
                >
                  {item.category}
                </span>
                <span className="font-bold text-neutral-900 text-sm">
                  {formatRupiah(item.amount)}
                </span>
              </div>
              <p className="text-sm font-medium text-neutral-900">
                {item.description}
              </p>
              <div className="flex items-center justify-between pt-1 text-xs text-neutral-500 border-t border-neutral-100">
                <span>{formatShortDateID(item.spent_at)}</span>
                {!isReadOnly && (
                  <div className="inline-flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => openEditDialog(item)}
                      className="font-medium text-brand-600 hover:text-brand-700 cursor-pointer"
                    >
                      Ubah
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingExpense(item)}
                      className="font-medium text-danger-700 hover:underline cursor-pointer"
                    >
                      Hapus
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="py-12 px-4 text-center text-sm text-neutral-500">
            <Receipt className="mx-auto h-8 w-8 text-neutral-400 mb-2" />
            <p className="font-medium text-neutral-700">
              Belum ada data pengeluaran kas
            </p>
            <p className="mt-1 text-xs text-neutral-500">
              Catat bukti kas keluar dengan tombol di atas.
            </p>
          </div>
        )}
      </div>

      {/* Dialog Catat Pengeluaran Baru */}
      <Dialog
        isOpen={isAddOpen}
        onClose={() => !isPending && setIsAddOpen(false)}
        title="Catat Pengeluaran Kas"
        description="Catat pengeluaran kas kelas untuk keperluan operasional dan kegiatan."
        primaryAction={{
          label: "Simpan pengeluaran",
          onClick: handleAddSubmit,
          isLoading: isPending,
          disabled: isPending,
        }}
        secondaryAction={{
          label: "Batal",
          onClick: () => setIsAddOpen(false),
          disabled: isPending,
        }}
      >
        <div className="space-y-4 py-2">
          {addError && (
            <div
              role="alert"
              className="rounded-md border border-danger-200 bg-danger-50 p-3 text-xs font-medium text-danger-700"
            >
              {addError}
            </div>
          )}

          <div>
            <label
              htmlFor="add-expense-amount"
              className="block text-xs font-medium text-neutral-700 mb-1"
            >
              Nominal Pengeluaran (Rp)
            </label>
            <Input
              id="add-expense-amount"
              type="number"
              min="500"
              step="500"
              placeholder="Contoh: 50000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              disabled={isPending}
              required
            />
          </div>

          <div>
            <label
              htmlFor="add-expense-category"
              className="block text-xs font-medium text-neutral-700 mb-1"
            >
              Kategori Pengeluaran
            </label>
            <select
              id="add-expense-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              disabled={isPending}
              className="h-10 w-full rounded-md border border-neutral-300 bg-neutral-0 px-3 text-sm text-neutral-900 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            >
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="add-expense-spent-at"
              className="block text-xs font-medium text-neutral-700 mb-1"
            >
              Tanggal Pengeluaran
            </label>
            <Input
              id="add-expense-spent-at"
              type="date"
              value={spentAt}
              onChange={(e) => setSpentAt(e.target.value)}
              disabled={isPending}
              required
            />
          </div>

          <div>
            <label
              htmlFor="add-expense-desc"
              className="block text-xs font-medium text-neutral-700 mb-1"
            >
              Keterangan / Keperluan
            </label>
            <textarea
              id="add-expense-desc"
              rows={3}
              placeholder="Contoh: Pembelian spidol whiteboard dan print absensi"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isPending}
              className="w-full rounded-md border border-neutral-300 bg-neutral-0 p-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              required
            />
          </div>
        </div>
      </Dialog>

      {/* Dialog Ubah Pengeluaran */}
      <Dialog
        isOpen={Boolean(editingExpense)}
        onClose={() => !isPending && setEditingExpense(null)}
        title="Ubah Data Pengeluaran"
        description="Perbarui informasi pengeluaran kas yang telah dicatat."
        primaryAction={{
          label: "Simpan perubahan",
          onClick: handleEditSubmit,
          isLoading: isPending,
          disabled: isPending,
        }}
        secondaryAction={{
          label: "Batal",
          onClick: () => setEditingExpense(null),
          disabled: isPending,
        }}
      >
        <div className="space-y-4 py-2">
          {editError && (
            <div
              role="alert"
              className="rounded-md border border-danger-200 bg-danger-50 p-3 text-xs font-medium text-danger-700"
            >
              {editError}
            </div>
          )}

          <div>
            <label
              htmlFor="edit-expense-amount"
              className="block text-xs font-medium text-neutral-700 mb-1"
            >
              Nominal Pengeluaran (Rp)
            </label>
            <Input
              id="edit-expense-amount"
              type="number"
              min="500"
              step="500"
              value={editAmount}
              onChange={(e) => setEditAmount(e.target.value)}
              disabled={isPending}
              required
            />
          </div>

          <div>
            <label
              htmlFor="edit-expense-category"
              className="block text-xs font-medium text-neutral-700 mb-1"
            >
              Kategori Pengeluaran
            </label>
            <select
              id="edit-expense-category"
              value={editCategory}
              onChange={(e) => setEditCategory(e.target.value)}
              disabled={isPending}
              className="h-10 w-full rounded-md border border-neutral-300 bg-neutral-0 px-3 text-sm text-neutral-900 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            >
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="edit-expense-spent-at"
              className="block text-xs font-medium text-neutral-700 mb-1"
            >
              Tanggal Pengeluaran
            </label>
            <Input
              id="edit-expense-spent-at"
              type="date"
              value={editSpentAt}
              onChange={(e) => setEditSpentAt(e.target.value)}
              disabled={isPending}
              required
            />
          </div>

          <div>
            <label
              htmlFor="edit-expense-desc"
              className="block text-xs font-medium text-neutral-700 mb-1"
            >
              Keterangan / Keperluan
            </label>
            <textarea
              id="edit-expense-desc"
              rows={3}
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              disabled={isPending}
              className="w-full rounded-md border border-neutral-300 bg-neutral-0 p-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              required
            />
          </div>
        </div>
      </Dialog>

      {/* Dialog Konfirmasi Hapus */}
      <Dialog
        isOpen={Boolean(deletingExpense)}
        onClose={() => !isPending && setDeletingExpense(null)}
        title="Hapus Pengeluaran Kas"
        description="Apakah Anda yakin ingin menghapus data pengeluaran ini? Tindakan ini tidak dapat dibatalkan."
        primaryAction={{
          label: "Hapus pengeluaran",
          onClick: handleDeleteSubmit,
          variant: "destructive",
          isLoading: isPending,
          disabled: isPending,
        }}
        secondaryAction={{
          label: "Batal",
          onClick: () => setDeletingExpense(null),
          disabled: isPending,
        }}
      >
        {deletingExpense && (
          <div className="rounded-md border border-neutral-200 bg-neutral-50 p-3 text-sm text-neutral-700 space-y-1">
            <p>
              <span className="font-medium text-neutral-900">Keterangan:</span>{" "}
              {deletingExpense.description}
            </p>
            <p>
              <span className="font-medium text-neutral-900">Nominal:</span>{" "}
              {formatRupiah(deletingExpense.amount)}
            </p>
            <p>
              <span className="font-medium text-neutral-900">Tanggal:</span>{" "}
              {formatShortDateID(deletingExpense.spent_at)}
            </p>
          </div>
        )}
      </Dialog>

      {/* Toast Notification */}
      <Toast
        isOpen={toast.isOpen}
        onClose={() => setToast((prev) => ({ ...prev, isOpen: false }))}
        message={toast.message}
        variant={toast.variant}
      />
    </div>
  );
}
