import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';
import type { SubmissionStatus } from '@prisma/client';

export async function GET(request: Request) {
  await requireAdmin();
  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status') as SubmissionStatus | null;
  const mssv = searchParams.get('mssv') ?? undefined;
  const submissions = await prisma.studentActivitySubmission.findMany({
    where: {
      status: status ?? undefined,
      student: mssv ? { studentCode: { contains: mssv } } : undefined
    },
    include: {
      student: true,
      evidence: { orderBy: { createdAt: 'desc' } },
      activity: { include: { mappings: { include: { criterion: { include: { group: true } } } } } }
    },
    orderBy: { updatedAt: 'desc' }
  });
  return NextResponse.json({ submissions });
}
