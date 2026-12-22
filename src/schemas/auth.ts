import { z } from 'zod';

import type { ValidationMessage } from '@/schemas/errors';

export const UsernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, 'usernameTooShort' satisfies ValidationMessage)
  .max(20, 'usernameTooLong' satisfies ValidationMessage)
  .regex(/^[a-z0-9_]+$/, 'usernameFormat' satisfies ValidationMessage);

// bcrypt only uses the first 72 bytes of a password.
export const PasswordSchema = z
  .string()
  .min(8, 'passwordTooShort' satisfies ValidationMessage)
  .max(72, 'passwordTooLong' satisfies ValidationMessage);

/** Body of `POST /api/auth/signup`. */
export const SignupSchema = z.object({
  username: UsernameSchema,
  password: PasswordSchema,
});

/** Signup form: same rules, plus the password confirmation (checked in the browser only). */
export const SignupFormSchema = SignupSchema.extend({
  confirmPassword: z.string(),
}).refine((values) => values.password === values.confirmPassword, {
  message: 'passwordsMismatch' satisfies ValidationMessage,
  path: ['confirmPassword'],
});

/** Body of `POST /api/auth/login`. No format rules here: they would hint at valid accounts. */
export const LoginSchema = z.object({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, 'usernameRequired' satisfies ValidationMessage),
  password: z.string().min(1, 'passwordRequired' satisfies ValidationMessage),
});

export const PublicUserSchema = z.object({
  id: z.string().min(1),
  username: z.string().min(1),
});

export const AuthResponseSchema = z.object({ user: PublicUserSchema });

export type SignupInput = z.infer<typeof SignupSchema>;
export type SignupFormValues = z.input<typeof SignupFormSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
export type PublicUser = z.infer<typeof PublicUserSchema>;
