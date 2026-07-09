import { AppShell } from '@/components/AppShell';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { evaluateStudentProfile, getActiveCycle } from '@/lib/evaluation';
import { ProfileStatusBadge } from '@/components/StatusBadge';

export default async function AdminDashboardPage() {
  const user = await requireAdmin();
  const cycle = await getActiveCycle();
  const [studentCount, activityCount, pendingReviewCount] = await Promise.all([
    prisma.user.count({ where: { role: 'STUDENT' } }),
    cycle ? prisma.activity.count({ where: { cycleId: cycle.id } }) : Promise.resolve(0),
    prisma.studentActivitySubmission.count({ where: { status: 'PENDING_REVIEW' } })
  ]);

  const students = await prisma.user.findMany({ where: { role: 'STUDENT' }, take: 20, orderBy: { createdAt: 'asc' } });
  const evaluations = cycle
    ? await Promise.all(students.map(async student => ({ student, evaluation: await evaluateStudentProfile(student.id, cycle.id) })))
    : [];
  const qualifiedCount = evaluations.filter(item => item.evaluation.status === 'qualified').length;
  const startedCount = await prisma.studentActivitySubmission.groupBy({ by: ['studentId'] }).then(rows => rows.length).catch(() => 0);

  return (
    <AppShell user={user}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard admin</h1>
        <p className="mt-1 text-sm text-slate-500">Tổng quan hồ sơ, hoạt động và minh chứng đang chờ duyệt.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-5">
        <div className="card"><p className="text-sm text-slate-500">Năm xét active</p><p className="mt-2 text-xl font-bold">{cycle?.academicYear ?? 'Chưa có'}</p></div>
        <div className="card"><p className="text-sm text-slate-500">Sinh viên</p><p className="mt-2 text-xl font-bold">{studentCount}</p></div>
        <div className="card"><p className="text-sm text-slate-500">Đã bắt đầu</p><p className="mt-2 text-xl font-bold">{startedCount}</p></div>
        <div className="card"><p className="text-sm text-slate-500">Đủ điều kiện</p><p className="mt-2 text-xl font-bold">{qualifiedCount}</p></div>
        <div className="card"><p className="text-sm text-slate-500">Chờ duyệt</p><p className="mt-2 text-xl font-bold">{pendingReviewCount}</p></div>
      </div>

      <section className="card mt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Kết quả sinh viên</h2>
          <p className="text-sm text-slate-500">{activityCount} hoạt động đã tạo</p>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="table">
            <thead><tr><th>Họ tên</th><th>MSSV</th><th>Trạng thái</th><th>Tiến độ</th><th>Lý do</th></tr></thead>
            <tbody>
              {evaluations.map(({ student, evaluation }) => (
                <tr key={student.id}>
                  <td className="font-medium">{student.name}</td>
                  <td>{student.studentCode}</td>
                  <td><ProfileStatusBadge status={evaluation.status} /></td>
                  <td>{evaluation.progressPercent}%</td>
                  <td className="max-w-lg text-slate-500">{evaluation.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AppShell>
  );
}
