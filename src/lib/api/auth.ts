import { z } from 'zod';

import { ApiError, apiRequest } from '@/lib/api/client';
import {
  AuthResponseSchema,
  type LoginInput,
  type PublicUser,
  type SignupInput,
} from '@/schemas/auth';

export async function signup(input: SignupInput): Promise<PublicUser> {
  const { user } = await apiRequest('/api/auth/signup', AuthResponseSchema, {
    method: 'POST',
    body: input,
  });
  return user;
}

export async function login(input: LoginInput): Promise<PublicUser> {
  const { user } = await apiRequest('/api/auth/login', AuthResponseSchema, {
    method: 'POST',
    body: input,
  });
  return user;
}

export async function logout(): Promise<void> {
  await apiRequest('/api/auth/logout', z.null(), { method: 'POST' });
}

/** Returns the logged-in user, or `null` when nobody is logged in. */
export async function fetchCurrentUser(): Promise<PublicUser | null> {
  try {
    const { user } = await apiRequest('/api/auth/me', AuthResponseSchema);
    return user;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return null;
    }
    throw error;
  }
}
