import { AppShell } from '@/components/AppShell';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { serialize } from '@/lib/serialize';
import { ActivitiesClient } from './ActivitiesClient';

export default async function AdminActivitiesPage() {
  const user = await requireAdmin();
  const cycles = await prisma.evaluationCycle.findMany({ orderBy: { createdAt: 'desc' } });
  const activeCycle = cycles.find(c => c.isActive) ?? cycles[0];
  const groups = activeCycle
    ? await prisma.criteriaGroup.findMany({
        where: { cycleId: activeCycle.id },
        orderBy: { displayOrder: 'asc' },
        include: { criteria: { orderBy: { displayOrder: 'asc' }, include: { group: true } } }
      })
    : [];
  const activities = activeCycle
    ? await prisma.activity.findMany({
        where: { cycleId: activeCycle.id },
        orderBy: { createdAt: 'desc' },
        include: {
          mappings: { include: { criterion: { include: { group: true } } } },
          _count: { select: { resultEntries: true, submissions: true } }
        }
      })
    : [];
  return (
    <AppShell user={user}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Quản lý hoạt động</h1>
        <p className="mt-1 text-sm text-slate-500">Tạo hoạt động, gán vào tiêu chí, upload danh sách kết quả CSV.</p>
      </div>
      <ActivitiesClient cycles={serialize(cycles)} groups={serialize(groups)} activities={serialize(activities)} />
    </AppShell>
  );
}
