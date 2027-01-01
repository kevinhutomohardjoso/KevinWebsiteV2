import { NextResponse, type NextRequest } from 'next/server';

export function middleware(req: NextRequest) {
  const secret = process.env.ADMIN_PATH?.trim().replace(/^\/+|\/+$/g, '');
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
