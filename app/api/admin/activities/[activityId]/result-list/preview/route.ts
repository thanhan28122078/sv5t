import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function GET(_request: Request, { params }: { params: { activityId: string } }) {
  await requireAdmin();
  const count = await prisma.activityResultEntry.count({ where: { activityId: params.activityId } });
  const sample = await prisma.activityResultEntry.findMany({
    where: { activityId: params.activityId },
    take: 10,
    orderBy: { createdAt: 'desc' }
  });
  return NextResponse.json({ count, sample });
}
