import { NextResponse } from 'next/server';
import { requireStudent } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function POST(_request: Request, { params }: { params: { activityId: string } }) {
  const student = await requireStudent();
  if (!student.studentCode) return NextResponse.json({ error: 'Tài khoản sinh viên chưa có MSSV.' }, { status: 400 });

  const activity = await prisma.activity.findUnique({
    where: { id: params.activityId },
    include: { resultEntries: { where: { studentCode: student.studentCode } } }
  });
  if (!activity) return NextResponse.json({ error: 'Không tìm thấy hoạt động.' }, { status: 404 });
  if (activity.status === 'DRAFT') return NextResponse.json({ error: 'Hoạt động đang ở trạng thái nháp.' }, { status: 400 });
  if (activity.status === 'ENDED' && !activity.allowSubmissionAfterEnd) {
    return NextResponse.json({ error: 'Hoạt động đã kết thúc và không cho phép nộp bổ sung.' }, { status: 400 });
  }

  let status: 'SELECTED' | 'AUTO_VERIFIED' | 'NOT_FOUND_IN_UPLOADED_RESULT' = 'SELECTED';
  if (activity.hasResultList) {
    status = activity.resultEntries.length > 0 ? 'AUTO_VERIFIED' : 'NOT_FOUND_IN_UPLOADED_RESULT';
  }

  const submission = await prisma.studentActivitySubmission.upsert({
    where: { studentId_activityId: { studentId: student.id, activityId: activity.id } },
    create: { studentId: student.id, activityId: activity.id, status },
    update: { status, adminNote: null, reviewedAt: null, reviewedByAdminId: null }
  });

  return NextResponse.json({ submission });
}
