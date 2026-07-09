import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';
import type { ActivityStatus } from '@prisma/client';

export async function PUT(request: Request, { params }: { params: { activityId: string } }) {
  await requireAdmin();
  const body = await request.json();
  const criterionIds = Array.isArray(body.criterionIds) ? body.criterionIds : undefined;
  if (body.status === 'PUBLISHED' && criterionIds?.length === 0) {
    return NextResponse.json({ error: 'Hoạt động phải gán vào ít nhất một tiêu chí trước khi publish.' }, { status: 400 });
  }

  const activity = await prisma.$transaction(async tx => {
    if (criterionIds) {
      await tx.activityCriterionMapping.deleteMany({ where: { activityId: params.activityId } });
      await tx.activityCriterionMapping.createMany({
        data: criterionIds.map((criterionId: string) => ({ activityId: params.activityId, criterionId }))
      });
    }
    return tx.activity.update({
      where: { id: params.activityId },
      data: {
        name: body.name,
        description: body.description,
        organizer: body.organizer,
        startDate: body.startDate ? new Date(body.startDate) : undefined,
        endDate: body.endDate ? new Date(body.endDate) : undefined,
        status: body.status as ActivityStatus | undefined,
        hasResultList: typeof body.hasResultList === 'boolean' ? body.hasResultList : undefined,
        allowAdditionalEvidence: typeof body.allowAdditionalEvidence === 'boolean' ? body.allowAdditionalEvidence : undefined,
        allowSubmissionAfterEnd: typeof body.allowSubmissionAfterEnd === 'boolean' ? body.allowSubmissionAfterEnd : undefined
      }
    });
  });
  return NextResponse.json({ activity });
}

export async function DELETE(_request: Request, { params }: { params: { activityId: string } }) {
  await requireAdmin();
  await prisma.activity.delete({ where: { id: params.activityId } });
  return NextResponse.json({ ok: true });
}
