import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE, verifySessionToken } from 'lib/auth';

// Admin pages anyone can view without signing in.
const PUBLIC_PATHS = ['/admin/default'];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const authed = await verifySessionToken(req.cookies.get(SESSION_COOKIE)?.value);

  const isPublic = PUBLIC_PATHS.some(
    (p) => pathname === p || pathname.startsWith(p + '/'),
  );

  if (pathname.startsWith('/admin') && !isPublic && !authed) {
    const url = req.nextUrl.clone();
    url.pathname = '/auth/sign-in';
    url.search = '';
    return NextResponse.redirect(url);
  }
  if (pathname.startsWith('/auth') && authed) {
    const url = req.nextUrl.clone();
    url.pathname = '/admin/default';
    url.search = '';
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/auth/:path*'],
};
