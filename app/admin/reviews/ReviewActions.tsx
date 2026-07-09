'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function ReviewActions({ submissionId }: { submissionId: string }) {
  const router = useRouter();
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);

  async function review(decision: 'approve' | 'reject') {
    setLoading(true);
    const res = await fetch(`/api/admin/submissions/${submissionId}/review`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ decision, note })
    });
    setLoading(false);
    if (!res.ok) {
      const data = await res.json();
      alert(data.error || 'Không duyệt được minh chứng.');
      return;
    }
    router.refresh();
  }

  return (
    <div className="mt-3 space-y-2">
      <textarea value={note} onChange={e => setNote(e.target.value)} placeholder="Ghi chú hoặc lý do từ chối" className="w-full" rows={2} />
      <div className="flex gap-2">
        <button disabled={loading} className="btn-primary" onClick={() => review('approve')}>Duyệt</button>
        <button disabled={loading} className="btn-danger" onClick={() => review('reject')}>Từ chối</button>
      </div>
    </div>
  );
}
