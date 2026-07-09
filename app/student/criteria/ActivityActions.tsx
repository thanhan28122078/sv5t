'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';

export function ActivityActions({ activityId, canSubmitEvidence }: { activityId: string; canSubmitEvidence: boolean }) {
  const router = useRouter();
  const [openEvidence, setOpenEvidence] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function selectActivity() {
    setLoading(true);
    setMessage('');
    const res = await fetch(`/api/student/activities/${activityId}/select`, { method: 'POST' });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) setMessage(data.error || 'Không chọn được hoạt động.');
    else {
      setMessage('Đã cập nhật trạng thái hoạt động.');
      router.refresh();
    }
  }

  async function submitEvidence(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage('');
    const form = new FormData(event.currentTarget);
    const res = await fetch(`/api/student/activities/${activityId}/evidence`, { method: 'POST', body: form });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) setMessage(data.error || 'Không nộp được minh chứng.');
    else {
      setMessage('Đã nộp minh chứng, chờ admin duyệt.');
      setOpenEvidence(false);
      router.refresh();
    }
  }

  return (
    <div className="mt-3 space-y-2">
      <div className="flex flex-wrap gap-2">
        <button disabled={loading} className="btn-secondary" onClick={selectActivity}>Tôi đã tham gia</button>
        {canSubmitEvidence && <button disabled={loading} className="btn-primary" onClick={() => setOpenEvidence(v => !v)}>Nộp minh chứng</button>}
      </div>
      {message && <p className="rounded-xl bg-blue-50 px-3 py-2 text-sm text-blue-700">{message}</p>}
      {openEvidence && (
        <form onSubmit={submitEvidence} className="mt-3 rounded-2xl border border-slate-200 bg-slate-50 p-3">
          <label className="block text-sm font-medium">File minh chứng PDF/JPG/PNG, tối đa 10MB/file</label>
          <input name="files" type="file" accept=".pdf,.jpg,.jpeg,.png" multiple className="mt-2 w-full" />
          <label className="mt-3 block text-sm font-medium">Link minh chứng</label>
          <input name="externalLink" type="url" placeholder="https://drive.google.com/..." className="mt-1 w-full" />
          <label className="mt-3 block text-sm font-medium">Mô tả bổ sung</label>
          <textarea name="description" rows={3} className="mt-1 w-full" />
          <button disabled={loading} className="btn-primary mt-3">Gửi minh chứng</button>
        </form>
      )}
    </div>
  );
}
