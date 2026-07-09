import { AppShell } from '@/components/AppShell';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { evaluateStudentProfile, getActiveCycle } from '@/lib/evaluation';
import { ProfileStatusBadge } from '@/components/StatusBadge';

export default async function AdminStudentsPage() {
  const user = await requireAdmin();
  const cycle = await getActiveCycle();
  const students = await prisma.user.findMany({ where: { role: 'STUDENT' }, orderBy: { name: 'asc' } });
  const rows = cycle ? await Promise.all(students.map(async student => ({ student, evaluation: await evaluateStudentProfile(student.id, cycle.id) }))) : [];
  const qualifiedRows = rows.filter(row => row.evaluation.status === 'qualified');
  const csv = ['ho_ten,mssv,trang_thai,tien_do'].concat(rows.map(row => `${row.student.name},${row.student.studentCode},${row.evaluation.status},${row.evaluation.progressPercent}%`)).join('\n');

  return (
    <AppShell user={user}>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Quản lý sinh viên và kết quả</h1>
          <p className="mt-1 text-sm text-slate-500">Xem tiến độ từng sinh viên và export CSV đơn giản.</p>
        </div>
        <a className="btn-secondary" href={`data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`} download="ket-qua-sinh-vien-5-tot.csv">Export CSV</a>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="card"><p className="text-sm text-slate-500">Tổng sinh viên</p><p className="mt-2 text-2xl font-bold">{students.length}</p></div>
        <div className="card"><p className="text-sm text-slate-500">Đủ điều kiện</p><p className="mt-2 text-2xl font-bold">{qualifiedRows.length}</p></div>
        <div className="card"><p className="text-sm text-slate-500">Năm xét</p><p className="mt-2 text-2xl font-bold">{cycle?.academicYear ?? 'Chưa có'}</p></div>
      </div>

      <section className="card mt-6 overflow-x-auto">
        <table className="table">
          <thead><tr><th>Họ tên</th><th>MSSV</th><th>Email</th><th>Trạng thái</th><th>Tiến độ</th><th>Lý do</th></tr></thead>
          <tbody>
            {rows.map(row => (
              <tr key={row.student.id}>
                <td className="font-medium">{row.student.name}</td>
                <td>{row.student.studentCode}</td>
                <td>{row.student.email}</td>
                <td><ProfileStatusBadge status={row.evaluation.status} /></td>
                <td>{row.evaluation.progressPercent}%</td>
                <td className="max-w-xl text-slate-500">{row.evaluation.reason}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </AppShell>
  );
}
