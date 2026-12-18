import 'server-only';

import { ObjectId } from 'mongodb';

import { ensureIndex, getDb } from '@/lib/server/db';
import { OAK_MESSAGES_PER_HOUR } from '@/schemas/professor-oak';

const ONE_HOUR_IN_SECONDS = 60 * 60;

interface AiUsageDocument {
  userId: ObjectId;
  createdAt: Date;
}

async function getUsageCollection() {
  const usage = (await getDb()).collection<AiUsageDocument>('ai_usage');
  // TTL index: MongoDB deletes each entry automatically one hour after it was created.
  await ensureIndex(
    usage,
    { createdAt: 1 },
    { expireAfterSeconds: ONE_HOUR_IN_SECONDS }
  );
  await ensureIndex(usage, { userId: 1, createdAt: -1 });
  return usage;
}

/**
 * Records one message to Professor Oak for the user, unless they already used their hourly quota.
 * Each call costs money, so this protects the API key from abuse.
 */
export async function consumeOakRequest(
  userId: string
): Promise<{ allowed: boolean; remaining: number; usageId?: ObjectId }> {
  const usage = await getUsageCollection();
  const owner = new ObjectId(userId);
  const since = new Date(Date.now() - ONE_HOUR_IN_SECONDS * 1000);

  const used = await usage.countDocuments({
    userId: owner,
    createdAt: { $gte: since },
  });
  if (used >= OAK_MESSAGES_PER_HOUR) {
    return { allowed: false, remaining: 0 };
  }

  const { insertedId } = await usage.insertOne({
    userId: owner,
    createdAt: new Date(),
  });
  return {
    allowed: true,
    remaining: OAK_MESSAGES_PER_HOUR - used - 1,
    usageId: insertedId,
  };
}

/** Gives the request back when the AI failed: users shouldn't pay for our errors. */
export async function refundOakRequest(usageId: ObjectId): Promise<void> {
  const usage = await getUsageCollection();
  await usage.deleteOne({ _id: usageId });
}
