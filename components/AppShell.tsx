import Link from 'next/link';
import type { User } from '@prisma/client';
import { LogoutButton } from '@/components/LogoutButton';

const adminLinks = [
  ['Dashboard', '/admin/dashboard'],
  ['Năm xét', '/admin/cycles'],
  ['Tiêu chí', '/admin/criteria'],
  ['Hoạt động', '/admin/activities'],
  ['Duyệt minh chứng', '/admin/reviews'],
  ['Sinh viên', '/admin/students']
];

const studentLinks = [
  ['Dashboard', '/student/dashboard'],
  ['Tiêu chí & hoạt động', '/student/criteria'],
  ['Minh chứng của tôi', '/student/submissions']
];

export function AppShell({ user, children }: { user: User; children: React.ReactNode }) {
  const links = user.role === 'ADMIN' ? adminLinks : studentLinks;
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div>
            <Link href="/" className="text-lg font-bold text-blue-700">Sinh viên 5 tốt</Link>
            <p className="text-xs text-slate-500">Xin chào, {user.name}</p>
          </div>
          <nav className="hidden items-center gap-1 md:flex">
            {links.map(([label, href]) => (
              <Link key={href} href={href} className="rounded-xl px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900">
                {label}
              </Link>
            ))}
          </nav>
          <LogoutButton />
        </div>
        <div className="flex gap-1 overflow-x-auto border-t border-slate-100 px-3 py-2 md:hidden">
          {links.map(([label, href]) => (
            <Link key={href} href={href} className="whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">
              {label}
            </Link>
          ))}
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
    </div>
  );
}
