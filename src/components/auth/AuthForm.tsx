'use client';

import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { toast } from 'sonner';
import { z } from 'zod';

import { useI18n } from '@/components/i18n/I18nProvider';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/FormField';
import { login, signup } from '@/lib/api/auth';
import { ApiError } from '@/lib/api/client';
import { format } from '@/lib/i18n/format';
import { LoginSchema, SignupFormSchema } from '@/schemas/auth';
import { useAuthStore } from '@/store/auth-store';

type FieldName = 'username' | 'password' | 'confirmPassword';
type FieldErrors = Partial<Record<FieldName, string>>;

interface AuthFormProps {
  mode: 'login' | 'signup';
  /** Page to open after a successful login or signup. */
  redirectTo: string;
}

/** Keeps the first message of each field, e.g. `{ username: ['Too short'] }` → `{ username: 'Too short' }`. */
function toFieldErrors(
  errors: Record<string, string[] | undefined>
): FieldErrors {
  return Object.fromEntries(
    Object.entries(errors)
      .filter(([, messages]) => messages?.length)
      .map(([field, messages]) => [field, messages?.[0]])
  );
}

export function AuthForm({ mode, redirectTo }: AuthFormProps) {
  const router = useRouter();
  const { t } = useI18n();
  const setUser = useAuthStore((state) => state.setUser);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isSignup = mode === 'signup';

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));

    // Validate in the browser first for instant feedback; the API validates again.
    const parsed = isSignup
      ? SignupFormSchema.safeParse(values)
      : LoginSchema.safeParse(values);
    if (!parsed.success) {
      setFieldErrors(toFieldErrors(z.flattenError(parsed.error).fieldErrors));
      setFormError(null);
      return;
    }

    setFieldErrors({});
    setFormError(null);
    setIsSubmitting(true);

    try {
      const credentials = {
        username: parsed.data.username,
        password: parsed.data.password,
      };
      const user = isSignup
        ? await signup(credentials)
        : await login(credentials);

      setUser(user);
      toast.success(format(t.auth[mode].welcome, { username: user.username }));
      router.push(redirectTo);
    } catch (error) {
      const apiFieldErrors =
        error instanceof ApiError ? toFieldErrors(error.fieldErrors) : {};
      setFieldErrors(apiFieldErrors);
      if (Object.keys(apiFieldErrors).length === 0) {
        setFormError(
          error instanceof ApiError ? error.message : t.common.unknownError
        );
      }
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {formError ? (
        <p
          role="alert"
          className="bg-destructive/10 text-destructive rounded-xl px-4 py-3 text-sm"
        >
          {formError}
        </p>
      ) : null}

      <FormField
        id="username"
        name="username"
        label={t.auth.username}
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        required
        hint={isSignup ? t.auth.usernameHint : undefined}
        error={fieldErrors.username}
      />
      <FormField
        id="password"
        name="password"
        type="password"
        label={t.auth.password}
        autoComplete={isSignup ? 'new-password' : 'current-password'}
        required
        hint={isSignup ? t.auth.passwordHint : undefined}
        error={fieldErrors.password}
      />
      {isSignup ? (
        <FormField
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          label={t.auth.confirmPassword}
          autoComplete="new-password"
          required
          error={fieldErrors.confirmPassword}
        />
      ) : null}

      <Button
        type="submit"
        size="lg"
        disabled={isSubmitting}
        className="h-11 w-full text-base"
      >
        {isSubmitting ? t.auth[mode].pending : t.auth[mode].submit}
      </Button>
    </form>
  );
}
