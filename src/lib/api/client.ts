import { z } from 'zod';

const ApiErrorBodySchema = z.object({
  error: z.string(),
  fieldErrors: z.record(z.string(), z.array(z.string()).optional()).optional(),
});

/** Error returned by our own REST API, with optional per-field messages. */
export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly fieldErrors: Record<string, string[] | undefined> = {}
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
    throw new ApiError(
      'Network error. Check your connection and try again.',
      0
    );
  }

  const data: unknown =
    response.status === 204 ? null : await response.json().catch(() => null);

  if (!response.ok) {
    const errorBody = ApiErrorBodySchema.safeParse(data);
    throw errorBody.success
      ? new ApiError(
          errorBody.data.error,
          response.status,
          errorBody.data.fieldErrors
        )
      : new ApiError(
          'Something went wrong. Please try again.',
          response.status
        );
  }

  const result = schema.safeParse(data);
  if (!result.success) {
    throw new ApiError('The server returned unexpected data.', response.status);
  }

  return result.data;
}
