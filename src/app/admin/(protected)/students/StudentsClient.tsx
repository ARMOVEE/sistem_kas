"use client";

import { useState, useTransition } from "react";
import { Student } from "@/types";
import { Loader } from "@/components/ui/Loader";
import {
  createStudentAction,
  importStudentsCsvAction,
  updateStudentAction,
} from "./actions";
import {
  UserPlus,
  Search,
  Edit3,
  Upload,
  CheckCircle2,
  XCircle,
  X,
} from "lucide-react";

interface StudentsClientProps {
  initialStudents: Student[];
}

export function StudentsClient({ initialStudents }: StudentsClientProps) {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");

  // State tambah mahasiswa
  const [newNim, setNewNim] = useState("");
  const [newName, setNewName] = useState("");

  // State modal edit mahasiswa
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [editNim, setEditNim] = useState("");
  const [editName, setEditName] = useState("");
  const [editActive, setEditActive] = useState(true);

  // Feedback banner
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [isPending, startTransition] = useTransition();

  const filteredStudents = initialStudents.filter((s) => {
    const q = search.trim().toLowerCase();
    const matchQuery =
      !q ||
      s.full_name.toLowerCase().includes(q) ||
      s.nim.toLowerCase().includes(q);
    const matchStatus =
      filterStatus === "ALL" ||
      (filterStatus === "ACTIVE" && s.is_active) ||
      (filterStatus === "INACTIVE" && !s.is_active);
    return matchQuery && matchStatus;
  });

  function handleAddStudent(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFeedback(null);

    const formData = new FormData();
    formData.set("nim", newNim);
    formData.set("full_name", newName);

    startTransition(async () => {
      const res = await createStudentAction(formData);
      if (!res.success) {
        setFeedback({
          type: "error",
          message: res.error || "Gagal menambah mahasiswa.",
        });
        return;
      }
      setNewNim("");
      setNewName("");
      setFeedback({
        type: "success",
        message: "Mahasiswa baru berhasil ditambahkan.",
      });
    });
  }

  function openEditModal(student: Student) {
    setEditingStudent(student);
    setEditNim(student.nim);
    setEditName(student.full_name);
    setEditActive(student.is_active);
    setFeedback(null);
  }

  function handleSaveEdit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editingStudent) return;

    const formData = new FormData();
    formData.set("id", editingStudent.id);
    formData.set("nim", editNim);
    formData.set("full_name", editName);
    formData.set("is_active", String(editActive));

    startTransition(async () => {
      const res = await updateStudentAction(formData);
      if (!res.success) {
        setFeedback({
          type: "error",
          message: res.error || "Gagal memperbarui data mahasiswa.",
        });
        return;
      }
      setEditingStudent(null);
      setFeedback({
        type: "success",
        message: "Data mahasiswa berhasil diperbarui.",
      });
    });
  }

  function handleToggleActive(student: Student) {
    const formData = new FormData();
    formData.set("id", student.id);
    formData.set("nim", student.nim);
    formData.set("full_name", student.full_name);
    formData.set("is_active", String(!student.is_active));

    startTransition(async () => {
      const res = await updateStudentAction(formData);
      if (!res.success) {
        setFeedback({
          type: "error",
          message: res.error || "Gagal mengubah status mahasiswa.",
        });
      } else {
        setFeedback({
          type: "success",
          message: `Status ${student.full_name} diubah menjadi ${
            !student.is_active ? "Aktif" : "Nonaktif"
          }.`,
        });
      }
    });
  }

  function handleCsvImport(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const formData = new FormData(formEl);

    startTransition(async () => {
      const res = await importStudentsCsvAction(formData);
      if (!res.success) {
        setFeedback({
          type: "error",
          message: res.error || "Gagal mengimpor CSV.",
        });
        return;
      }
      formEl.reset();
      setFeedback({
        type: "success",
        message: `Impor CSV selesai: ${res.addedCount ?? 0} ditambahkan, ${
          res.skippedCount ?? 0
        } dilewati (duplikat/tidak valid).`,
      });
    });
  }

  return (
    <div className="space-y-6">
      {isPending && <Loader overlay label="Memproses data mahasiswa..." />}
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

      {/* Grid Form Tambah & Impor CSV */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Form Tambah Mahasiswa */}
        <form
          onSubmit={handleAddStudent}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2"
        >
          <div className="mb-4 flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-900">
              Tambah Mahasiswa Baru
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-5">
            <div className="sm:col-span-2">
              <label
                htmlFor="new-nim"
                className="block text-xs font-semibold text-slate-700"
              >
                NIM / NPM (Angka Unik)
              </label>
              <input
                id="new-nim"
                type="text"
                inputMode="numeric"
                required
                placeholder="10125xxx"
                value={newNim}
                onChange={(e) =>
                  setNewNim(e.target.value.replace(/[^0-9]/g, ""))
                }
                disabled={isPending}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-sm focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="new-name"
                className="block text-xs font-semibold text-slate-700"
              >
                Nama Lengkap Mahasiswa
              </label>
              <input
                id="new-name"
                type="text"
                required
                placeholder="Nama lengkap sesuai absen"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                disabled={isPending}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                disabled={isPending}
                className="w-full rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:opacity-60"
              >
                Simpan
              </button>
            </div>
          </div>
        </form>

        {/* Form Impor CSV */}
        <form
          onSubmit={handleCsvImport}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
        >
          <div className="mb-3 flex items-center gap-2">
            <Upload className="h-5 w-5 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-900">
              Impor dari CSV
            </h2>
          </div>
          <p className="mb-3 text-xs text-slate-500">
            Format kolom: <code className="font-mono">NIM,Nama Lengkap</code>{" "}
            (maks 1 MB).
          </p>
          <div className="flex flex-col gap-2.5">
            <input
              type="file"
              name="csvFile"
              accept=".csv,text/csv"
              required
              disabled={isPending}
              className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100"
            />
            <button
              type="submit"
              disabled={isPending}
              className="rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100 disabled:opacity-60"
            >
              Unggah & Impor CSV
            </button>
          </div>
        </form>
      </div>

      {/* Tabel Daftar Mahasiswa */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Daftar Mahasiswa ({filteredStudents.length} dari{" "}
              {initialStudents.length})
            </h2>
            <p className="text-xs text-slate-500">
              Mahasiswa yang dinonaktifkan tidak dihitung dalam kewajiban
              tunggakan kas.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
              <input
                type="search"
                placeholder="Cari nama atau NIM..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className=" rounded-xl border border-slate-300 py-1.5 pr-3 pl-9 text-xs focus:border-indigo-600 focus:outline-none sm:text-sm"
              />
            </div>

            <select
              aria-label="Filter status mahasiswa"
              value={filterStatus}
              onChange={(e) =>
                setFilterStatus(
                  e.target.value as "ALL" | "ACTIVE" | "INACTIVE"
                )
              }
              className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 sm:text-sm"
            >
              <option value="ALL">Semua Status</option>
              <option value="ACTIVE">Aktif Saja</option>
              <option value="INACTIVE">Nonaktif Saja</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-600">
              <tr>
                <th className="px-5 py-3">No</th>
                <th className="px-5 py-3">NIM / NPM</th>
                <th className="px-5 py-3">Nama Lengkap</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-8 text-center text-sm text-slate-500"
                  >
                    Tidak ada mahasiswa yang cocok dengan pencarian.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student, idx) => (
                  <tr key={student.id} className="hover:bg-slate-50/80">
                    <td className="px-5 py-3 text-xs text-slate-500">
                      {idx + 1}
                    </td>
                    <td className="px-5 py-3 font-mono font-semibold text-slate-800">
                      {student.nim}
                    </td>
                    <td className="px-5 py-3 font-medium text-slate-900">
                      {student.full_name}
                    </td>
                    <td className="px-5 py-3">
                      {student.is_active ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Aktif
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                          <XCircle className="h-3.5 w-3.5" />
                          Nonaktif
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(student)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Ubah
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleActive(student)}
                          disabled={isPending}
                          className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                            student.is_active
                              ? "border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
                              : "border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                          }`}
                        >
                          {student.is_active ? "Nonaktifkan" : "Aktifkan"}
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

      {/* Modal Edit Mahasiswa */}
      {editingStudent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-student-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3
                id="edit-student-title"
                className="text-base font-bold text-slate-900"
              >
                Ubah Data Mahasiswa
              </h3>
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label
                  htmlFor="edit-nim"
                  className="block text-xs font-semibold text-slate-700"
                >
                  NIM / NPM
                </label>
                <input
                  id="edit-nim"
                  type="text"
                  inputMode="numeric"
                  required
                  value={editNim}
                  onChange={(e) =>
                    setEditNim(e.target.value.replace(/[^0-9]/g, ""))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-name"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Nama Lengkap
                </label>
                <input
                  id="edit-name"
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  id="edit-active"
                  type="checkbox"
                  checked={editActive}
                  onChange={(e) => setEditActive(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                />
                <label
                  htmlFor="edit-active"
                  className="text-sm font-medium text-slate-700"
                >
                  Mahasiswa Aktif (ikut perhitungan wajib kas)
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingStudent(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

