/**
 * Every error our API can answer with. Responses carry the code, and the
 * browser shows the matching message in the user's language.
 */
export const API_ERROR_CODES = [
  'invalidFields',
  'invalidCredentials',
  'usernameTaken',
  'unauthenticated',
  'teamNotFound',
  'tooManySavedTeams',
  'tooManyAttempts',
  'crossSite',
  'oakUnavailable',
  'oakFailed',
  'oakHourlyLimit',
  'oakDailyLimit',
  'serverError',
] as const;

export type ApiErrorCode = (typeof API_ERROR_CODES)[number];

/**
 * Zod messages are translation keys rather than sentences: the same schemas
 * validate in the browser and in the API, and the browser translates them.
 */
export const VALIDATION_MESSAGES = [
  'usernameRequired',
  'usernameTooShort',
  'usernameTooLong',
  'usernameFormat',
  'usernameTaken',
  'passwordRequired',
  'passwordTooShort',
  'passwordTooLong',
  'passwordsMismatch',
  'teamNameRequired',
  'teamNameTooLong',
  'teamNeedsPokemon',
  'teamTooBig',
  'duplicatePokemon',
  'nothingToUpdate',
] as const;

export type ValidationMessage = (typeof VALIDATION_MESSAGES)[number];

export function isValidationMessage(
  value: unknown
): value is ValidationMessage {
  return (VALIDATION_MESSAGES as readonly unknown[]).includes(value);
}
