import Link from 'next/link';
import { AppShell } from '@/components/AppShell';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { SubmissionBadge } from '@/components/StatusBadge';
import { ReviewActions } from './ReviewActions';

export default async function AdminReviewsPage() {
  const user = await requireAdmin();
  const submissions = await prisma.studentActivitySubmission.findMany({
    where: { status: 'PENDING_REVIEW' },
    orderBy: { updatedAt: 'desc' },
    include: {
      student: true,
      evidence: { orderBy: { createdAt: 'desc' } },
      activity: { include: { mappings: { include: { criterion: { include: { group: true } } } } } }
    }
  });

  return (
    <AppShell user={user}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Duyệt minh chứng</h1>
        <p className="mt-1 text-sm text-slate-500">Xem minh chứng đang chờ duyệt, duyệt hoặc từ chối kèm ghi chú.</p>
      </div>

      <div className="space-y-4">
        {submissions.length === 0 && <div className="card text-slate-500">Không có minh chứng đang chờ duyệt.</div>}
        {submissions.map(submission => (
          <article key={submission.id} className="card">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">{submission.activity.name}</h2>
                <p className="text-sm text-slate-500">{submission.student.name} · MSSV {submission.student.studentCode}</p>
                <div className="mt-2"><SubmissionBadge status={submission.status} /></div>
              </div>
              <div className="text-right text-sm text-slate-500">Nộp lúc<br />{submission.updatedAt.toLocaleString('vi-VN')}</div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              {submission.activity.mappings.map(mapping => (
                <span key={mapping.id} className="rounded-full bg-slate-100 px-2 py-1 text-slate-700">
                  {mapping.criterion.group.name}: {mapping.criterion.name}
                </span>
              ))}
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {submission.evidence.map(evidence => (
                <div key={evidence.id} className="rounded-xl border border-slate-200 p-3 text-sm">
                  {evidence.originalFileName && evidence.fileUrl && (
                    <p>File: <Link className="font-semibold text-blue-700" href={evidence.fileUrl} target="_blank">{evidence.originalFileName}</Link></p>
                  )}
                  {evidence.externalLink && <p>Link: <Link className="font-semibold text-blue-700" href={evidence.externalLink} target="_blank">{evidence.externalLink}</Link></p>}
                  {evidence.description && <p className="mt-1 text-slate-600">Mô tả: {evidence.description}</p>}
                </div>
              ))}
            </div>
            <ReviewActions submissionId={submission.id} />
          </article>
        ))}
      </div>
    </AppShell>
  );
}
