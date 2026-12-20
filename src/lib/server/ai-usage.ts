import 'server-only';

import { hitRateLimit, refundRateLimit } from '@/lib/server/rate-limit';
import {
  OAK_MESSAGES_PER_DAY,
  OAK_MESSAGES_PER_HOUR,
} from '@/schemas/professor-oak';

const ONE_HOUR_IN_SECONDS = 60 * 60;
const ONE_DAY_IN_SECONDS = 24 * ONE_HOUR_IN_SECONDS;

export type OakQuota =
  | { allowed: true; remaining: number; counterIds: string[] }
  | { allowed: false; error: string };

/**
 * Counts one message to Professor Oak. Each call costs money, so there is a
 * limit per user and a global daily cap, whatever the number of accounts.
 */
export async function consumeOakRequest(userId: string): Promise<OakQuota> {
  const user = await hitRateLimit(
    `oak:user:${userId}`,
    OAK_MESSAGES_PER_HOUR,
    ONE_HOUR_IN_SECONDS
  );
  if (!user.allowed) {
    return {
      allowed: false,
      error: `Professor Oak needs a break: you can send up to ${OAK_MESSAGES_PER_HOUR} messages per hour.`,
    };
  }

  const everyone = await hitRateLimit(
    'oak:global',
    OAK_MESSAGES_PER_DAY,
    ONE_DAY_IN_SECONDS
  );
  if (!everyone.allowed) {
    await refundRateLimit(user.counterId);
    return {
      allowed: false,
      error:
        'Professor Oak has answered too many trainers today. Come back tomorrow!',
    };
  }

  return {
    allowed: true,
    remaining: user.remaining,
    counterIds: [user.counterId, everyone.counterId],
  };
}

/** Gives the message back when the AI failed: users shouldn't pay for our errors. */
export async function refundOakRequest(counterIds: string[]): Promise<void> {
  await Promise.all(counterIds.map(refundRateLimit));
}
