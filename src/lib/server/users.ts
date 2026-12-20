import 'server-only';

import {
  type Collection,
  MongoServerError,
  ObjectId,
  type WithId,
} from 'mongodb';

import { ensureIndex, getDb } from '@/lib/server/db';
import type { PublicUser } from '@/schemas/auth';

export interface UserDocument {
  username: string;
  passwordHash: string;
  createdAt: Date;
  /** Bumped on logout: tokens carrying an older version are no longer accepted. */
  sessionVersion?: number;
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

export async function findUserById(
  id: string
): Promise<WithId<UserDocument> | null> {
  if (!ObjectId.isValid(id)) {
    return null;
  }
  const users = await getUsersCollection();
  return users.findOne({ _id: new ObjectId(id) });
}

export function getSessionVersion(user: UserDocument): number {
  return user.sessionVersion ?? 0;
}

/** Invalidates every session token issued so far for this user. */
export async function revokeSessions(id: string): Promise<void> {
  const users = await getUsersCollection();
  await users.updateOne(
    { _id: new ObjectId(id) },
    { $inc: { sessionVersion: 1 } }
  );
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
      sessionVersion: 0,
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
