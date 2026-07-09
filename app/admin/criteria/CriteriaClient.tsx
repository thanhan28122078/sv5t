'use client';

import { FormEvent, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

type Criterion = { id: string; groupId: string; name: string; type: 'MAIN' | 'SUB'; isRequired: boolean; displayOrder: number; description?: string | null };
type Group = { id: string; cycleId: string; name: string; description?: string | null; displayOrder: number; subCriteriaRuleType: 'NONE' | 'PER_GROUP' | 'GLOBAL'; requiredSubCriteriaCount: number; criteria: Criterion[] };
type Cycle = { id: string; name: string; isActive: boolean };

export function CriteriaClient({ cycles, groups }: { cycles: Cycle[]; groups: Group[] }) {
  const router = useRouter();
  const activeCycle = cycles.find(c => c.isActive) ?? cycles[0];
  const [selectedGroupId, setSelectedGroupId] = useState(groups[0]?.id ?? '');
  const selectedGroup = useMemo(() => groups.find(g => g.id === selectedGroupId), [groups, selectedGroupId]);

  async function post(url: string, payload: unknown) {
    await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    router.refresh();
  }

  async function createGroup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await post('/api/admin/criteria-groups', {
      cycleId: form.get('cycleId'),
      name: form.get('name'),
      description: form.get('description'),
      displayOrder: Number(form.get('displayOrder') || 0),
      subCriteriaRuleType: form.get('subCriteriaRuleType'),
      requiredSubCriteriaCount: Number(form.get('requiredSubCriteriaCount') || 0)
    });
  }

  async function createCriterion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await post('/api/admin/criteria', {
      groupId: form.get('groupId'),
      name: form.get('name'),
      description: form.get('description'),
      type: form.get('type'),
      isRequired: form.get('isRequired') === 'on',
      displayOrder: Number(form.get('displayOrder') || 0)
    });
  }

  async function remove(url: string) {
    if (!confirm('Bạn chắc chắn muốn xóa?')) return;
    await fetch(url, { method: 'DELETE' });
    router.refresh();
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
      <div className="space-y-6">
        <form onSubmit={createGroup} className="card">
          <h2 className="text-lg font-bold">Tạo nhóm tiêu chí</h2>
          <label className="mt-4 block text-sm font-medium">Năm xét</label>
          <select name="cycleId" className="mt-1 w-full" defaultValue={activeCycle?.id} required>
            {cycles.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <label className="mt-4 block text-sm font-medium">Tên nhóm</label>
          <input name="name" className="mt-1 w-full" placeholder="Đạo đức tốt" required />
          <label className="mt-4 block text-sm font-medium">Mô tả</label>
          <textarea name="description" className="mt-1 w-full" rows={3} />
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div><label className="block text-sm font-medium">Thứ tự</label><input name="displayOrder" type="number" className="mt-1 w-full" defaultValue="0" /></div>
            <div><label className="block text-sm font-medium">Rule phụ</label><select name="subCriteriaRuleType" className="mt-1 w-full"><option value="NONE">Không</option><option value="PER_GROUP">Theo nhóm</option><option value="GLOBAL">Global</option></select></div>
          </div>
          <label className="mt-4 block text-sm font-medium">Số tiêu chí phụ cần đạt</label>
          <input name="requiredSubCriteriaCount" type="number" min="0" className="mt-1 w-full" defaultValue="1" />
          <button className="btn-primary mt-5 w-full">Tạo nhóm</button>
        </form>

        <form onSubmit={createCriterion} className="card">
          <h2 className="text-lg font-bold">Tạo tiêu chí</h2>
          <label className="mt-4 block text-sm font-medium">Nhóm</label>
          <select name="groupId" className="mt-1 w-full" value={selectedGroupId} onChange={e => setSelectedGroupId(e.target.value)} required>
            {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
          <label className="mt-4 block text-sm font-medium">Tên tiêu chí</label>
          <input name="name" className="mt-1 w-full" required />
          <label className="mt-4 block text-sm font-medium">Loại</label>
          <select name="type" className="mt-1 w-full"><option value="MAIN">Tiêu chí chính</option><option value="SUB">Tiêu chí phụ</option></select>
          <label className="mt-4 flex items-center gap-2 text-sm"><input name="isRequired" type="checkbox" /> Bắt buộc</label>
          <label className="mt-4 block text-sm font-medium">Thứ tự</label>
          <input name="displayOrder" type="number" className="mt-1 w-full" defaultValue="0" />
          <button className="btn-primary mt-5 w-full">Tạo tiêu chí</button>
        </form>
      </div>

      <section className="card">
        <h2 className="text-lg font-bold">Tree tiêu chí</h2>
        <p className="mt-1 text-sm text-slate-500">Không hard-code 5 tiêu chí; admin có thể thêm/xóa/sắp xếp.</p>
        <div className="mt-5 space-y-4">
          {groups.map(group => (
            <div key={group.id} className="rounded-2xl border border-slate-200 p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-bold text-slate-900">{group.name}</h3>
                  <p className="text-sm text-slate-500">Rule phụ: {group.subCriteriaRuleType} — cần {group.requiredSubCriteriaCount}</p>
                </div>
                <button className="text-sm font-semibold text-rose-600" onClick={() => remove(`/api/admin/criteria-groups/${group.id}`)}>Xóa nhóm</button>
              </div>
              <div className="mt-3 space-y-2">
                {group.criteria.map(criterion => (
                  <div key={criterion.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-sm">
                    <span>{criterion.type === 'MAIN' ? 'Tiêu chí chính' : 'Tiêu chí phụ'}: <b>{criterion.name}</b> {criterion.isRequired && <span className="text-blue-700">[Bắt buộc]</span>}</span>
                    <button className="font-semibold text-rose-600" onClick={() => remove(`/api/admin/criteria/${criterion.id}`)}>Xóa</button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
