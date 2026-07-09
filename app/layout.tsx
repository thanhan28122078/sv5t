import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Sinh viên 5 tốt',
  description: 'Website hỗ trợ sinh viên nộp hồ sơ Sinh viên 5 tốt'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body className="min-h-screen font-sans antialiased">{children}</body>
    </html>
  );
}
