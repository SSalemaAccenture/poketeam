import { z } from 'zod';

import { API_ERROR_CODES, type ApiErrorCode } from '@/schemas/errors';

const ApiErrorBodySchema = z.object({
  // A code this version of the app doesn't know is shown as a generic error.
  code: z.enum(API_ERROR_CODES).catch('serverError'),
  error: z.string(),
  fieldErrors: z.record(z.string(), z.array(z.string()).optional()).optional(),
});

/** Our API's error codes, plus the failures that happen before reaching it. */
export type ClientErrorCode = ApiErrorCode | 'network' | 'unexpectedResponse';

/**
 * Error returned by our own REST API. The UI translates `code`; `message`
 * is the English text meant for developers.
 */
export class ApiError extends Error {
  constructor(
    public readonly code: ClientErrorCode,
    message: string,
    public readonly status: number,
    /** Validation message keys per field, e.g. `{ username: ['usernameTaken'] }`. */
    public readonly fieldErrors: Record<string, string[] | undefined> = {},
    /** Seconds to wait before trying again (`Retry-After` header). */
    public readonly retryAfter: number | null = null
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
}

/** Calls one of the app's `/api` endpoints and validates the JSON response. */
export async function apiRequest<Schema extends z.ZodType>(
  path: string,
  schema: Schema,
  { method = 'GET', body }: RequestOptions = {}
): Promise<z.output<Schema>> {
  let response: Response;

  try {
    response = await fetch(path, {
      method,
      headers:
        body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('network', 'Network error', 0);
  }

  const data: unknown =
    response.status === 204 ? null : await response.json().catch(() => null);

  if (!response.ok) {
    const errorBody = ApiErrorBodySchema.safeParse(data);
    const retryAfter = Number(response.headers.get('Retry-After')) || null;
    throw errorBody.success
      ? new ApiError(
          errorBody.data.code,
          errorBody.data.error,
          response.status,
          errorBody.data.fieldErrors,
          retryAfter
        )
      : new ApiError('serverError', 'Unexpected error', response.status);
  }

  const result = schema.safeParse(data);
  if (!result.success) {
    throw new ApiError(
      'unexpectedResponse',
      'The server returned unexpected data',
      response.status
    );
  }

  return result.data;
}
