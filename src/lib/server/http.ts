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

/**
 * Reads a JSON request body. Requiring `application/json` also blocks simple
 * cross-site form posts (a basic CSRF protection, on top of SameSite cookies).
 */
export async function readJsonBody(request: Request): Promise<unknown> {
  if (!request.headers.get('content-type')?.includes('application/json')) {
    return null;
  }

  try {
    return await request.json();
  } catch {
    return null;
  }
}
