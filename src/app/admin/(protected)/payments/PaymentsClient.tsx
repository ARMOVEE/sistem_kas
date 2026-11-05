"use client";

import { useState, useTransition } from "react";
import { Payment, Student } from "@/types";
import { formatDateID, formatRupiah } from "@/lib/utils/format";
import { Loader } from "@/components/ui/Loader";
import {
  createPaymentAction,
  deletePaymentAction,
  updatePaymentAction,
} from "./actions";
import {
  PlusCircle,
  Search,
  Edit3,
  Trash2,
  X,
  AlertTriangle,
} from "lucide-react";

interface PaymentsClientProps {
  students: Student[];
  initialPayments: Payment[];
  todayISO: string;
  weeklyAmount: number;
}

export function PaymentsClient({
  students,
  initialPayments,
  todayISO,
  weeklyAmount,
}: PaymentsClientProps) {
  const activeStudents = students.filter((s) => s.is_active);

  // Form tambah pembayaran
  const [studentId, setStudentId] = useState(activeStudents[0]?.id || "");
  const [amount, setAmount] = useState(String(weeklyAmount));
  const [paidAt, setPaidAt] = useState(todayISO);
  const [note, setNote] = useState("");

  // Filter daftar transaksi
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  // Modal koreksi (edit) transaksi
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);
  const [editStudentId, setEditStudentId] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editPaidAt, setEditPaidAt] = useState("");
  const [editNote, setEditNote] = useState("");

  // Modal konfirmasi hapus transaksi
  const [deletingPayment, setDeletingPayment] = useState<Payment | null>(null);

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [isPending, startTransition] = useTransition();

  const filteredPayments = initialPayments.filter((p) => {
    const q = search.trim().toLowerCase();
    const matchQuery =
      !q ||
      (p.student?.full_name || "").toLowerCase().includes(q) ||
      (p.student?.nim || "").toLowerCase().includes(q) ||
      (p.note || "").toLowerCase().includes(q);

    const matchFrom = !dateFrom || p.paid_at >= dateFrom;
    const matchTo = !dateTo || p.paid_at <= dateTo;

    return matchQuery && matchFrom && matchTo;
  });

  const totalFilteredAmount = filteredPayments.reduce(
    (sum, p) => sum + p.amount,
    0
  );

  function handleAddPayment(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFeedback(null);

    const formData = new FormData();
    formData.set("student_id", studentId);
    formData.set("amount", amount);
    formData.set("paid_at", paidAt);
    formData.set("note", note);

    startTransition(async () => {
      const res = await createPaymentAction(formData);
      if (!res.success) {
        setFeedback({
          type: "error",
          message: res.error || "Gagal mencatat pembayaran.",
        });
        return;
      }
      setNote("");
      setFeedback({
        type: "success",
        message: "Pembayaran kas berhasil dicatat.",
      });
    });
  }

  function openEditModal(payment: Payment) {
    setEditingPayment(payment);
    setEditStudentId(payment.student_id);
    setEditAmount(String(payment.amount));
    setEditPaidAt(payment.paid_at);
    setEditNote(payment.note || "");
    setFeedback(null);
  }

  function handleConfirmEdit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editingPayment) return;

    const formData = new FormData();
    formData.set("id", editingPayment.id);
    formData.set("student_id", editStudentId);
    formData.set("amount", editAmount);
    formData.set("paid_at", editPaidAt);
    formData.set("note", editNote);

    startTransition(async () => {
      const res = await updatePaymentAction(formData);
      if (!res.success) {
        setFeedback({
          type: "error",
          message: res.error || "Gagal memperbarui transaksi.",
        });
        return;
      }
      setEditingPayment(null);
      setFeedback({
        type: "success",
        message: "Transaksi berhasil dikoreksi.",
      });
    });
  }

  function handleConfirmDelete() {
    if (!deletingPayment) return;
    const formData = new FormData();
    formData.set("id", deletingPayment.id);

    startTransition(async () => {
      const res = await deletePaymentAction(formData);
      if (!res.success) {
        setFeedback({
          type: "error",
          message: res.error || "Gagal menghapus transaksi.",
        });
        return;
      }
      setDeletingPayment(null);
      setFeedback({
        type: "success",
        message: "Transaksi berhasil dihapus.",
      });
    });
  }

  return (
    <div className="space-y-6">
      {isPending && <Loader overlay label="Menyimpan data pembayaran..." />}
      {feedback && (
        <div
          role="status"
          className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          <span>{feedback.message}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="ml-3 rounded p-1 hover:bg-black/5"
            aria-label="Tutup pesan"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Form Catat Pembayaran Baru */}
      <form
        onSubmit={handleAddPayment}
        className="neu-card p-6"
      >
        <div className="mb-4 flex items-center gap-2">
          <PlusCircle className="h-5 w-5 text-indigo-600" />
          <h2 className="text-base font-bold text-slate-900">
            Input Pembayaran Kas Baru
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <div className="md:col-span-4">
            <label
              htmlFor="pay-student"
              className="block text-xs font-semibold text-slate-700"
            >
              Pilih Mahasiswa
            </label>
            <select
              id="pay-student"
              required
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              disabled={isPending}
              className="neu-inset mt-1.5 w-full px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            >
              {activeStudents.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nim} — {s.full_name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="pay-amount"
              className="block text-xs font-bold text-slate-700"
            >
              Nominal (Rp)
            </label>
            <input
              id="pay-amount"
              type="number"
              min={500}
              step={500}
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              disabled={isPending}
              className="neu-inset mt-1.5 w-full px-3.5 py-2.5 font-mono text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[1, 2, 3, 4].map((weeks) => {
                const preset = weeklyAmount * weeks;
                const isSelected = Number(amount) === preset;
                return (
                  <button
                    key={weeks}
                    type="button"
                    onClick={() => setAmount(String(preset))}
                    className={`rounded-lg px-2 py-1 text-[11px] font-extrabold transition ${
                      isSelected
                        ? "bg-indigo-600 text-white shadow-xs"
                        : "neu-card-sm text-slate-700 hover:text-indigo-600"
                    }`}
                  >
                    {weeks} mgg ({formatRupiah(preset)})
                  </button>
                );
              })}
            </div>
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="pay-date"
              className="block text-xs font-bold text-slate-700"
            >
              Tanggal Bayar
            </label>
            <input
              id="pay-date"
              type="date"
              required
              value={paidAt}
              onChange={(e) => setPaidAt(e.target.value)}
              disabled={isPending}
              className="neu-inset mt-1.5 w-full px-3 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="pay-note"
              className="block text-xs font-bold text-slate-700"
            >
              Catatan (Opsional)
            </label>
            <input
              id="pay-note"
              type="text"
              placeholder="Contoh: Kas Minggu 1 (Tunai)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              disabled={isPending}
              className="neu-inset mt-1.5 w-full px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="submit"
            disabled={isPending}
            className="rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-700 hover:to-violet-700 disabled:opacity-60"
          >
            {isPending ? "Menyimpan..." : "Catat Pembayaran Sekarang"}
          </button>
        </div>
      </form>

      {/* Tabel Riwayat Transaksi */}
      <div className="neu-card overflow-hidden">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Daftar Transaksi ({filteredPayments.length} transaksi · Total{" "}
              <span className="text-emerald-700">
                {formatRupiah(totalFilteredAmount)}
              </span>
              )
            </h2>
            <p className="text-xs text-slate-500">
              Koreksi atau penghapusan transaksi memerlukan konfirmasi.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
              <input
                type="search"
                placeholder="Cari nama, NIM, catatan..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="rounded-xl border border-slate-300 py-1.5 pr-3 pl-9 text-xs sm:text-sm"
              />
            </div>

            <div className="flex items-center gap-1.5 text-xs text-slate-600">
              <span>Dari:</span>
              <input
                type="date"
                aria-label="Filter dari tanggal"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="rounded-xl border border-slate-300 px-2.5 py-1.5 text-xs"
              />
              <span>s/d</span>
              <input
                type="date"
                aria-label="Filter sampai tanggal"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="rounded-xl border border-slate-300 px-2.5 py-1.5 text-xs"
              />
              {(dateFrom || dateTo) && (
                <button
                  type="button"
                  onClick={() => {
                    setDateFrom("");
                    setDateTo("");
                  }}
                  className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-600">
              <tr>
                <th className="px-5 py-3">Tanggal</th>
                <th className="px-5 py-3">NIM</th>
                <th className="px-5 py-3">Nama Mahasiswa</th>
                <th className="px-5 py-3">Catatan</th>
                <th className="px-5 py-3 text-right">Nominal</th>
                <th className="px-5 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-8 text-center text-sm text-slate-500"
                  >
                    Belum ada transaksi pembayaran pada filter ini.
                  </td>
                </tr>
              ) : (
                filteredPayments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-slate-50/80">
                    <td className="px-5 py-3 whitespace-nowrap text-slate-700">
                      {formatDateID(payment.paid_at)}
                    </td>
                    <td className="px-5 py-3 font-mono text-xs font-semibold text-slate-700">
                      {payment.student?.nim || "-"}
                    </td>
                    <td className="px-5 py-3 font-semibold text-slate-900">
                      {payment.student?.full_name || "Mahasiswa"}
                    </td>
                    <td className="px-5 py-3 text-xs text-slate-500">
                      {payment.note || "-"}
                    </td>
                    <td className="px-5 py-3 text-right font-mono font-bold text-emerald-700">
                      {formatRupiah(payment.amount)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(payment)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Koreksi
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingPayment(payment)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dialog Konfirmasi Koreksi Transaksi */}
      {editingPayment && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-payment-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3
                id="edit-payment-title"
                className="text-base font-bold text-slate-900"
              >
                Konfirmasi Koreksi Pembayaran
              </h3>
              <button
                type="button"
                onClick={() => setEditingPayment(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmEdit} className="space-y-4">
              <div>
                <label
                  htmlFor="edit-pay-student"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Mahasiswa
                </label>
                <select
                  id="edit-pay-student"
                  required
                  value={editStudentId}
                  onChange={(e) => setEditStudentId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nim} — {s.full_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="edit-pay-amount"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Nominal (Rp)
                </label>
                <input
                  id="edit-pay-amount"
                  type="number"
                  min={500}
                  step={500}
                  required
                  value={editAmount}
                  onChange={(e) => setEditAmount(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-pay-date"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Tanggal Bayar
                </label>
                <input
                  id="edit-pay-date"
                  type="date"
                  required
                  value={editPaidAt}
                  onChange={(e) => setEditPaidAt(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-pay-note"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Catatan
                </label>
                <input
                  id="edit-pay-note"
                  type="text"
                  value={editNote}
                  onChange={(e) => setEditNote(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingPayment(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  Simpan Koreksi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dialog Konfirmasi Hapus Transaksi */}
      {deletingPayment && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-payment-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3
                  id="delete-payment-title"
                  className="text-base font-bold text-slate-900"
                >
                  Hapus Transaksi Pembayaran?
                </h3>
                <p className="mt-1 text-xs text-slate-600">
                  Anda akan menghapus pembayaran sebesar{" "}
                  <strong>{formatRupiah(deletingPayment.amount)}</strong> atas
                  nama{" "}
                  <strong>
                    {deletingPayment.student?.full_name || "Mahasiswa"}
                  </strong>{" "}
                  pada tanggal{" "}
                  <strong>{formatDateID(deletingPayment.paid_at)}</strong>.
                  Tindakan ini akan memperbarui status tunggakan mahasiswa.
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeletingPayment(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isPending}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {isPending ? "Menghapus..." : "Ya, Hapus Transaksi"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

