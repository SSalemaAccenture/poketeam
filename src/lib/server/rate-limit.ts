import 'server-only';

import { ensureIndex, getDb } from '@/lib/server/db';

interface RateLimitDocument {
  _id: string;
  count: number;
  expiresAt: Date;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  /** Seconds until the current window ends. */
  retryAfter: number;
  /** Id of the counter, to give the attempt back with `refundRateLimit`. */
  counterId: string;
}

async function getCounters() {
  const counters = (await getDb()).collection<RateLimitDocument>('rate_limits');
  // TTL index: MongoDB deletes each counter once its window is over.
  await ensureIndex(counters, { expiresAt: 1 }, { expireAfterSeconds: 0 });
  return counters;
}

/**
 * Counts one attempt for `key` in a fixed time window, e.g. 10 logins per 15 minutes.
 * `$inc` with `upsert` is a single atomic operation, so parallel requests
 * cannot all slip under the limit.
 */
export async function hitRateLimit(
  key: string,
  limit: number,
  windowSeconds: number
): Promise<RateLimitResult> {
  const windowMs = windowSeconds * 1000;
  const windowStart = Math.floor(Date.now() / windowMs) * windowMs;
  const counterId = `${key}:${windowStart}`;

  const counter = await (
    await getCounters()
  ).findOneAndUpdate(
    { _id: counterId },
    {
      $inc: { count: 1 },
      $setOnInsert: { expiresAt: new Date(windowStart + windowMs) },
    },
    { upsert: true, returnDocument: 'after' }
  );
  const count = counter?.count ?? 1;

  return {
    allowed: count <= limit,
    remaining: Math.max(0, limit - count),
    retryAfter: Math.ceil((windowStart + windowMs - Date.now()) / 1000),
    counterId,
  };
}

/** Gives an attempt back, e.g. when the request failed because of us. */
export async function refundRateLimit(counterId: string): Promise<void> {
  await (
    await getCounters()
  ).updateOne({ _id: counterId, count: { $gt: 0 } }, { $inc: { count: -1 } });
}

/**
 * Best-effort client IP for per-IP limits. Behind a proxy (Vercel, Nginx…)
 * the first `x-forwarded-for` entry is the client.
 */
export function getClientIp(request: Request): string {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip')?.trim() ||
    'unknown'
  );
}
