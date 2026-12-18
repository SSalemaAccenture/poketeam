import { type NextRequest, NextResponse } from 'next/server';

import { SESSION_COOKIE, verifySessionToken } from '@/lib/server/session-token';

const AUTH_PAGES = ['/login', '/signup'];

/**
 * Runs before the matched pages render. It is only a fast first check:
 * API routes still verify the session themselves before touching data.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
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
  matcher: ['/teams/:path*', '/login', '/signup'],
};
