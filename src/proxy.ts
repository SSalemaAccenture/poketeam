import { type NextRequest, NextResponse } from 'next/server';

import { type Locale, LOCALE_COOKIE } from '@/lib/i18n/config';
import { getPreferredLocale } from '@/lib/i18n/negotiate';
import { getPathLocale, localizePath, stripLocale } from '@/lib/i18n/paths';
import { SESSION_COOKIE, verifySessionToken } from '@/lib/server/session-token';

const AUTH_PAGES = ['/login', '/signup'];
const PROTECTED_PAGES = ['/pokemon', '/team', '/teams'];
const SAFE_METHODS = ['GET', 'HEAD', 'OPTIONS'];
const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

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

/** Checks the session on the pages that depend on it. `path` has no language prefix. */
async function guardPage(
  request: NextRequest,
  locale: Locale,
  path: string
): Promise<NextResponse> {
  const isAuthPage = AUTH_PAGES.includes(path);
  const isProtected = PROTECTED_PAGES.some(
    (page) => path === page || path.startsWith(`${page}/`)
  );
  if (!isAuthPage && !isProtected) {
    return NextResponse.next();
  }

  const session = await verifySessionToken(
    request.cookies.get(SESSION_COOKIE)?.value
  );

  if (isAuthPage) {
    // Logged-in users have nothing to do on the login and signup pages.
    return session
      ? NextResponse.redirect(
          new URL(localizePath(locale, '/team'), request.url)
        )
      : NextResponse.next();
  }

  if (!session) {
    const loginUrl = new URL(localizePath(locale, '/login'), request.url);
    // Without the language: the login page sends the user back in its own language.
    loginUrl.searchParams.set('next', path);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

/**
 * Runs before every page and API call. For pages it is only a fast first check:
 * API routes still verify the session themselves before touching data.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/api/')) {
    if (!SAFE_METHODS.includes(request.method) && isCrossSiteRequest(request)) {
      return NextResponse.json(
        { code: 'crossSite', error: 'Cross-site requests are not allowed' },
        { status: 403 }
      );
    }
    return NextResponse.next();
  }

  const savedLocale = request.cookies.get(LOCALE_COOKIE)?.value;
  const locale = getPathLocale(pathname);

  // Every page lives under a language: `/pokemon` → `/fr/pokemon`.
  if (!locale) {
    const url = request.nextUrl.clone();
    url.pathname = localizePath(
      getPreferredLocale(savedLocale, request.headers.get('accept-language')),
      pathname
    );
    return NextResponse.redirect(url);
  }

  const response = await guardPage(request, locale, stripLocale(pathname));

  if (savedLocale !== locale) {
    response.cookies.set(LOCALE_COOKIE, locale, {
      path: '/',
      maxAge: ONE_YEAR_IN_SECONDS,
      sameSite: 'lax',
    });
  }

  return response;
}

export const config = {
  // Everything except Next.js internals and files such as /favicon.ico or /images/*.png.
  matcher: ['/((?!_next/|.*\\..*).*)'],
};
