import Link from 'next/link';
import { AppShell } from '@/components/AppShell';
import { requireStudent } from '@/lib/auth';
import { evaluateStudentProfile, getActiveCycle } from '@/lib/evaluation';
import { ProgressBar } from '@/components/ProgressBar';
import { ProfileStatusBadge } from '@/components/StatusBadge';

export default async function StudentDashboardPage() {
  const user = await requireStudent();
  const cycle = await getActiveCycle();
  if (!cycle) {
    return <AppShell user={user}><div className="card">Chưa có năm xét active.</div></AppShell>;
  }
  const evaluation = await evaluateStudentProfile(user.id, cycle.id);

  return (
    <AppShell user={user}>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Dashboard hồ sơ</h1>
          <p className="mt-1 text-sm text-slate-500">{user.name} · MSSV {user.studentCode} · {cycle.name}</p>
        </div>
        <ProfileStatusBadge status={evaluation.status} />
      </div>

      <section className="card">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold">Tiến độ tổng thể</h2>
            <p className="mt-1 text-sm text-slate-500">{evaluation.reason}</p>
          </div>
          <p className="text-3xl font-bold text-blue-700">{evaluation.progressPercent}%</p>
        </div>
        <div className="mt-4"><ProgressBar value={evaluation.progressPercent} /></div>
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-sm text-slate-500">Tiêu chí chính bắt buộc</p>
            <p className="mt-1 text-xl font-bold">{evaluation.requiredMainPassed}/{evaluation.requiredMainTotal}</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-sm text-slate-500">Tiêu chí phụ cần đạt</p>
            <p className="mt-1 text-xl font-bold">{evaluation.subCriteriaPassedForRequiredRules}/{evaluation.requiredSubCriteriaTotal}</p>
          </div>
        </div>
      </section>

      <section className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {evaluation.groups.map(group => (
          <div key={group.groupId} className="card">
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-bold">{group.name}</h3>
              <span className={`rounded-full px-2 py-1 text-xs font-semibold ${group.status === 'passed' ? 'bg-emerald-50 text-emerald-700' : group.status === 'pending' ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700'}`}>{group.status === 'passed' ? 'Đã đạt' : group.status === 'pending' ? 'Chờ duyệt' : 'Còn thiếu'}</span>
            </div>
            <p className="mt-3 text-sm text-slate-600">Tiêu chí chính: {group.requiredMainPassed}/{group.requiredMainTotal}</p>
            <p className="text-sm text-slate-600">Tiêu chí phụ: {group.subCriteriaPassed}/{group.requiredSubCriteriaCount || group.subCriteriaTotal}</p>
            {group.missingRequiredMainNames.length > 0 && <p className="mt-2 text-sm text-rose-600">Thiếu: {group.missingRequiredMainNames.join(', ')}</p>}
          </div>
        ))}
      </section>

      <div className="mt-6">
        <Link href="/student/criteria" className="btn-primary">Xem tiêu chí và chọn hoạt động</Link>
      </div>
    </AppShell>
  );
}
