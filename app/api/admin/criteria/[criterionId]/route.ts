import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';
import type { CriterionType } from '@prisma/client';

export async function PUT(request: Request, { params }: { params: { criterionId: string } }) {
  await requireAdmin();
  const body = await request.json();
  const criterion = await prisma.criterion.update({
    where: { id: params.criterionId },
    data: {
      name: body.name,
      description: body.description,
      type: body.type as CriterionType | undefined,
      isRequired: typeof body.isRequired === 'boolean' ? body.isRequired : undefined,
      displayOrder: body.displayOrder === undefined ? undefined : Number(body.displayOrder)
    }
  });
  return NextResponse.json({ criterion });
}

export async function DELETE(_request: Request, { params }: { params: { criterionId: string } }) {
  await requireAdmin();
  await prisma.criterion.delete({ where: { id: params.criterionId } });
  return NextResponse.json({ ok: true });
}
