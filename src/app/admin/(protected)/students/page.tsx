import {
  getAllPayments,
  getAllStudents,
  getKasSettings,
} from "@/lib/supabase/repository";
import { getVerifiedAdminSession } from "@/lib/supabase/auth";
import { calculateStatus } from "@/lib/kas/calculateStatus";
import { StudentsClient, EnrichedStudentRow } from "./StudentsClient";

export const dynamic = "force-dynamic";

export default async function AdminStudentsPage() {
  const [students, payments, settings, session] = await Promise.all([
    getAllStudents(),
    getAllPayments(),
    getKasSettings(),
    getVerifiedAdminSession(),
  ]);

  const isReadOnly = session?.role === "tamu";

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
      isReadOnly={isReadOnly}
    />
  );
}
