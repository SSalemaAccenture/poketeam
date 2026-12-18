export const DEFAULT_REDIRECT = '/team';

/**
 * Only allows redirects to a page of this site, e.g. `/teams`.
 * `//evil.com` or `https://evil.com` would send the user to another website.
 */
export function getSafeRedirect(target: unknown): string {
  if (
    typeof target !== 'string' ||
    !target.startsWith('/') ||
    target.startsWith('//')
  ) {
    return DEFAULT_REDIRECT;
  }
  if (target.includes('\\')) {
    return DEFAULT_REDIRECT;
  }
  return target;
}
