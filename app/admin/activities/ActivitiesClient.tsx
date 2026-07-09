'use client';

import { FormEvent, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

type Criterion = { id: string; name: string; type: 'MAIN' | 'SUB'; group: { name: string } };
type Group = { id: string; name: string; criteria: Criterion[] };
type Cycle = { id: string; name: string; isActive: boolean };
type Activity = {
  id: string;
  name: string;
  description?: string | null;
  organizer?: string | null;
  status: 'DRAFT' | 'PUBLISHED' | 'ENDED';
  hasResultList: boolean;
  allowAdditionalEvidence: boolean;
  mappings: Array<{ criterion: Criterion }>;
  _count?: { resultEntries: number; submissions: number };
};

export function ActivitiesClient({ cycles, groups, activities }: { cycles: Cycle[]; groups: Group[]; activities: Activity[] }) {
  const router = useRouter();
  const activeCycle = cycles.find(c => c.isActive) ?? cycles[0];
  const allCriteria = useMemo(() => groups.flatMap(group => group.criteria.map(c => ({ ...c, group: { name: group.name } }))), [groups]);
  const [message, setMessage] = useState('');

  async function createActivity(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    const form = new FormData(event.currentTarget);
    const criterionIds = form.getAll('criterionIds').map(String);
    const payload = {
      cycleId: form.get('cycleId'),
      name: form.get('name'),
      description: form.get('description'),
      organizer: form.get('organizer'),
      startDate: form.get('startDate'),
      endDate: form.get('endDate'),
      status: form.get('status'),
      hasResultList: form.get('hasResultList') === 'on',
      allowAdditionalEvidence: form.get('allowAdditionalEvidence') === 'on',
      allowSubmissionAfterEnd: form.get('allowSubmissionAfterEnd') === 'on',
      criterionIds
    };
    const res = await fetch('/api/admin/activities', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const data = await res.json();
    if (!res.ok) setMessage(data.error || 'Không tạo được hoạt động.');
    else {
      setMessage('Đã tạo hoạt động.');
      router.refresh();
    }
  }

  async function uploadResultList(event: FormEvent<HTMLFormElement>, activityId: string) {
    event.preventDefault();
    setMessage('');
    const form = new FormData(event.currentTarget);
    const res = await fetch(`/api/admin/activities/${activityId}/result-list/upload`, { method: 'POST', body: form });
    const data = await res.json();
    if (!res.ok) setMessage(data.error || 'Upload thất bại.');
    else {
      setMessage(`Upload xong: ${data.preview.validRows}/${data.preview.totalRows} dòng hợp lệ.`);
      router.refresh();
    }
  }

  async function deleteActivity(activityId: string) {
    if (!confirm('Xóa hoạt động này?')) return;
    await fetch(`/api/admin/activities/${activityId}`, { method: 'DELETE' });
    router.refresh();
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
      <form onSubmit={createActivity} className="card">
        <h2 className="text-lg font-bold">Tạo hoạt động</h2>
        <label className="mt-4 block text-sm font-medium">Năm xét</label>
        <select name="cycleId" className="mt-1 w-full" defaultValue={activeCycle?.id} required>
          {cycles.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <label className="mt-4 block text-sm font-medium">Tên hoạt động</label>
        <input name="name" className="mt-1 w-full" required />
        <label className="mt-4 block text-sm font-medium">Mô tả</label>
        <textarea name="description" className="mt-1 w-full" rows={3} />
        <label className="mt-4 block text-sm font-medium">Đơn vị tổ chức</label>
        <input name="organizer" className="mt-1 w-full" />
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div><label className="block text-sm font-medium">Bắt đầu</label><input name="startDate" type="date" className="mt-1 w-full" /></div>
          <div><label className="block text-sm font-medium">Kết thúc</label><input name="endDate" type="date" className="mt-1 w-full" /></div>
        </div>
        <label className="mt-4 block text-sm font-medium">Trạng thái</label>
        <select name="status" className="mt-1 w-full" defaultValue="PUBLISHED"><option value="DRAFT">Nháp</option><option value="PUBLISHED">Đã công bố</option><option value="ENDED">Đã kết thúc</option></select>
        <div className="mt-4 space-y-2 text-sm">
          <label className="flex items-center gap-2"><input name="hasResultList" type="checkbox" /> Có danh sách kết quả</label>
          <label className="flex items-center gap-2"><input name="allowAdditionalEvidence" type="checkbox" defaultChecked /> Cho phép minh chứng bổ sung</label>
          <label className="flex items-center gap-2"><input name="allowSubmissionAfterEnd" type="checkbox" defaultChecked /> Cho phép nộp sau khi ended</label>
        </div>
        <label className="mt-4 block text-sm font-medium">Gán tiêu chí</label>
        <div className="mt-2 max-h-56 space-y-2 overflow-auto rounded-xl border border-slate-200 p-3">
          {allCriteria.map(c => (
            <label key={c.id} className="flex items-start gap-2 text-sm">
              <input name="criterionIds" value={c.id} type="checkbox" />
              <span><b>{c.group.name}</b> — {c.type === 'MAIN' ? 'Chính' : 'Phụ'}: {c.name}</span>
            </label>
          ))}
        </div>
        {message && <p className="mt-3 rounded-xl bg-blue-50 px-3 py-2 text-sm text-blue-700">{message}</p>}
        <button className="btn-primary mt-5 w-full">Tạo hoạt động</button>
      </form>

      <section className="card">
        <h2 className="text-lg font-bold">Danh sách hoạt động</h2>
        <div className="mt-4 space-y-4">
          {activities.map(activity => (
            <div key={activity.id} className="rounded-2xl border border-slate-200 p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-bold">{activity.name}</h3>
                  <p className="text-sm text-slate-500">{activity.organizer || 'Chưa có đơn vị tổ chức'} · {activity.status}</p>
                  <p className="mt-2 text-sm text-slate-600">{activity.description}</p>
                  <div className="mt-2 flex flex-wrap gap-2 text-xs">
                    {activity.mappings.map(mapping => (
                      <span key={mapping.criterion.id} className="rounded-full bg-slate-100 px-2 py-1 text-slate-700">
                        {mapping.criterion.group.name}: {mapping.criterion.name}
                      </span>
                    ))}
                  </div>
                </div>
                <button className="text-sm font-semibold text-rose-600" onClick={() => deleteActivity(activity.id)}>Xóa</button>
              </div>
              <div className="mt-4 grid gap-3 md:grid-cols-3">
                <div className="rounded-xl bg-slate-50 p-3 text-sm">Danh sách kết quả: <b>{activity.hasResultList ? 'Có' : 'Không'}</b><br />Số dòng: {activity._count?.resultEntries ?? 0}</div>
                <div className="rounded-xl bg-slate-50 p-3 text-sm">Minh chứng bổ sung: <b>{activity.allowAdditionalEvidence ? 'Cho phép' : 'Không'}</b><br />Submissions: {activity._count?.submissions ?? 0}</div>
                <form onSubmit={e => uploadResultList(e, activity.id)} className="rounded-xl bg-slate-50 p-3 text-sm">
                  <label className="font-medium">Upload CSV kết quả</label>
                  <input name="file" type="file" accept=".csv" className="mt-2 w-full" required />
                  <button className="btn-secondary mt-2 w-full">Upload</button>
                </form>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
