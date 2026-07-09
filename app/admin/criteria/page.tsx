import { AppShell } from '@/components/AppShell';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { serialize } from '@/lib/serialize';
import { CriteriaClient } from './CriteriaClient';

export default async function AdminCriteriaPage() {
  const user = await requireAdmin();
  const cycles = await prisma.evaluationCycle.findMany({ orderBy: { createdAt: 'desc' } });
  const activeCycle = cycles.find(c => c.isActive) ?? cycles[0];
  const groups = activeCycle
    ? await prisma.criteriaGroup.findMany({
        where: { cycleId: activeCycle.id },
        orderBy: { displayOrder: 'asc' },
        include: { criteria: { orderBy: { displayOrder: 'asc' } } }
      })
    : [];
  return (
    <AppShell user={user}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Quản lý tiêu chí</h1>
        <p className="mt-1 text-sm text-slate-500">Tạo nhóm tiêu chí, tiêu chí chính/phụ và rule xét đạt.</p>
      </div>
      <CriteriaClient cycles={serialize(cycles)} groups={serialize(groups)} />
    </AppShell>
  );
}
