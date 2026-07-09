'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';

type Cycle = {
  id: string;
  name: string;
  academicYear: string;
  isActive: boolean;
  globalSubCriteriaRuleEnabled: boolean;
  globalSubCriteriaRequiredCount: number;
};

export function CyclesClient({ cycles }: { cycles: Cycle[] }) {
  const router = useRouter();
  const [error, setError] = useState('');

  async function createCycle(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    const form = new FormData(event.currentTarget);
    const payload = {
      name: form.get('name'),
      academicYear: form.get('academicYear'),
      isActive: form.get('isActive') === 'on',
      globalSubCriteriaRuleEnabled: form.get('globalSubCriteriaRuleEnabled') === 'on',
      globalSubCriteriaRequiredCount: Number(form.get('globalSubCriteriaRequiredCount') || 0)
    };
    const res = await fetch('/api/admin/cycles', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const data = await res.json();
    if (!res.ok) setError(data.error || 'Không tạo được năm xét.');
    else router.refresh();
  }

  async function setActive(cycleId: string) {
    await fetch(`/api/admin/cycles/${cycleId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ isActive: true }) });
    router.refresh();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <form onSubmit={createCycle} className="card">
        <h2 className="text-lg font-bold">Tạo năm xét mới</h2>
        <label className="mt-4 block text-sm font-medium">Tên năm xét</label>
        <input name="name" className="mt-1 w-full" placeholder="Sinh viên 5 tốt 2026-2027" required />
        <label className="mt-4 block text-sm font-medium">Năm học</label>
        <input name="academicYear" className="mt-1 w-full" placeholder="2026-2027" required />
        <label className="mt-4 flex items-center gap-2 text-sm"><input name="isActive" type="checkbox" /> Đặt làm active</label>
        <label className="mt-4 flex items-center gap-2 text-sm"><input name="globalSubCriteriaRuleEnabled" type="checkbox" /> Dùng rule tiêu chí phụ global</label>
        <label className="mt-4 block text-sm font-medium">Số tiêu chí phụ global cần đạt</label>
        <input name="globalSubCriteriaRequiredCount" type="number" min="0" defaultValue="0" className="mt-1 w-full" />
        {error && <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
        <button className="btn-primary mt-5 w-full">Tạo năm xét</button>
      </form>

      <section className="card">
        <h2 className="text-lg font-bold">Danh sách năm xét</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="table">
            <thead><tr><th>Tên</th><th>Năm học</th><th>Global rule</th><th>Trạng thái</th><th></th></tr></thead>
            <tbody>
              {cycles.map(cycle => (
                <tr key={cycle.id}>
                  <td className="font-medium">{cycle.name}</td>
                  <td>{cycle.academicYear}</td>
                  <td>{cycle.globalSubCriteriaRuleEnabled ? `${cycle.globalSubCriteriaRequiredCount} tiêu chí phụ` : 'Không'}</td>
                  <td>{cycle.isActive ? <span className="text-emerald-700 font-semibold">Active</span> : 'Inactive'}</td>
                  <td>{!cycle.isActive && <button className="btn-secondary" onClick={() => setActive(cycle.id)}>Đặt active</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
