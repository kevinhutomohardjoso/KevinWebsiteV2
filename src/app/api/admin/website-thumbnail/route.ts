import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';

export async function GET(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const targetUrl = req.nextUrl.searchParams.get('url')?.trim();
  if (!targetUrl || !/^https?:\/\//i.test(targetUrl)) {
    return NextResponse.json({ error: 'URL tidak valid.' }, { status: 400 });
  }

  // Try free full-height/viewport screenshot providers so admin can crop 16:9 on canvas without CORS tainting
  const candidates = [
    `https://image.thum.io/get/width/1280/crop/1600/noanimate/${targetUrl}`,
    `https://s0.wp.com/mshots/v1/${encodeURIComponent(targetUrl)}?w=1280&h=960`,
  ];

  for (const shotUrl of candidates) {
    try {
      const res = await fetch(shotUrl, {
        headers: { 'User-Agent': 'Portfolio-Kevin-V2' },
        signal: AbortSignal.timeout(12000),
      });
      if (!res.ok) continue;
      const ct = res.headers.get('content-type') || '';
      if (!ct.startsWith('image/')) continue;
      const buf = await res.arrayBuffer();
      if (buf.byteLength < 1024) continue;
      return new NextResponse(buf, {
        status: 200,
        headers: {
          'Content-Type': ct,
          'Cache-Control': 'no-store',
        },
      });
    } catch {
      // Try next provider
    }
  }

  return NextResponse.json(
    { error: 'Gagal mengambil cuplikan website. Pastikan URL dapat diakses publik atau upload manual.' },
    { status: 502 }
  );
}
