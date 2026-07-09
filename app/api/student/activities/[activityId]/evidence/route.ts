import { NextResponse } from 'next/server';
import { requireStudent } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { saveEvidenceFile } from '@/lib/upload';

export async function POST(request: Request, { params }: { params: { activityId: string } }) {
  const student = await requireStudent();
  const form = await request.formData();
  const externalLink = String(form.get('externalLink') || '').trim();
  const description = String(form.get('description') || '').trim();
  const files = form.getAll('files').filter((item): item is File => item instanceof File && item.size > 0);

  if (!externalLink && !description && files.length === 0) {
    return NextResponse.json({ error: 'Cần ít nhất một minh chứng: file, link hoặc mô tả.' }, { status: 400 });
  }

  const activity = await prisma.activity.findUnique({ where: { id: params.activityId } });
  if (!activity) return NextResponse.json({ error: 'Không tìm thấy hoạt động.' }, { status: 404 });
  if (activity.status === 'DRAFT') return NextResponse.json({ error: 'Hoạt động đang ở trạng thái nháp.' }, { status: 400 });
  if (activity.hasResultList && !activity.allowAdditionalEvidence) {
    return NextResponse.json({ error: 'Hoạt động này không cho phép nộp minh chứng bổ sung.' }, { status: 400 });
  }

  const result = await prisma.$transaction(async tx => {
    const submission = await tx.studentActivitySubmission.upsert({
      where: { studentId_activityId: { studentId: student.id, activityId: activity.id } },
      create: { studentId: student.id, activityId: activity.id, status: 'PENDING_REVIEW' },
      update: { status: 'PENDING_REVIEW', adminNote: null, reviewedAt: null, reviewedByAdminId: null }
    });

    const savedFiles = [];
    for (const file of files) {
      savedFiles.push(await saveEvidenceFile(submission.id, file));
    }

    if (savedFiles.length === 0) {
      await tx.evidence.create({
        data: {
          submissionId: submission.id,
          externalLink: externalLink || null,
          description: description || null
        }
      });
    } else {
      await tx.evidence.createMany({
        data: savedFiles.map(file => ({
          submissionId: submission.id,
          ...file,
          externalLink: externalLink || null,
          description: description || null
        }))
      });
    }

    return submission;
  });

  return NextResponse.json({ submission: result });
}
