import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(key);
  if (!entry || entry.resetAt <= now) {
    rateLimitMap.set(key, { count: 1, resetAt: now + 60 * 1000 });
    return true;
  }
  if (entry.count >= 60) {
    return false;
  }
  entry.count += 1;
  return true;
}

function detectDevice(ua: string): 'mobile' | 'tablet' | 'desktop' {
  const lower = ua.toLowerCase();
  if (/ipad|tablet/.test(lower)) return 'tablet';
  if (/mobile|android|iphone/.test(lower)) return 'mobile';
  return 'desktop';
}

export async function POST(req: NextRequest) {
  const rateKey =
    req.headers.get('cf-connecting-ip') ??
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    'local';

  if (!checkRateLimit(rateKey)) {
    return NextResponse.json({ ok: false }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const kind = body.kind === 'click' ? 'click' : 'pageview';
  const path = typeof body.path === 'string' ? body.path.slice(0, 200) : '/';
  const lang = body.lang === 'en' ? 'en' : 'id';

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ ok: true, offline: true });
  }

  if (kind === 'click') {
    const eventType =
      typeof body.event_type === 'string' ? body.event_type.slice(0, 80) : 'unknown';
    const target = typeof body.target === 'string' ? body.target.slice(0, 200) : null;

    await supabase.from('click_events').insert({
      event_type: eventType,
      target,
      path,
    });

    return NextResponse.json({ ok: true });
  }

  // Page view: never store raw IP address
  const referrer =
    typeof body.referrer === 'string' && body.referrer.trim().length > 0
      ? body.referrer.slice(0, 200)
      : null;
  const device = detectDevice(req.headers.get('user-agent') || '');
  const country = (req.headers.get('cf-ipcountry') || 'ID').slice(0, 10);

  await supabase.from('page_views').insert({
    path,
    referrer,
    device,
    country,
    lang,
  });

  return NextResponse.json({ ok: true });
}
