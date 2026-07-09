import path from 'path';
import { readFile } from 'fs/promises';
import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function GET(_request: Request, { params }: { params: { filename: string } }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const fileUrl = `/api/evidence/file/${params.filename}`;
  const evidence = await prisma.evidence.findFirst({
    where: { fileUrl },
    include: { submission: true }
  });
  if (!evidence) return NextResponse.json({ error: 'Không tìm thấy file.' }, { status: 404 });
  if (user.role !== 'ADMIN' && evidence.submission.studentId !== user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const fullPath = path.join(process.cwd(), 'storage', 'evidence', params.filename);
  const data = await readFile(fullPath);
  return new NextResponse(data, {
    headers: {
      'Content-Type': evidence.fileMimeType || 'application/octet-stream',
      'Content-Disposition': `inline; filename="${encodeURIComponent(evidence.originalFileName || params.filename)}"`
    }
  });
}
