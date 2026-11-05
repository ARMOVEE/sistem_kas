import { getAllStudents } from "@/lib/supabase/repository";
import { StudentsClient } from "./StudentsClient";

export const dynamic = "force-dynamic";

export default async function AdminStudentsPage() {
  const students = await getAllStudents();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Kelola Data Mahasiswa
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Tambah, ubah, atau nonaktifkan anggota kelas. Seluruh 36 mahasiswa
          Kelas C3.25 telah dimuat.
        </p>
      </div>

      <StudentsClient initialStudents={students} />
    </div>
  );
}

