import { isAuthError, isAuthRetryableFetchError } from '@supabase/supabase-js';

import type de from '@/locales/de.json';

export type ErrorKey = `errors.${keyof typeof de.errors}`;
export type ValidationKey = `validation.${keyof typeof de.validation}`;
export type MessageKey = ErrorKey | ValidationKey;

// Thrown by forms when the input is not valid; carries the translation key.
export class ValidationError extends Error {
  constructor(public readonly key: ValidationKey) {
    super(key);
  }
}

const authErrorKeys: Record<string, ErrorKey> = {
  invalid_credentials: 'errors.invalidCredentials',
  user_already_exists: 'errors.emailTaken',
  email_exists: 'errors.emailTaken',
  weak_password: 'errors.weakPassword',
  email_address_invalid: 'errors.invalidEmail',
  validation_failed: 'errors.invalidEmail',
  email_not_confirmed: 'errors.emailNotConfirmed',
  over_request_rate_limit: 'errors.tooManyRequests',
  over_email_send_rate_limit: 'errors.tooManyRequests',
  signup_disabled: 'errors.signupDisabled',
};

function isNetworkMessage(message: string) {
  return /failed to fetch|network request failed|networkerror|load failed/i.test(message);
}

// Turns any error (Supabase auth, database, network, validation) into a translation key.
export function getMessageKey(error: unknown): MessageKey {
  if (error instanceof ValidationError) return error.key;
  if (isAuthRetryableFetchError(error)) return 'errors.network';
  if (isAuthError(error)) return authErrorKeys[error.code ?? ''] ?? 'errors.generic';

  const message = error instanceof Error || (typeof error === 'object' && error && 'message' in error)
    ? String((error as { message: unknown }).message)
    : '';
  if (isNetworkMessage(message)) return 'errors.network';
  return 'errors.generic';
}
