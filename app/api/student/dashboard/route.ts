import { NextResponse } from 'next/server';
import { requireStudent } from '@/lib/auth';
import { getActiveCycle, evaluateStudentProfile } from '@/lib/evaluation';

export async function GET() {
  const student = await requireStudent();
  const cycle = await getActiveCycle();
  if (!cycle) return NextResponse.json({ error: 'Chưa có năm xét active.' }, { status: 404 });
  const evaluation = await evaluateStudentProfile(student.id, cycle.id);
  return NextResponse.json({ student, evaluation });
}
