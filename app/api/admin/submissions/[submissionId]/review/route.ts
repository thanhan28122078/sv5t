import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function POST(request: Request, { params }: { params: { submissionId: string } }) {
  const admin = await requireAdmin();
  const body = await request.json();
  const decision = body.decision;
  if (!['approve', 'reject'].includes(decision)) {
    return NextResponse.json({ error: 'Decision phải là approve hoặc reject.' }, { status: 400 });
  }
  if (decision === 'reject' && !body.note) {
    return NextResponse.json({ error: 'Cần ghi lý do khi từ chối.' }, { status: 400 });
  }
  const submission = await prisma.studentActivitySubmission.update({
    where: { id: params.submissionId },
    data: {
      status: decision === 'approve' ? 'MANUALLY_APPROVED' : 'REJECTED',
      adminNote: body.note ? String(body.note) : null,
      reviewedByAdminId: admin.id,
      reviewedAt: new Date()
    }
  });
  return NextResponse.json({ submission });
}
