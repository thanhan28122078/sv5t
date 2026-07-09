import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';
import type { CriterionType } from '@prisma/client';

export async function GET(request: Request) {
  await requireAdmin();
  const { searchParams } = new URL(request.url);
  const groupId = searchParams.get('groupId') ?? undefined;
  const criteria = await prisma.criterion.findMany({ where: { groupId }, orderBy: { displayOrder: 'asc' } });
  return NextResponse.json({ criteria });
}

export async function POST(request: Request) {
  await requireAdmin();
  const body = await request.json();
  if (!body.groupId || !body.name || !body.type) return NextResponse.json({ error: 'Thiếu groupId, tên hoặc loại tiêu chí.' }, { status: 400 });
  const criterion = await prisma.criterion.create({
    data: {
      groupId: body.groupId,
      name: String(body.name),
      description: body.description ? String(body.description) : null,
      type: body.type as CriterionType,
      isRequired: Boolean(body.isRequired),
      displayOrder: Number(body.displayOrder || 0)
    }
  });
  return NextResponse.json({ criterion });
}
