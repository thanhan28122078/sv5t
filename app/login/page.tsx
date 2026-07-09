'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('student@example.com');
  const [password, setPassword] = useState('student123456');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setLoading(true);
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || 'Đăng nhập thất bại.');
      return;
    }
    router.push(data.user.role === 'ADMIN' ? '/admin/dashboard' : '/student/dashboard');
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 via-white to-slate-100 px-4">
      <section className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl ring-1 ring-slate-200 md:grid-cols-2">
        <div className="bg-blue-700 p-8 text-white md:p-10">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-100">MVP demo</p>
          <h1 className="mt-4 text-3xl font-bold md:text-4xl">Website hỗ trợ hồ sơ Sinh viên 5 tốt</h1>
          <p className="mt-4 text-blue-50">
            Theo dõi tiêu chí, tick hoạt động, upload minh chứng, tự động đối chiếu MSSV và duyệt thủ công.
          </p>
          <div className="mt-8 rounded-2xl bg-white/10 p-4 text-sm text-blue-50">
            <p className="font-semibold">Tài khoản demo</p>
            <p className="mt-2">Admin: admin@example.com / admin123456</p>
            <p>Sinh viên: student@example.com / student123456</p>
          </div>
        </div>
        <form onSubmit={submit} className="p-8 md:p-10">
          <h2 className="text-2xl font-bold text-slate-900">Đăng nhập</h2>
          <p className="mt-2 text-sm text-slate-500">Chọn nhanh tài khoản demo hoặc nhập tài khoản của bạn.</p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button type="button" className="btn-secondary" onClick={() => { setEmail('student@example.com'); setPassword('student123456'); }}>
              Dùng tài khoản sinh viên
            </button>
            <button type="button" className="btn-secondary" onClick={() => { setEmail('admin@example.com'); setPassword('admin123456'); }}>
              Dùng tài khoản admin
            </button>
          </div>

          <label className="mt-6 block text-sm font-semibold text-slate-700">Email</label>
          <input className="mt-2 w-full" value={email} onChange={e => setEmail(e.target.value)} type="email" />

          <label className="mt-4 block text-sm font-semibold text-slate-700">Mật khẩu</label>
          <input className="mt-2 w-full" value={password} onChange={e => setPassword(e.target.value)} type="password" />

          {error && <p className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}

          <button className="btn-primary mt-6 w-full" disabled={loading}>
            {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </button>
        </form>
      </section>
    </main>
  );
}
