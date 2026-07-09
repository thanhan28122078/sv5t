import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function GET() {
  await requireAdmin();
  const cycles = await prisma.evaluationCycle.findMany({ orderBy: { createdAt: 'desc' } });
  return NextResponse.json({ cycles });
}

export async function POST(request: Request) {
  await requireAdmin();
  const body = await request.json();
  if (!body.name || !body.academicYear) {
    return NextResponse.json({ error: 'Thiếu tên năm xét hoặc năm học.' }, { status: 400 });
  }
  if (body.isActive) {
    await prisma.evaluationCycle.updateMany({ data: { isActive: false } });
  }
  const cycle = await prisma.evaluationCycle.create({
    data: {
      name: String(body.name),
      academicYear: String(body.academicYear),
      isActive: Boolean(body.isActive),
      globalSubCriteriaRuleEnabled: Boolean(body.globalSubCriteriaRuleEnabled),
      globalSubCriteriaRequiredCount: Number(body.globalSubCriteriaRequiredCount || 0)
    }
  });
  return NextResponse.json({ cycle });
}
