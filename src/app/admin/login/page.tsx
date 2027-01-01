import { Suspense } from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getAdminBasePath, requireAdmin } from '@/lib/admin-auth';
import { LoginClient } from '@/components/admin/LoginClient';

export const metadata: Metadata = {
  title: 'Admin Login',
  robots: { index: false, follow: false },
};

async function AdminLoginContent() {
  const adminBasePath = getAdminBasePath();
  const auth = await requireAdmin();
  if (auth) {
    redirect(adminBasePath);
  }
  return <LoginClient adminBasePath={adminBasePath} />;
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <AdminLoginContent />
    </Suspense>
  );
}
