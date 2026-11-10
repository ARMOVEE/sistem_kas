"use client";

import React, { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Student, StudentKasStatus } from "@/types";
import { formatRupiah } from "@/lib/utils/format";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { StatusBadge } from "@/components/ui/StatusBadge";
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
  createStudentAction,
  importStudentsCsvAction,
  updateStudentAction,
} from "./actions";
import { Plus, Search, Upload } from "lucide-react";
import { COPY } from "@/lib/copy";

export interface EnrichedStudentRow extends Student {
  status: StudentKasStatus;
  totalPaid: number;
  totalRequired: number;
  arrearsAmount: number;
  unpaidWeeks: number;
}

interface StudentsClientProps {
  initialStudents: EnrichedStudentRow[];
  classNameLabel: string;
  isReadOnly?: boolean;
}

type FilterTab = "ALL" | "LUNAS" | "MENUNGGAK" | "INACTIVE";

export function StudentsClient({
  initialStudents,
  classNameLabel,
  isReadOnly = false,
}: StudentsClientProps) {
  const router = useRouter();
  const [students, setStudents] = useState<EnrichedStudentRow[]>(initialStudents);
  const [search, setSearch] = useState("");
  const [filterTab, setFilterTab] = useState<FilterTab>("ALL");

  useEffect(() => {
    setStudents(initialStudents);
  }, [initialStudents]);

  // Modal Tambah Mahasiswa
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newNim, setNewNim] = useState("");
  const [newName, setNewName] = useState("");
  const [addError, setAddError] = useState<string | null>(null);

  // Modal Ubah / Detail Mahasiswa
  const [editingStudent, setEditingStudent] =
    useState<EnrichedStudentRow | null>(null);
  const [editNim, setEditNim] = useState("");
  const [editName, setEditName] = useState("");
  const [editActive, setEditActive] = useState(true);
  const [editError, setEditError] = useState<string | null>(null);

  // Modal Impor CSV
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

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

  const counts = useMemo(() => {
    const active = students.filter((s) => s.is_active);
    const lunas = active.filter((s) => s.status === "LUNAS").length;
    const menunggak = active.filter((s) => s.status !== "LUNAS").length;
    const inactive = students.filter((s) => !s.is_active).length;
    return {
      activeCount: active.length,
      lunasCount: lunas,
      menunggakCount: menunggak,
      inactiveCount: inactive,
    };
  }, [students]);

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      const matchQuery =
        !q ||
        s.full_name.toLowerCase().includes(q) ||
        s.nim.toLowerCase().includes(q);
      if (!matchQuery) return false;

      if (filterTab === "INACTIVE") return !s.is_active;
      if (!s.is_active) return false;
      if (filterTab === "LUNAS") return s.status === "LUNAS";
      if (filterTab === "MENUNGGAK") return s.status !== "LUNAS";
      return true;
    });
  }, [students, search, filterTab]);

  function openAddDialog() {
    setNewNim("");
    setNewName("");
    setAddError(null);
    setIsAddOpen(true);
  }

  function handleCreateStudent() {
    setAddError(null);
    const formData = new FormData();
    formData.set("nim", newNim.trim());
    formData.set("full_name", newName.trim());

    startTransition(async () => {
      const res = await createStudentAction(formData);
      if (!res.success) {
        setAddError(res.error || "Gagal menambah mahasiswa.");
        return;
      }
      if (res.student) {
        const enriched: EnrichedStudentRow = {
          ...res.student,
          status: "LUNAS",
          totalPaid: 0,
          totalRequired: 0,
          arrearsAmount: 0,
          unpaidWeeks: 0,
        };
        setStudents((prev) => [enriched, ...prev]);
      }
      setIsAddOpen(false);
      setToast({
        isOpen: true,
        message: "Mahasiswa baru berhasil ditambahkan.",
        variant: "success",
      });
      router.refresh();
    });
  }

  function openEditDialog(student: EnrichedStudentRow) {
    setEditingStudent(student);
    setEditNim(student.nim);
    setEditName(student.full_name);
    setEditActive(student.is_active);
    setEditError(null);
  }

  function handleUpdateStudent() {
    if (!editingStudent) return;
    setEditError(null);

    const formData = new FormData();
    formData.set("id", editingStudent.id);
    formData.set("nim", editNim.trim());
    formData.set("full_name", editName.trim());
    formData.set("is_active", String(editActive));

    startTransition(async () => {
      const res = await updateStudentAction(formData);
      if (!res.success) {
        setEditError(res.error || "Gagal memperbarui data mahasiswa.");
        return;
      }
      if (res.student) {
        setStudents((prev) =>
          prev.map((s) =>
            s.id === res.student!.id
              ? {
                  ...s,
                  ...res.student,
                }
              : s
          )
        );
      }
      setEditingStudent(null);
      setToast({
        isOpen: true,
        message: "Data mahasiswa berhasil diperbarui.",
        variant: "success",
      });
      router.refresh();
    });
  }

  function handleCsvSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setImportError(null);
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const res = await importStudentsCsvAction(formData);
      if (!res.success) {
        setImportError(res.error || "Gagal mengimpor file CSV.");
        return;
      }
      setIsImportOpen(false);
      setToast({
        isOpen: true,
        message: `Impor CSV selesai: ${res.addedCount ?? 0} ditambahkan, ${
          res.skippedCount ?? 0
        } dilewati.`,
        variant: "success",
      });
      router.refresh();
    });
  }

  const filterPills: Array<{ id: FilterTab; label: string; hideOnMobile?: boolean }> = [
    { id: "ALL", label: `Semua (${counts.activeCount})` },
    { id: "LUNAS", label: `Lunas (${counts.lunasCount})`, hideOnMobile: true },
    { id: "MENUNGGAK", label: `Menunggak (${counts.menunggakCount})` },
    ...(counts.inactiveCount > 0
      ? [{ id: "INACTIVE" as FilterTab, label: `Nonaktif (${counts.inactiveCount})` }]
      : []),
  ];

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-[30px] md:leading-[38px] font-semibold tracking-tight text-neutral-900">
            {COPY.admin.navStudents}
          </h1>
          <p className="hidden sm:block mt-1 text-sm text-neutral-500">
            Total {counts.activeCount} mahasiswa aktif {classNameLabel}
          </p>
        </div>

        <span className="sm:hidden text-sm font-medium text-neutral-500">
          {counts.activeCount} aktif
        </span>

        {!isReadOnly && (
          <div className="hidden sm:flex items-center gap-2.5">
            <Button
              type="button"
              variant="secondary"
              size="md"
              leftIcon={<Upload className="h-4 w-4" />}
              onClick={() => {
                setImportError(null);
                setIsImportOpen(true);
              }}
            >
              Impor CSV
            </Button>
            <Button
              type="button"
              variant="primary"
              size="md"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={openAddDialog}
            >
              Tambah mahasiswa
            </Button>
          </div>
        )}
      </div>

      {/* Search & Filter Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="w-full sm:w-[320px]">
          <Input
            type="search"
            placeholder="Cari nama atau NIM..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
            aria-label="Cari nama atau NIM mahasiswa"
          />
        </div>

        <div
          role="tablist"
          aria-label="Filter status mahasiswa"
          className="flex flex-wrap items-center gap-2"
        >
          {filterPills.map((pill) => {
            const isActive = filterTab === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setFilterTab(pill.id)}
                className={`${
                  pill.hideOnMobile ? "hidden sm:inline-flex" : "inline-flex"
                } items-center justify-center rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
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
              <TableHead>NIM</TableHead>
              <TableHead>Nama Mahasiswa</TableHead>
              <TableHead>Status Kas</TableHead>
              <TableHead isNumeric>Total Terbayar</TableHead>
              {!isReadOnly && <TableHead className="text-right">Aksi</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredStudents.length > 0 ? (
              filteredStudents.map((student) => (
                <TableRow key={student.id}>
                  <TableCell className="text-neutral-500 font-normal">
                    {student.nim}
                  </TableCell>
                  <TableCell className="font-semibold text-neutral-900">
                    {student.full_name}
                  </TableCell>
                  <TableCell>
                    {student.is_active ? (
                      <StatusBadge
                        status={student.status}
                        shortfallAmount={student.arrearsAmount}
                      />
                    ) : (
                      <span className="inline-flex h-7 items-center rounded-full border border-neutral-200 bg-neutral-100 px-2.5 text-xs font-medium text-neutral-500">
                        Nonaktif
                      </span>
                    )}
                  </TableCell>
                  <TableCell isNumeric>
                    {formatRupiah(student.totalPaid)}
                  </TableCell>
                  {!isReadOnly && (
                    <TableCell className="text-right">
                      <button
                        type="button"
                        onClick={() => openEditDialog(student)}
                        className="text-sm font-medium text-brand-600 hover:text-brand-700 cursor-pointer"
                      >
                        Ubah &bull; Detail
                      </button>
                    </TableCell>
                  )}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={isReadOnly ? 4 : 5}
                  className="py-10 text-center text-sm text-neutral-500"
                >
                  Tidak ada data mahasiswa yang sesuai pencarian.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Mobile List View */}
      <div className="sm:hidden rounded-lg border border-neutral-200 bg-neutral-0 divide-y divide-neutral-200">
        {filteredStudents.length > 0 ? (
          filteredStudents.map((student) => {
            const isLunas = student.status === "LUNAS";
            const itemContent = (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base font-semibold text-neutral-900">
                    {student.full_name}
                  </span>
                  {student.is_active ? (
                    <StatusBadge
                      status={student.status}
                      shortfallAmount={student.arrearsAmount}
                    />
                  ) : (
                    <span className="inline-flex h-7 items-center rounded-full border border-neutral-200 bg-neutral-100 px-2.5 text-xs font-medium text-neutral-500">
                      Nonaktif
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-neutral-500">NIM {student.nim}</span>
                  {student.is_active ? (
                    isLunas ? (
                      <span className="num font-semibold text-success-700">
                        {formatRupiah(student.totalPaid)} (Lunas)
                      </span>
                    ) : (
                      <span className="num font-semibold text-warning-700">
                        Kurang {formatRupiah(student.arrearsAmount)}
                      </span>
                    )
                  ) : (
                    <span className="num text-neutral-500">
                      {formatRupiah(student.totalPaid)}
                    </span>
                  )}
                </div>
              </>
            );

            return isReadOnly ? (
              <div
                key={student.id}
                className="flex w-full flex-col gap-2 p-4 text-left"
              >
                {itemContent}
              </div>
            ) : (
              <button
                key={student.id}
                type="button"
                onClick={() => openEditDialog(student)}
                className="flex w-full flex-col gap-2 p-4 text-left hover:bg-neutral-25 transition-colors cursor-pointer"
              >
                {itemContent}
              </button>
            );
          })
        ) : (
          <div className="p-8 text-center text-sm text-neutral-500">
            Tidak ada data mahasiswa yang sesuai pencarian.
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
          <span>Mahasiswa</span>
        </button>
      )}

      {/* Dialog Tambah Mahasiswa */}
      <Dialog
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        title="Tambah mahasiswa"
        description="Masukkan nama lengkap dan NIM mahasiswa baru."
        primaryAction={{
          label: COPY.admin.actionSave,
          onClick: handleCreateStudent,
          isLoading: isPending,
        }}
        secondaryAction={{
          label: COPY.admin.actionCancel,
          onClick: () => setIsAddOpen(false),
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
          <Input
            label={COPY.public.nameLabel}
            placeholder="Contoh: Rani Putri"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            disabled={isPending}
            required
          />
          <Input
            label={COPY.public.nimLabel}
            placeholder="Contoh: 10125122"
            value={newNim}
            onChange={(e) => setNewNim(e.target.value)}
            disabled={isPending}
            inputMode="numeric"
            required
          />
        </div>
      </Dialog>

      {/* Dialog Ubah / Detail Mahasiswa */}
      <Dialog
        isOpen={Boolean(editingStudent)}
        onClose={() => setEditingStudent(null)}
        title="Ubah data mahasiswa"
        description="Perbarui identitas atau status keaktifan mahasiswa."
        primaryAction={{
          label: COPY.admin.actionSave,
          onClick: handleUpdateStudent,
          isLoading: isPending,
        }}
        secondaryAction={{
          label: COPY.admin.actionCancel,
          onClick: () => setEditingStudent(null),
        }}
      >
        {editingStudent && (
          <div className="space-y-4">
            {editError && (
              <div
                role="alert"
                className="rounded-md border border-danger-200 bg-danger-50 px-3.5 py-2.5 text-xs font-medium text-danger-700"
              >
                {editError}
              </div>
            )}

            <div className="grid grid-cols-3 gap-2 rounded-md border border-neutral-200 bg-neutral-25 p-3 text-xs">
              <div>
                <span className="text-neutral-500 block">Total wajib</span>
                <span className="num font-semibold text-neutral-900">
                  {formatRupiah(editingStudent.totalRequired)}
                </span>
              </div>
              <div>
                <span className="text-neutral-500 block">Sudah bayar</span>
                <span className="num font-semibold text-neutral-900">
                  {formatRupiah(editingStudent.totalPaid)}
                </span>
              </div>
              <div>
                <span className="text-neutral-500 block">Tunggakan</span>
                <span
                  className={`num font-semibold ${
                    editingStudent.arrearsAmount > 0
                      ? "text-warning-700"
                      : "text-success-700"
                  }`}
                >
                  {formatRupiah(editingStudent.arrearsAmount)}
                </span>
              </div>
            </div>

            <Input
              label={COPY.public.nameLabel}
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              disabled={isPending}
              required
            />

            <Input
              label={COPY.public.nimLabel}
              value={editNim}
              onChange={(e) => setEditNim(e.target.value)}
              disabled={isPending}
              inputMode="numeric"
              required
            />

            <label className="flex items-center justify-between gap-3 rounded-md border border-neutral-200 p-3.5 cursor-pointer hover:bg-neutral-25">
              <div>
                <span className="block text-sm font-medium text-neutral-900">
                  Mahasiswa aktif
                </span>
                <span className="block text-xs text-neutral-500">
                  Nonaktifkan jika mahasiswa pindah atau cuti (riwayat kas tetap tersimpan).
                </span>
              </div>
              <input
                type="checkbox"
                checked={editActive}
                onChange={(e) => setEditActive(e.target.checked)}
                disabled={isPending}
                className="h-4 w-4 rounded-sm border-neutral-450 text-brand-600 focus:ring-brand-500"
              />
            </label>
          </div>
        )}
      </Dialog>

      {/* Dialog Impor CSV */}
      <Dialog
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        title="Impor mahasiswa dari CSV"
        description="Unggah berkas .csv dengan kolom: nim, full_name."
      >
        <form onSubmit={handleCsvSubmit} className="space-y-4">
          {importError && (
            <div
              role="alert"
              className="rounded-md border border-danger-200 bg-danger-50 px-3.5 py-2.5 text-xs font-medium text-danger-700"
            >
              {importError}
            </div>
          )}
          <input
            type="file"
            name="csvFile"
            accept=".csv,text/csv"
            required
            disabled={isPending}
            className="block w-full rounded-md border border-neutral-300 bg-neutral-0 px-3 py-2 text-sm text-neutral-700 file:mr-3 file:rounded-sm file:border-0 file:bg-brand-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-brand-700"
          />
          <div className="flex justify-end gap-2.5 pt-2">
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() => setIsImportOpen(false)}
            >
              {COPY.admin.actionCancel}
            </Button>
            <Button type="submit" variant="primary" size="md" isLoading={isPending}>
              Impor CSV
            </Button>
          </div>
        </form>
      </Dialog>

      <Toast
        isOpen={toast.isOpen}
        onClose={() => setToast((t) => ({ ...t, isOpen: false }))}
        message={toast.message}
        variant={toast.variant}
      />
    </div>
  );
}

export default StudentsClient;
