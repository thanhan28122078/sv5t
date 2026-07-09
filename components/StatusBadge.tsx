import type { SubmissionStatus } from '@prisma/client';
import { submissionStatusLabels, submissionStatusTone } from '@/lib/labels';

const toneClasses = {
  neutral: 'bg-slate-100 text-slate-700 ring-slate-200',
  success: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  warning: 'bg-amber-50 text-amber-700 ring-amber-200',
  danger: 'bg-rose-50 text-rose-700 ring-rose-200'
};

export function Badge({ children, tone = 'neutral' }: { children: React.ReactNode; tone?: keyof typeof toneClasses }) {
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${toneClasses[tone]}`}>{children}</span>;
}

export function SubmissionBadge({ status }: { status: SubmissionStatus }) {
  return <Badge tone={submissionStatusTone[status]}>{submissionStatusLabels[status]}</Badge>;
}

export function ProfileStatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; tone: keyof typeof toneClasses }> = {
    not_started: { label: 'Chưa bắt đầu', tone: 'neutral' },
    in_progress: { label: 'Đang hoàn thiện', tone: 'warning' },
    pending_review: { label: 'Chờ duyệt', tone: 'warning' },
    qualified: { label: 'Đủ điều kiện', tone: 'success' },
    not_qualified: { label: 'Chưa đủ điều kiện', tone: 'danger' }
  };
  const item = map[status] ?? { label: status, tone: 'neutral' as const };
  return <Badge tone={item.tone}>{item.label}</Badge>;
}
