import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { parseResultListCsv } from '@/lib/csv';

export async function POST(request: Request, { params }: { params: { activityId: string } }) {
  const admin = await requireAdmin();
  const form = await request.formData();
  const file = form.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Cần upload file CSV.' }, { status: 400 });
  }
  if (!file.name.toLowerCase().endsWith('.csv')) {
    return NextResponse.json({ error: 'MVP hiện hỗ trợ CSV. Hãy dùng file có cột mssv,ho_ten.' }, { status: 400 });
  }

  const text = await file.text();
  const parsed = parseResultListCsv(text);

  await prisma.$transaction(async tx => {
    await tx.activityResultEntry.deleteMany({ where: { activityId: params.activityId } });
    if (parsed.entries.length > 0) {
      await tx.activityResultEntry.createMany({
        data: parsed.entries.map(entry => ({
          activityId: params.activityId,
          studentCode: entry.studentCode,
          studentName: entry.studentName,
          uploadedByAdminId: admin.id
        }))
      });
    }
    await tx.activity.update({ where: { id: params.activityId }, data: { hasResultList: true } });
  });

  return NextResponse.json({ preview: parsed });
}
