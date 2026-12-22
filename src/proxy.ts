import { type NextRequest, NextResponse } from 'next/server';

import { SESSION_COOKIE, verifySessionToken } from '@/lib/server/session-token';

const AUTH_PAGES = ['/login', '/signup'];
const SAFE_METHODS = ['GET', 'HEAD', 'OPTIONS'];

/**
 * CSRF protection: a request that changes data must come from this site.
 * Browsers always send `Sec-Fetch-Site` and/or `Origin` on such requests.
 */
function isCrossSiteRequest(request: NextRequest): boolean {
  const fetchSite = request.headers.get('sec-fetch-site');
  if (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'none') {
    return true;
  }

  const origin = request.headers.get('origin');
  if (!origin) {
    return false;
  }
  try {
    return new URL(origin).host !== request.headers.get('host');
  } catch {
    return true;
  }
}

/**
 * Runs before the matched routes. For pages it is only a fast first check:
 * API routes still verify the session themselves before touching data.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/api/')) {
    if (!SAFE_METHODS.includes(request.method) && isCrossSiteRequest(request)) {
      return NextResponse.json(
        { error: 'Cross-site requests are not allowed' },
        { status: 403 }
      );
    }
    return NextResponse.next();
  }

  const session = await verifySessionToken(
    request.cookies.get(SESSION_COOKIE)?.value
  );

  if (AUTH_PAGES.includes(pathname)) {
    // Logged-in users have nothing to do on the login and signup pages.
    return session
      ? NextResponse.redirect(new URL('/team', request.url))
      : NextResponse.next();
  }

  if (!session) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  // Every matched page except /login and /signup requires a session.
  matcher: [
    '/api/:path*',
    '/pokemon/:path*',
    '/team',
    '/teams/:path*',
    '/login',
    '/signup',
  ],
};
