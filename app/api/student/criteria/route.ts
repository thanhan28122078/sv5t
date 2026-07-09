import { NextResponse } from 'next/server';
import { requireStudent } from '@/lib/auth';
import { getActiveCycle } from '@/lib/evaluation';
import { prisma } from '@/lib/db';

export async function GET() {
  const student = await requireStudent();
  const cycle = await getActiveCycle();
  if (!cycle) return NextResponse.json({ error: 'Chưa có năm xét active.' }, { status: 404 });

  const groups = await prisma.criteriaGroup.findMany({
    where: { cycleId: cycle.id },
    orderBy: { displayOrder: 'asc' },
    include: {
      criteria: {
        orderBy: { displayOrder: 'asc' },
        include: {
          mappings: {
            include: {
              activity: {
                include: {
                  submissions: { where: { studentId: student.id }, include: { evidence: true } }
                }
              }
            }
          }
        }
      }
    }
  });
  return NextResponse.json({ cycle, groups });
}
