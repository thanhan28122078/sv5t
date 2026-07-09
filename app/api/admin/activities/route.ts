import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';
import type { ActivityStatus } from '@prisma/client';

export async function GET(request: Request) {
  await requireAdmin();
  const { searchParams } = new URL(request.url);
  const cycleId = searchParams.get('cycleId') ?? undefined;
  const activities = await prisma.activity.findMany({
    where: { cycleId },
    orderBy: { createdAt: 'desc' },
    include: {
      mappings: { include: { criterion: { include: { group: true } } } },
      _count: { select: { resultEntries: true, submissions: true } }
    }
  });
  return NextResponse.json({ activities });
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  const body = await request.json();
  if (!body.cycleId || !body.name || !Array.isArray(body.criterionIds) || body.criterionIds.length === 0) {
    return NextResponse.json({ error: 'Hoạt động phải có tên, năm xét và ít nhất một tiêu chí.' }, { status: 400 });
  }
  if (body.status === 'PUBLISHED' && body.criterionIds.length === 0) {
    return NextResponse.json({ error: 'Hoạt động phải được gán vào ít nhất một tiêu chí trước khi publish.' }, { status: 400 });
  }

  const activity = await prisma.activity.create({
    data: {
      cycleId: body.cycleId,
      name: String(body.name),
      description: body.description ? String(body.description) : null,
      organizer: body.organizer ? String(body.organizer) : null,
      startDate: body.startDate ? new Date(body.startDate) : null,
      endDate: body.endDate ? new Date(body.endDate) : null,
      status: (body.status || 'DRAFT') as ActivityStatus,
      hasResultList: Boolean(body.hasResultList),
      allowAdditionalEvidence: Boolean(body.allowAdditionalEvidence),
      allowSubmissionAfterEnd: body.allowSubmissionAfterEnd !== false,
      createdByAdminId: admin.id,
      mappings: {
        create: body.criterionIds.map((criterionId: string) => ({ criterionId }))
      }
    },
    include: { mappings: true }
  });
  return NextResponse.json({ activity });
}
