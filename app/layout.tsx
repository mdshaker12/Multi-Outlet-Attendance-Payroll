// app/layout.tsx
import type { Metadata } from 'next';
import './globals.css';
import { AppHeader } from '@/components/layout/app-header';

export const metadata: Metadata = {
  title: 'Multi-Outlet Attendance & Payroll',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground">
        {/* Header is server component, outlet selector hydrates client-side */}
        <AppHeader />
        <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}