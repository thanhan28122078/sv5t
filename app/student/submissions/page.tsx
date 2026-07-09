import Link from 'next/link';
import { AppShell } from '@/components/AppShell';
import { requireStudent } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { SubmissionBadge } from '@/components/StatusBadge';

export default async function StudentSubmissionsPage() {
  const user = await requireStudent();
  const submissions = await prisma.studentActivitySubmission.findMany({
    where: { studentId: user.id },
    orderBy: { updatedAt: 'desc' },
    include: {
      evidence: { orderBy: { createdAt: 'desc' } },
      activity: { include: { mappings: { include: { criterion: { include: { group: true } } } } } }
    }
  });

  return (
    <AppShell user={user}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Minh chứng và hoạt động của tôi</h1>
        <p className="mt-1 text-sm text-slate-500">Theo dõi trạng thái từng hoạt động đã chọn hoặc đã nộp minh chứng.</p>
      </div>
      <div className="space-y-4">
        {submissions.length === 0 && <div className="card text-slate-500">Bạn chưa chọn hoạt động nào.</div>}
        {submissions.map(submission => (
          <article key={submission.id} className="card">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">{submission.activity.name}</h2>
                <div className="mt-2 flex flex-wrap gap-2 text-xs">
                  {submission.activity.mappings.map(mapping => (
                    <span key={mapping.id} className="rounded-full bg-slate-100 px-2 py-1 text-slate-700">
                      {mapping.criterion.group.name}: {mapping.criterion.name}
                    </span>
                  ))}
                </div>
              </div>
              <SubmissionBadge status={submission.status} />
            </div>
            {submission.adminNote && <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">Ghi chú admin: {submission.adminNote}</p>}
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {submission.evidence.map(evidence => (
                <div key={evidence.id} className="rounded-xl border border-slate-200 p-3 text-sm">
                  {evidence.originalFileName && evidence.fileUrl && <p>File: <Link href={evidence.fileUrl} target="_blank" className="font-semibold text-blue-700">{evidence.originalFileName}</Link></p>}
                  {evidence.externalLink && <p>Link: <Link href={evidence.externalLink} target="_blank" className="font-semibold text-blue-700">{evidence.externalLink}</Link></p>}
                  {evidence.description && <p className="mt-1 text-slate-600">Mô tả: {evidence.description}</p>}
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </AppShell>
  );
}
