import { z } from 'zod';

export const UsernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, 'Username must be at least 3 characters')
  .max(20, 'Username must be at most 20 characters')
  .regex(/^[a-z0-9_]+$/, 'Use only letters, numbers and underscores');

// bcrypt only uses the first 72 bytes of a password.
export const PasswordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password must be at most 72 characters');

/** Body of `POST /api/auth/signup`. */
export const SignupSchema = z.object({
  username: UsernameSchema,
  password: PasswordSchema,
});

/** Signup form: same rules, plus the password confirmation (checked in the browser only). */
export const SignupFormSchema = SignupSchema.extend({
  confirmPassword: z.string(),
}).refine((values) => values.password === values.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

/** Body of `POST /api/auth/login`. No format rules here: they would hint at valid accounts. */
export const LoginSchema = z.object({
  username: z.string().trim().toLowerCase().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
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
