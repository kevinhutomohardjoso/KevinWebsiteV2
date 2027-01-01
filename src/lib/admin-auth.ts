import { cookies } from 'next/headers';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import { createServerSupabaseClient, isSupabaseServerConfigured } from './supabase/server';

export function getAdminBasePath(): string {
  const cfCtx = (
    globalThis as Record<symbol, { env?: Record<string, unknown> } | undefined>
  )[Symbol.for('__cloudflare-context__')];
  const fromCf = typeof cfCtx?.env?.ADMIN_PATH === 'string' ? cfCtx.env.ADMIN_PATH : undefined;
  const secret = (fromCf || process.env.ADMIN_PATH)?.trim().replace(/^\/+|\/+$/g, '');
  return secret ? `/${secret}` : '/admin';
}

export interface AdminSession {
  user: Pick<User, 'email'>;
  supabase: SupabaseClient | null;
  isDevPreview: boolean;
}

export async function requireAdmin(): Promise<AdminSession | null> {
  // Dev-only preview mode when Supabase is not yet configured
  if (process.env.NODE_ENV === 'development' && !isSupabaseServerConfigured()) {
    const cookieStore = await cookies();
    if (cookieStore.get('kevin_dev_preview')?.value === '1') {
      return {
        user: { email: 'kevin@local-preview' },
        supabase: null,
        isDevPreview: true,
      };
    }
    return null;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return null;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: isAdmin, error } = await supabase.rpc('is_admin');
  if (error || !isAdmin) {
    return null;
  }

  return { user, supabase, isDevPreview: false };
}
