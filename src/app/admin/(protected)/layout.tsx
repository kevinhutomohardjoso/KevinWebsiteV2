import { Suspense } from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getAdminBasePath, requireAdmin } from '@/lib/admin-auth';

export const metadata: Metadata = {
  title: 'Admin Panel — Kevin Hutomo Hardjoso',
  robots: { index: false, follow: false },
};

async function AdminAuthGuard({ children }: { children: React.ReactNode }) {
  const adminBasePath = getAdminBasePath();
  const auth = await requireAdmin();
  if (!auth) {
    redirect(`${adminBasePath}/login`);
  }
  return <>{children}</>;
}

export default function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <AdminAuthGuard>{children}</AdminAuthGuard>
    </Suspense>
  );
}
