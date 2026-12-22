import 'server-only';

import { z } from 'zod';

import type { ApiErrorCode } from '@/schemas/errors';

export type FieldErrors = Record<string, string[] | undefined>;

/** English messages for developers and logs. Users see the translation of the code. */
const MESSAGES: Record<ApiErrorCode, string> = {
  invalidFields: 'Some fields are invalid',
  invalidCredentials: 'Invalid username or password',
  usernameTaken: 'This username is already taken',
  unauthenticated: 'You need to be logged in',
  teamNotFound: 'Team not found',
  tooManySavedTeams: 'The saved teams limit is reached',
  tooManyAttempts: 'Too many attempts',
  crossSite: 'Cross-site requests are not allowed',
  oakUnavailable: 'Professor Oak is not available on this server',
  oakFailed: 'Professor Oak could not answer',
  oakHourlyLimit: 'Hourly message limit reached',
  oakDailyLimit: 'Daily message limit reached for all users',
  serverError: 'Something went wrong',
};

/**
 * Every API error has the same shape: `{ code, error, fieldErrors? }`.
 * Field errors are validation message keys too, e.g. `{ name: ['teamNameRequired'] }`.
 */
export function jsonError(
  status: number,
  code: ApiErrorCode,
  fieldErrors?: FieldErrors,
  init?: ResponseInit
): Response {
  return Response.json(
    { code, error: MESSAGES[code], ...(fieldErrors && { fieldErrors }) },
    { ...init, status }
  );
}

export function validationError(error: z.ZodError): Response {
  return jsonError(400, 'invalidFields', z.flattenError(error).fieldErrors);
}

export function serverError(error: unknown): Response {
  console.error(error);
  return jsonError(500, 'serverError');
}

/** The browser reads `Retry-After` to tell the user how long to wait. */
export function tooManyRequests(
  retryAfterSeconds: number,
  code: ApiErrorCode = 'tooManyAttempts'
): Response {
  return jsonError(429, code, undefined, {
    headers: { 'Retry-After': String(retryAfterSeconds) },
  });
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
