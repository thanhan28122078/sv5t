import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';
import type { SubCriteriaRuleType } from '@prisma/client';

export async function GET(request: Request) {
  await requireAdmin();
  const { searchParams } = new URL(request.url);
  const cycleId = searchParams.get('cycleId') ?? undefined;
  const groups = await prisma.criteriaGroup.findMany({
    where: { cycleId },
    orderBy: { displayOrder: 'asc' },
    include: { criteria: { orderBy: { displayOrder: 'asc' } } }
  });
  return NextResponse.json({ groups });
}

export async function POST(request: Request) {
  await requireAdmin();
  const body = await request.json();
  if (!body.cycleId || !body.name) return NextResponse.json({ error: 'Thiếu cycleId hoặc tên nhóm.' }, { status: 400 });
  const group = await prisma.criteriaGroup.create({
    data: {
      cycleId: body.cycleId,
      name: String(body.name),
      description: body.description ? String(body.description) : null,
      displayOrder: Number(body.displayOrder || 0),
      subCriteriaRuleType: (body.subCriteriaRuleType || 'NONE') as SubCriteriaRuleType,
      requiredSubCriteriaCount: Number(body.requiredSubCriteriaCount || 0)
    }
  });
  return NextResponse.json({ group });
}
