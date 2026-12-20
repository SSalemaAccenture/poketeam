import 'server-only';

import { z } from 'zod';

export type FieldErrors = Record<string, string[] | undefined>;

/** Every API error has the same shape: `{ error, fieldErrors? }`. */
export function jsonError(
  status: number,
  error: string,
  fieldErrors?: FieldErrors
): Response {
  return Response.json(fieldErrors ? { error, fieldErrors } : { error }, {
    status,
  });
}

export function validationError(error: z.ZodError): Response {
  return jsonError(
    400,
    'Some fields are invalid',
    z.flattenError(error).fieldErrors
  );
}

export function serverError(error: unknown): Response {
  console.error(error);
  return jsonError(500, 'Something went wrong. Please try again.');
}

export function tooManyRequests(retryAfterSeconds: number): Response {
  const minutes = Math.max(1, Math.ceil(retryAfterSeconds / 60));
  return Response.json(
    {
      error: `Too many attempts. Please try again in ${minutes} minute${minutes === 1 ? '' : 's'}.`,
    },
    { status: 429, headers: { 'Retry-After': String(retryAfterSeconds) } }
  );
}

/**
 * Reads a JSON request body. Requiring exactly `application/json` forces
 * cross-site requests through a CORS preflight, which browsers block
 * (a CSRF protection on top of SameSite cookies and the Origin check in proxy.ts).
 */
export async function readJsonBody(request: Request): Promise<unknown> {
  const mediaType = request.headers
    .get('content-type')
    ?.split(';')[0]
    .trim()
    .toLowerCase();
  if (mediaType !== 'application/json') {
    return null;
  }

  try {
    return await request.json();
  } catch {
    return null;
  }
}
