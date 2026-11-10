"use client";

import React, { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Payment, Student } from "@/types";
import { formatRupiah, formatShortDateID } from "@/lib/utils/format";
import { getPeriodBounds } from "@/lib/kas/period";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Dialog } from "@/components/ui/Dialog";
import { Toast } from "@/components/ui/Toast";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/Table";
import {
  createPaymentAction,
  deletePaymentAction,
  updatePaymentAction,
} from "./actions";
import { Plus, Search } from "lucide-react";
import { COPY } from "@/lib/copy";

interface PaymentsClientProps {
  students: Student[];
  initialPayments: Payment[];
  todayISO: string;
  weeklyAmount: number;
  isReadOnly?: boolean;
}

type PeriodFilter = "ALL" | "MONTH" | "WEEK";

function getPaymentMethod(note: string | null): "Transfer" | "Tunai" {
  if (note && note.toLowerCase().includes("transfer")) {
    return "Transfer";
  }
  return "Tunai";
}

function formatTrxId(index: number, total: number): string {
  const num = Math.max(1, total - index);
  return `TRX-${String(num).padStart(3, "0")}`;
}

export function PaymentsClient({
  students,
  initialPayments,
  todayISO,
  weeklyAmount,
  isReadOnly = false,
}: PaymentsClientProps) {
  const router = useRouter();
  const [deletedIds, setDeletedIds] = useState<Set<string>>(new Set());
  const [payments, setPayments] = useState<Payment[]>(initialPayments);
  const [search, setSearch] = useState("");
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>("ALL");

  useEffect(() => {
    setPayments(initialPayments.filter((p) => !deletedIds.has(p.id)));
  }, [initialPayments, deletedIds]);

  // Dialog Catat Pembayaran Baru
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [studentId, setStudentId] = useState("");
  const [amount, setAmount] = useState(String(weeklyAmount));
  const [paidAt, setPaidAt] = useState(todayISO);
  const [method, setMethod] = useState<"Tunai" | "Transfer">("Tunai");
  const [note, setNote] = useState("");
  const [addError, setAddError] = useState<string | null>(null);

  // Dialog Ubah Pembayaran
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);
  const [editStudentId, setEditStudentId] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editPaidAt, setEditPaidAt] = useState("");
  const [editNote, setEditNote] = useState("");
  const [editError, setEditError] = useState<string | null>(null);

  // Dialog Hapus Pembayaran
  const [deletingPayment, setDeletingPayment] = useState<Payment | null>(null);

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

  const studentMap = useMemo(() => {
    const map = new Map<string, Student>();
    for (const s of students) {
      map.set(s.id, s);
    }
    return map;
  }, [students]);

  function getStudentName(p: Payment): string {
    return (
      p.student?.full_name ||
      studentMap.get(p.student_id)?.full_name ||
      "Mahasiswa"
    );
  }

  function getStudentNim(p: Payment): string {
    return p.student?.nim || studentMap.get(p.student_id)?.nim || "-";
  }

  const activeStudents = useMemo(
    () =>
      students
        .filter((s) => s.is_active)
        .sort((a, b) => a.full_name.localeCompare(b.full_name, "id")),
    [students]
  );

  const periodBounds = useMemo(() => {
    const weekRange = getPeriodBounds("week", todayISO);
    const monthRange = getPeriodBounds("month", todayISO);
    return {
      weekStart: weekRange.startDate,
      weekEnd: weekRange.endDate,
      monthStart: monthRange.startDate,
      monthEnd: monthRange.endDate,
    };
  }, [todayISO]);

  const counts = useMemo(() => {
    const monthCount = payments.filter(
      (p) =>
        p.paid_at >= periodBounds.monthStart &&
        p.paid_at <= periodBounds.monthEnd
    ).length;
    const weekCount = payments.filter(
      (p) =>
        p.paid_at >= periodBounds.weekStart &&
        p.paid_at <= periodBounds.weekEnd
    ).length;
    return {
      allCount: payments.length,
      monthCount,
      weekCount,
    };
  }, [payments, periodBounds]);

  const filteredPayments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return payments.filter((p) => {
      const sName = (
        p.student?.full_name ||
        studentMap.get(p.student_id)?.full_name ||
        ""
      ).toLowerCase();
      const sNim = (
        p.student?.nim ||
        studentMap.get(p.student_id)?.nim ||
        ""
      ).toLowerCase();
      const matchQuery =
        !q ||
        sName.includes(q) ||
        sNim.includes(q) ||
        (p.note || "").toLowerCase().includes(q);
      if (!matchQuery) return false;

      if (periodFilter === "MONTH") {
        return (
          p.paid_at >= periodBounds.monthStart &&
          p.paid_at <= periodBounds.monthEnd
        );
      }
      if (periodFilter === "WEEK") {
        return (
          p.paid_at >= periodBounds.weekStart &&
          p.paid_at <= periodBounds.weekEnd
        );
      }
      return true;
    });
  }, [payments, search, periodFilter, periodBounds, studentMap]);

  function openAddDialog() {
    setStudentId(activeStudents[0]?.id || "");
    setAmount(String(weeklyAmount));
    setPaidAt(todayISO);
    setMethod("Tunai");
    setNote("");
    setAddError(null);
    setIsAddOpen(true);
  }

  function handleCreatePayment() {
    setAddError(null);
    if (!studentId) {
      setAddError("Pilih mahasiswa terlebih dahulu.");
      return;
    }

    const combinedNote = note.trim()
      ? `${note.trim()} (${method})`
      : `Kas (${method})`;

    const formData = new FormData();
    formData.set("student_id", studentId);
    formData.set("amount", amount);
    formData.set("paid_at", paidAt);
    formData.set("note", combinedNote);

    startTransition(async () => {
      const res = await createPaymentAction(formData);
      if (!res.success) {
        setAddError(res.error || "Gagal mencatat pembayaran.");
        return;
      }
      if (res.payment) {
        setPayments((prev) => [res.payment!, ...prev]);
      }
      setIsAddOpen(false);
      setToast({
        isOpen: true,
        message: COPY.admin.paymentRecordedToast,
        variant: "success",
      });
      router.refresh();
    });
  }

  function openEditDialog(payment: Payment) {
    setEditingPayment(payment);
    setEditStudentId(payment.student_id);
    setEditAmount(String(payment.amount));
    setEditPaidAt(payment.paid_at);
    setEditNote(payment.note || "");
    setEditError(null);
  }

  function handleUpdatePayment() {
    if (!editingPayment) return;
    setEditError(null);

    const formData = new FormData();
    formData.set("id", editingPayment.id);
    formData.set("student_id", editStudentId);
    formData.set("amount", editAmount);
    formData.set("paid_at", editPaidAt);
    formData.set("note", editNote.trim());

    startTransition(async () => {
      const res = await updatePaymentAction(formData);
      if (!res.success) {
        setEditError(res.error || "Gagal memperbarui pembayaran.");
        return;
      }
      if (res.payment) {
        setPayments((prev) =>
          prev.map((p) => (p.id === res.payment!.id ? res.payment! : p))
        );
      }
      setEditingPayment(null);
      setToast({
        isOpen: true,
        message: COPY.admin.paymentRecordedToast,
        variant: "success",
      });
      router.refresh();
    });
  }

  function handleConfirmDelete() {
    if (!deletingPayment) return;

    const targetId = deletingPayment.id;
    const formData = new FormData();
    formData.set("id", targetId);

    startTransition(async () => {
      const res = await deletePaymentAction(formData);
      if (!res.success) {
        setDeletingPayment(null);
        setToast({
          isOpen: true,
          message: res.error || "Gagal menghapus pembayaran.",
          variant: "error",
        });
        return;
      }
      setDeletedIds((prev) => new Set(prev).add(targetId));
      setPayments((prev) => prev.filter((p) => p.id !== targetId));
      setDeletingPayment(null);
      setToast({
        isOpen: true,
        message: "Pembayaran telah dihapus.",
        variant: "success",
      });
      router.refresh();
    });
  }

  const filterPills: Array<{ id: PeriodFilter; label: string }> = [
    { id: "ALL", label: `Semua (${counts.allCount})` },
    { id: "MONTH", label: `Bulan ini (${counts.monthCount})` },
    { id: "WEEK", label: `Minggu ini (${counts.weekCount})` },
  ];

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-[30px] md:leading-[38px] font-semibold tracking-tight text-neutral-900">
            {COPY.admin.navPayments}
          </h1>
          <p className="hidden sm:block mt-1 text-sm text-neutral-500">
            Riwayat {counts.allCount} transaksi kas kelas
          </p>
        </div>

        <span className="sm:hidden text-sm font-medium text-neutral-500">
          {counts.allCount} trx
        </span>

        {!isReadOnly && (
          <div className="hidden sm:flex items-center gap-2.5">
            <Button
              type="button"
              variant="primary"
              size="md"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={openAddDialog}
            >
              {COPY.admin.recordPaymentButton}
            </Button>
          </div>
        )}
      </div>

      {/* Search & Filter Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="w-full sm:w-[320px]">
          <Input
            type="search"
            placeholder="Cari mahasiswa..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
            aria-label="Cari transaksi mahasiswa"
          />
        </div>

        <div
          role="tablist"
          aria-label="Filter periode pembayaran"
          className="flex flex-wrap items-center gap-2"
        >
          {filterPills.map((pill) => {
            const isActive = periodFilter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setPeriodFilter(pill.id)}
                className={`inline-flex items-center justify-center rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? "bg-brand-600 text-neutral-0"
                    : "border border-neutral-200 bg-neutral-0 text-neutral-700 hover:bg-neutral-25"
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop & Tablet Table */}
      <div className="hidden sm:block rounded-lg border border-neutral-200 bg-neutral-0 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-neutral-25">
              <TableHead>ID / Tanggal</TableHead>
              <TableHead>Nama Mahasiswa</TableHead>
              <TableHead>Metode</TableHead>
              <TableHead isNumeric>Nominal</TableHead>
              {!isReadOnly && <TableHead className="text-right">Aksi</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredPayments.length > 0 ? (
              filteredPayments.map((payment, idx) => {
                const payMethod = getPaymentMethod(payment.note);
                const isTransfer = payMethod === "Transfer";
                return (
                  <TableRow key={payment.id}>
                    <TableCell className="text-neutral-500 font-normal">
                      <span className="font-medium text-neutral-700">
                        {formatTrxId(idx, filteredPayments.length)}
                      </span>
                      <span className="ml-2 text-xs text-neutral-500">
                        {formatShortDateID(payment.paid_at)}
                      </span>
                    </TableCell>
                    <TableCell className="font-semibold text-neutral-900">
                      {getStudentName(payment)}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex h-7 items-center rounded-full border px-2.5 text-xs font-medium ${
                          isTransfer
                            ? "border-success-200 bg-success-50 text-success-700"
                            : "border-warning-200 bg-warning-50 text-warning-700"
                        }`}
                      >
                        {payMethod}
                      </span>
                    </TableCell>
                    <TableCell isNumeric>
                      {formatRupiah(payment.amount)}
                    </TableCell>
                    {!isReadOnly && (
                      <TableCell className="text-right">
                        <div className="inline-flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => openEditDialog(payment)}
                            className="text-sm font-medium text-brand-600 hover:text-brand-700 cursor-pointer"
                          >
                            Ubah
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingPayment(payment)}
                            className="text-sm font-medium text-danger-700 hover:underline cursor-pointer"
                          >
                            {COPY.admin.actionDelete}
                          </button>
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell
                  colSpan={isReadOnly ? 4 : 5}
                  className="py-10 text-center text-sm text-neutral-500"
                >
                  {COPY.admin.emptyDashboard}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Mobile List View */}
      <div className="sm:hidden rounded-lg border border-neutral-200 bg-neutral-0 divide-y divide-neutral-200">
        {filteredPayments.length > 0 ? (
          filteredPayments.map((payment) => {
            const payMethod = getPaymentMethod(payment.note);
            const isTransfer = payMethod === "Transfer";
            return (
              <div
                key={payment.id}
                className="flex flex-col gap-2 p-4 hover:bg-neutral-25 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base font-semibold text-neutral-900">
                    {getStudentName(payment)}
                  </span>
                  <span
                    className={`inline-flex h-6 items-center rounded-full border px-2.5 text-xs font-medium ${
                      isTransfer
                        ? "border-success-200 bg-success-50 text-success-700"
                        : "border-warning-200 bg-warning-50 text-warning-700"
                    }`}
                  >
                    {payMethod}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-neutral-500">
                    {formatShortDateID(payment.paid_at)}
                  </span>
                  <div className="flex items-center gap-3">
                    <span
                      className={`num font-semibold ${
                        isTransfer ? "text-success-700" : "text-neutral-900"
                      }`}
                    >
                      {formatRupiah(payment.amount)}
                    </span>
                    {!isReadOnly && (
                      <button
                        type="button"
                        onClick={() => setDeletingPayment(payment)}
                        className="text-xs font-medium text-danger-700 hover:underline cursor-pointer"
                      >
                        {COPY.admin.actionDelete}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="p-8 text-center text-sm text-neutral-500">
            {COPY.admin.emptyDashboard}
          </div>
        )}
      </div>

      {/* Mobile Floating Action Button (FAB) */}
      {!isReadOnly && (
        <button
          type="button"
          onClick={openAddDialog}
          className="fixed bottom-20 right-4 z-30 inline-flex h-12 items-center gap-1.5 rounded-full bg-brand-600 px-5 text-sm font-semibold text-neutral-0 shadow-elevated hover:bg-brand-700 active:bg-brand-800 sm:hidden cursor-pointer"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{COPY.admin.recordPaymentButton}</span>
        </button>
      )}

      {/* Dialog Catat Pembayaran Baru */}
      <Dialog
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        title={COPY.admin.recordPaymentButton}
        description="Pilih mahasiswa, nominal setoran, dan tanggal pembayaran."
        primaryAction={{
          label: COPY.admin.recordPaymentButton,
          onClick: handleCreatePayment,
          isLoading: isPending,
          disabled: isPending,
        }}
        secondaryAction={{
          label: COPY.admin.actionCancel,
          onClick: () => setIsAddOpen(false),
          disabled: isPending,
        }}
      >
        <div className="space-y-4">
          {addError && (
            <div
              role="alert"
              className="rounded-md border border-danger-200 bg-danger-50 px-3.5 py-2.5 text-xs font-medium text-danger-700"
            >
              {addError}
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="select-student-payment"
              className="text-sm font-medium text-neutral-900"
            >
              Mahasiswa
            </label>
            <select
              id="select-student-payment"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              disabled={isPending}
              className="h-11 w-full rounded-md border border-neutral-450 bg-neutral-0 px-3.5 text-sm text-neutral-900 focus:border-brand-600 focus:outline-none focus:ring-3 focus:ring-brand-100"
            >
              {activeStudents.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.full_name} (NIM {s.nim})
                </option>
              ))}
            </select>
          </div>

          <div>
            <Input
              label="Nominal pembayaran (Rp)"
              type="number"
              min={500}
              step={500}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              disabled={isPending}
              required
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[
                { label: "Cicil 1/2 Bln", val: Math.round(weeklyAmount / 2) },
                { label: "1 Bulan", val: weeklyAmount },
                { label: "2 Bulan", val: weeklyAmount * 2 },
                { label: "3 Bulan", val: weeklyAmount * 3 },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setAmount(String(preset.val))}
                  className="rounded-sm border border-neutral-200 bg-neutral-25 px-2.5 py-1 text-xs font-medium text-neutral-700 hover:border-brand-600 hover:text-brand-700 cursor-pointer"
                >
                  {preset.label} ({formatRupiah(preset.val)})
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Tanggal bayar"
              type="date"
              value={paidAt}
              onChange={(e) => setPaidAt(e.target.value)}
              disabled={isPending}
              required
            />

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="select-method-payment"
                className="text-sm font-medium text-neutral-900"
              >
                Metode
              </label>
              <select
                id="select-method-payment"
                value={method}
                onChange={(e) =>
                  setMethod(e.target.value as "Tunai" | "Transfer")
                }
                disabled={isPending}
                className="h-12 md:h-11 w-full rounded-md border border-neutral-450 bg-neutral-0 px-3.5 text-sm text-neutral-900 focus:border-brand-600 focus:outline-none focus:ring-3 focus:ring-brand-100"
              >
                <option value="Tunai">Tunai</option>
                <option value="Transfer">Transfer</option>
              </select>
            </div>
          </div>

          <Input
            label="Catatan (opsional)"
            placeholder="Contoh: Kas Minggu ke-1 & 2"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            disabled={isPending}
          />
        </div>
      </Dialog>

      {/* Dialog Ubah Pembayaran */}
      <Dialog
        isOpen={Boolean(editingPayment)}
        onClose={() => setEditingPayment(null)}
        title="Koreksi pembayaran"
        description="Perbarui nominal, tanggal, atau catatan transaksi."
        primaryAction={{
          label: COPY.admin.actionSave,
          onClick: handleUpdatePayment,
          isLoading: isPending,
          disabled: isPending,
        }}
        secondaryAction={{
          label: COPY.admin.actionCancel,
          onClick: () => setEditingPayment(null),
          disabled: isPending,
        }}
      >
        {editingPayment && (
          <div className="space-y-4">
            {editError && (
              <div
                role="alert"
                className="rounded-md border border-danger-200 bg-danger-50 px-3.5 py-2.5 text-xs font-medium text-danger-700"
              >
                {editError}
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="edit-student-payment"
                className="text-sm font-medium text-neutral-900"
              >
                Mahasiswa
              </label>
              <select
                id="edit-student-payment"
                value={editStudentId}
                onChange={(e) => setEditStudentId(e.target.value)}
                disabled={isPending}
                className="h-11 w-full rounded-md border border-neutral-450 bg-neutral-0 px-3.5 text-sm text-neutral-900 focus:border-brand-600 focus:outline-none focus:ring-3 focus:ring-brand-100"
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.full_name} (NIM {s.nim})
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Nominal pembayaran (Rp)"
              type="number"
              min={500}
              step={500}
              value={editAmount}
              onChange={(e) => setEditAmount(e.target.value)}
              disabled={isPending}
              required
            />

            <Input
              label="Tanggal bayar"
              type="date"
              value={editPaidAt}
              onChange={(e) => setEditPaidAt(e.target.value)}
              disabled={isPending}
              required
            />

            <Input
              label="Catatan"
              value={editNote}
              onChange={(e) => setEditNote(e.target.value)}
              disabled={isPending}
            />
          </div>
        )}
      </Dialog>

      {/* Dialog Konfirmasi Hapus Pembayaran (Sesuai DESAIN.md bab 11) */}
      <Dialog
        isOpen={Boolean(deletingPayment)}
        onClose={() => setDeletingPayment(null)}
        title={COPY.admin.deletePaymentTitle}
        description={
          deletingPayment
            ? COPY.admin.deletePaymentConfirm(
                formatRupiah(deletingPayment.amount),
                getStudentName(deletingPayment)
              )
            : undefined
        }
        primaryAction={{
          label: COPY.admin.actionDelete,
          variant: "destructive",
          onClick: handleConfirmDelete,
          isLoading: isPending,
          disabled: isPending,
        }}
        secondaryAction={{
          label: COPY.admin.actionCancel,
          onClick: () => setDeletingPayment(null),
          disabled: isPending,
        }}
      />

      <Toast
        isOpen={toast.isOpen}
        onClose={() => setToast((t) => ({ ...t, isOpen: false }))}
        message={toast.message}
        variant={toast.variant}
      />
    </div>
  );
}

export default PaymentsClient;
