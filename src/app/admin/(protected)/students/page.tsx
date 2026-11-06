import {
  getAllPayments,
  getAllStudents,
  getKasSettings,
} from "@/lib/supabase/repository";
import { calculateStatus } from "@/lib/kas/calculateStatus";
import { StudentsClient, EnrichedStudentRow } from "./StudentsClient";

export const dynamic = "force-dynamic";

export default async function AdminStudentsPage() {
  const [students, payments, settings] = await Promise.all([
    getAllStudents(),
    getAllPayments(),
    getKasSettings(),
  ]);

  const enrichedStudents: EnrichedStudentRow[] = students.map((student) => {
    const studentPayments = payments.filter((p) => p.student_id === student.id);
    const statusRes = calculateStatus({
      student,
      payments: studentPayments,
      settings,
    });

    return {
      ...student,
      status: statusRes.status,
      totalPaid: statusRes.totalPaid,
      totalRequired: statusRes.totalRequired,
      arrearsAmount: statusRes.arrearsAmount,
      unpaidWeeks: statusRes.unpaidWeeks,
    };
  });

  return (
    <StudentsClient
      initialStudents={enrichedStudents}
      classNameLabel={settings.class_name}
    />
  );
}
