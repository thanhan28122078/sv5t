import { AppShell } from '@/components/AppShell';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { serialize } from '@/lib/serialize';
import { CyclesClient } from './CyclesClient';

export default async function AdminCyclesPage() {
  const user = await requireAdmin();
  const cycles = await prisma.evaluationCycle.findMany({ orderBy: { createdAt: 'desc' } });
  return (
    <AppShell user={user}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Quản lý năm xét danh hiệu</h1>
        <p className="mt-1 text-sm text-slate-500">Tạo năm xét và chọn năm active cho toàn hệ thống.</p>
      </div>
      <CyclesClient cycles={serialize(cycles)} />
    </AppShell>
  );
}
