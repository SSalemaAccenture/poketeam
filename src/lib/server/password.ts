import 'server-only';

import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 12;

// Hash of a random value: comparing against it when the user does not exist takes
// as long as a real check, so response times don't reveal which usernames exist.
const DUMMY_HASH =
  '$2b$12$HryRBn8pYwlRNUc8/BL3AONqsQcqH5Zmmls/npFk6yUmQloO6PqQO';

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(
  password: string,
  hash: string | null
): Promise<boolean> {
  const matches = await bcrypt.compare(password, hash ?? DUMMY_HASH);
  return hash !== null && matches;
}
