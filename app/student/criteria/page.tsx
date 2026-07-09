import { AppShell } from '@/components/AppShell';
import { requireStudent } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { getActiveCycle } from '@/lib/evaluation';
import { SubmissionBadge } from '@/components/StatusBadge';
import { ActivityActions } from './ActivityActions';

export default async function StudentCriteriaPage() {
  const user = await requireStudent();
  const cycle = await getActiveCycle();
  if (!cycle) return <AppShell user={user}><div className="card">Chưa có năm xét active.</div></AppShell>;

  const groups = await prisma.criteriaGroup.findMany({
    where: { cycleId: cycle.id },
    orderBy: { displayOrder: 'asc' },
    include: {
      criteria: {
        orderBy: { displayOrder: 'asc' },
        include: {
          mappings: {
            include: {
              activity: {
                include: {
                  submissions: { where: { studentId: user.id }, include: { evidence: { orderBy: { createdAt: 'desc' } } } }
                }
              }
            }
          }
        }
      }
    }
  });

  return (
    <AppShell user={user}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Tiêu chí & hoạt động</h1>
        <p className="mt-1 text-sm text-slate-500">Tick hoạt động đã tham gia. Hệ thống tự động đối chiếu MSSV nếu hoạt động có danh sách kết quả.</p>
      </div>

      <div className="space-y-6">
        {groups.map(group => (
          <section key={group.id} className="card">
            <h2 className="text-xl font-bold text-blue-700">{group.name}</h2>
            <p className="mt-1 text-sm text-slate-500">{group.description}</p>
            <div className="mt-5 space-y-5">
              {group.criteria.map(criterion => (
                <div key={criterion.id} className="rounded-2xl border border-slate-200 p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">{criterion.type === 'MAIN' ? 'Tiêu chí chính' : 'Tiêu chí phụ'}</span>
                    {criterion.isRequired && <span className="rounded-full bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-700">Bắt buộc</span>}
                    <h3 className="font-bold">{criterion.name}</h3>
                  </div>
                  <div className="mt-3 grid gap-3 lg:grid-cols-2">
                    {criterion.mappings.map(mapping => {
                      const activity = mapping.activity;
                      const submission = activity.submissions[0];
                      const canSubmitEvidence = !activity.hasResultList || activity.allowAdditionalEvidence;
                      return (
                        <div key={activity.id} className="rounded-xl bg-slate-50 p-4">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <h4 className="font-semibold">{activity.name}</h4>
                              <p className="mt-1 text-sm text-slate-500">{activity.organizer || 'Chưa có đơn vị tổ chức'} · {activity.hasResultList ? 'Có danh sách kết quả' : 'Cần minh chứng thủ công'}</p>
                            </div>
                            {submission ? <SubmissionBadge status={submission.status} /> : <span className="rounded-full bg-white px-2 py-1 text-xs font-semibold text-slate-500 ring-1 ring-slate-200">Chưa chọn</span>}
                          </div>
                          <p className="mt-2 text-sm text-slate-600">{activity.description}</p>
                          {submission?.adminNote && <p className="mt-2 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">Ghi chú admin: {submission.adminNote}</p>}
                          {submission?.evidence?.length ? <p className="mt-2 text-sm text-slate-500">Đã nộp {submission.evidence.length} minh chứng.</p> : null}
                          <ActivityActions activityId={activity.id} canSubmitEvidence={canSubmitEvidence} />
                        </div>
                      );
                    })}
                    {criterion.mappings.length === 0 && <p className="text-sm text-slate-500">Chưa có hoạt động nào được gán.</p>}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </AppShell>
  );
}
