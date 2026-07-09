import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function PUT(request: Request, { params }: { params: { cycleId: string } }) {
  await requireAdmin();
  const body = await request.json();
  if (body.isActive) {
    await prisma.evaluationCycle.updateMany({ data: { isActive: false } });
  }
  const cycle = await prisma.evaluationCycle.update({
    where: { id: params.cycleId },
    data: {
      name: body.name,
      academicYear: body.academicYear,
      isActive: typeof body.isActive === 'boolean' ? body.isActive : undefined,
      globalSubCriteriaRuleEnabled: typeof body.globalSubCriteriaRuleEnabled === 'boolean' ? body.globalSubCriteriaRuleEnabled : undefined,
      globalSubCriteriaRequiredCount: body.globalSubCriteriaRequiredCount === undefined ? undefined : Number(body.globalSubCriteriaRequiredCount)
    }
  });
  return NextResponse.json({ cycle });
}
