import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';
import type { SubCriteriaRuleType } from '@prisma/client';

export async function PUT(request: Request, { params }: { params: { groupId: string } }) {
  await requireAdmin();
  const body = await request.json();
  const group = await prisma.criteriaGroup.update({
    where: { id: params.groupId },
    data: {
      name: body.name,
      description: body.description,
      displayOrder: body.displayOrder === undefined ? undefined : Number(body.displayOrder),
      subCriteriaRuleType: body.subCriteriaRuleType as SubCriteriaRuleType | undefined,
      requiredSubCriteriaCount: body.requiredSubCriteriaCount === undefined ? undefined : Number(body.requiredSubCriteriaCount)
    }
  });
  return NextResponse.json({ group });
}

export async function DELETE(_request: Request, { params }: { params: { groupId: string } }) {
  await requireAdmin();
  await prisma.criteriaGroup.delete({ where: { id: params.groupId } });
  return NextResponse.json({ ok: true });
}
