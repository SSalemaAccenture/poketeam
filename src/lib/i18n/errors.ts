import { ApiError } from '@/lib/api/client';
import type { Locale } from '@/lib/i18n/config';
import { format, plural } from '@/lib/i18n/format';
import type { Dictionary } from '@/lib/i18n/types';
import { isValidationMessage } from '@/schemas/errors';
import { OAK_MESSAGES_PER_HOUR } from '@/schemas/professor-oak';
import { MAX_SAVED_TEAMS } from '@/schemas/team';

/**
 * The message to show for an error thrown by an API call. Errors that don't
 * come from our API (a bug, a rejected promise…) get `fallback`.
 */
export function translateError(
  error: unknown,
  t: Dictionary,
  locale: Locale,
  fallback: string = t.common.unknownError
): string {
  if (!(error instanceof ApiError)) {
    return fallback;
  }

  switch (error.code) {
    case 'tooManyAttempts':
      return plural(
        locale,
        Math.max(1, Math.ceil((error.retryAfter ?? 60) / 60)),
        t.errors.tooManyAttempts
      );
    case 'tooManySavedTeams':
      return format(t.errors.tooManySavedTeams, { max: MAX_SAVED_TEAMS });
    case 'oakHourlyLimit':
      return format(t.errors.oakHourlyLimit, { max: OAK_MESSAGES_PER_HOUR });
    default:
      return t.errors[error.code];
  }
}

/** Translates a Zod message key, e.g. `usernameTooShort`, from the browser or the API. */
export function translateValidation(message: string, t: Dictionary): string {
  return isValidationMessage(message)
    ? t.validation[message]
    : t.errors.invalidFields;
}

/** Keeps the first message of each field, translated: `{ username: ['usernameTaken'] }` → `{ username: 'This username…' }`. */
export function translateFieldErrors(
  fieldErrors: Record<string, string[] | undefined>,
  t: Dictionary
): Record<string, string> {
  return Object.fromEntries(
    Object.entries(fieldErrors).flatMap(([field, messages]) =>
      messages?.[0] ? [[field, translateValidation(messages[0], t)]] : []
    )
  );
}
