import 'server-only';

import {
  type Collection,
  type CreateIndexesOptions,
  type Db,
  type Document,
  type IndexSpecification,
  MongoClient,
} from 'mongodb';

import { getDatabaseConfig } from '@/lib/server/env';

// Keep a single connection pool, even when Next.js hot-reloads modules in development.
const globalForMongo = globalThis as typeof globalThis & {
  mongoClientPromise?: Promise<MongoClient>;
  mongoIndexes?: Map<string, Promise<unknown>>;
};

export async function getDb(): Promise<Db> {
  const { uri, dbName } = getDatabaseConfig();

  globalForMongo.mongoClientPromise ??= new MongoClient(uri)
    .connect()
    .catch((error: unknown) => {
      // Forget the failed attempt so the next request can try again.
      globalForMongo.mongoClientPromise = undefined;
      throw error;
    });

  const client = await globalForMongo.mongoClientPromise;
  return client.db(dbName);
}

/** Creates an index the first time a collection is used (only once per server process). */
export async function ensureIndex<T extends Document>(
  collection: Collection<T>,
  index: IndexSpecification,
  options: CreateIndexesOptions = {}
): Promise<void> {
  globalForMongo.mongoIndexes ??= new Map();
  const indexes = globalForMongo.mongoIndexes;
  const key = `${collection.collectionName}:${JSON.stringify(index)}`;

  if (!indexes.has(key)) {
    indexes.set(
      key,
      collection.createIndex(index, options).catch((error: unknown) => {
        // Forget the failed attempt so the next request can try again.
        indexes.delete(key);
        throw error;
      })
    );
  }

  await indexes.get(key);
}
