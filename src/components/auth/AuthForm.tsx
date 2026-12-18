'use client';

import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { toast } from 'sonner';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/FormField';
import { login, signup } from '@/lib/api/auth';
import { ApiError } from '@/lib/api/client';
import { LoginSchema, SignupFormSchema } from '@/schemas/auth';
import { useAuthStore } from '@/store/auth-store';

type FieldName = 'username' | 'password' | 'confirmPassword';
type FieldErrors = Partial<Record<FieldName, string>>;

interface AuthFormProps {
  mode: 'login' | 'signup';
  /** Page to open after a successful login or signup. */
  redirectTo: string;
}

const SUBMIT_LABELS = {
  login: { idle: 'Log in', pending: 'Logging in…' },
  signup: { idle: 'Create account', pending: 'Creating your account…' },
};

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
      toast.success(
        isSignup
          ? `Welcome, ${user.username}! Your account is ready.`
          : `Welcome back, ${user.username}!`
      );
      router.push(redirectTo);
    } catch (error) {
      const apiFieldErrors =
        error instanceof ApiError ? toFieldErrors(error.fieldErrors) : {};
      setFieldErrors(apiFieldErrors);
      if (Object.keys(apiFieldErrors).length === 0) {
        setFormError(
          error instanceof ApiError
            ? error.message
            : 'Something went wrong. Please try again.'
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
        label="Username"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        required
        hint={
          isSignup
            ? '3 to 20 characters: letters, numbers and underscores.'
            : undefined
        }
        error={fieldErrors.username}
      />
      <FormField
        id="password"
        name="password"
        type="password"
        label="Password"
        autoComplete={isSignup ? 'new-password' : 'current-password'}
        required
        hint={isSignup ? 'At least 8 characters.' : undefined}
        error={fieldErrors.password}
      />
      {isSignup ? (
        <FormField
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          label="Confirm password"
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
        {isSubmitting ? SUBMIT_LABELS[mode].pending : SUBMIT_LABELS[mode].idle}
      </Button>
    </form>
  );
}
