import { NextResponse, type NextRequest } from 'next/server';

function getSecretAdminPath(): string | undefined {
  const cfCtx = (
    globalThis as Record<symbol, { env?: Record<string, unknown> } | undefined>
  )[Symbol.for('__cloudflare-context__')];
  const fromCf = typeof cfCtx?.env?.ADMIN_PATH === 'string' ? cfCtx.env.ADMIN_PATH : undefined;
  const raw = fromCf || process.env.ADMIN_PATH;
  return raw?.trim().replace(/^\/+|\/+$/g, '') || undefined;
}

export function middleware(req: NextRequest) {
  const secret = getSecretAdminPath();
  const { pathname } = req.nextUrl;

  // Direct /admin access must always return 404
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return new NextResponse(null, { status: 404 });
  }

  // Secret ADMIN_PATH -> internal /admin/* rewrite with noindex, nofollow
  if (secret && (pathname === `/${secret}` || pathname.startsWith(`/${secret}/`))) {
    const url = req.nextUrl.clone();
    const suffix = pathname.slice(`/${secret}`.length);
    url.pathname = `/admin${suffix}` || '/admin';
    const res = NextResponse.rewrite(url);
    res.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|assets/).*)'],
};
