import 'server-only';

import { type Collection, MongoServerError, type WithId } from 'mongodb';

import { ensureIndex, getDb } from '@/lib/server/db';
import type { PublicUser } from '@/schemas/auth';

export interface UserDocument {
  username: string;
  passwordHash: string;
  createdAt: Date;
}

const DUPLICATE_KEY_ERROR = 11000;

async function getUsersCollection(): Promise<Collection<UserDocument>> {
  const users = (await getDb()).collection<UserDocument>('users');

  // The unique index guarantees two people can't register the same username,
  // even if they sign up at the exact same time.
  await ensureIndex(users, { username: 1 }, { unique: true });

  return users;
}

export function toPublicUser(user: WithId<UserDocument>): PublicUser {
  return { id: user._id.toHexString(), username: user.username };
}

export async function findUserByUsername(
  username: string
): Promise<WithId<UserDocument> | null> {
  const users = await getUsersCollection();
  return users.findOne({ username });
}

/** Creates a user, or returns `null` when the username is already taken. */
export async function createUser(
  username: string,
  passwordHash: string
): Promise<PublicUser | null> {
  const users = await getUsersCollection();

  try {
    const { insertedId } = await users.insertOne({
      username,
      passwordHash,
      createdAt: new Date(),
    });
    return { id: insertedId.toHexString(), username };
  } catch (error) {
    if (
      error instanceof MongoServerError &&
      error.code === DUPLICATE_KEY_ERROR
    ) {
      return null;
    }
    throw error;
  }
}
