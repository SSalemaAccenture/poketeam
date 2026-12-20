export const DEFAULT_REDIRECT = '/team';

const BASE = 'http://poketeam.local';

/**
 * Only allows redirects to a page of this site, e.g. `/teams`.
 * `//evil.com`, `https://evil.com` or tricks such as `/\t/evil.com` (browsers
 * drop tabs and line breaks from URLs) would send the user to another website.
 */
export function getSafeRedirect(target: unknown): string {
  if (
    typeof target !== 'string' ||
    !target.startsWith('/') ||
    /[\s\\]/.test(target)
  ) {
    return DEFAULT_REDIRECT;
  }

  try {
    const url = new URL(target, BASE);
    return url.origin === BASE && !target.startsWith('//')
      ? `${url.pathname}${url.search}${url.hash}`
      : DEFAULT_REDIRECT;
  } catch {
    return DEFAULT_REDIRECT;
  }
}
