import { z } from 'zod';

const DatabaseEnvSchema = z.object({
  MONGODB_URI: z
    .string()
    .startsWith('mongodb', 'MONGODB_URI must be a MongoDB connection string'),
  MONGODB_DB: z.string().min(1).default('poketeam'),
});

const SessionEnvSchema = z.object({
  SESSION_SECRET: z
    .string()
    .min(32, 'SESSION_SECRET must be at least 32 characters'),
});

function parseEnv<Schema extends z.ZodType>(schema: Schema): z.output<Schema> {
  const result = schema.safeParse(process.env);

  if (!result.success) {
    // Fail loudly: a missing variable is a configuration mistake, see .env.example.
    throw new Error(
      `Invalid environment variables:\n${z.prettifyError(result.error)}`
    );
  }

  return result.data;
}

export function getDatabaseConfig() {
  const env = parseEnv(DatabaseEnvSchema);
  return { uri: env.MONGODB_URI, dbName: env.MONGODB_DB };
}

export function getSessionSecret(): string {
  return parseEnv(SessionEnvSchema).SESSION_SECRET;
}

const AnthropicEnvSchema = z.object({
  ANTHROPIC_API_KEY: z.string().min(1, 'ANTHROPIC_API_KEY is missing'),
  // A small, fast model is plenty for a few sentences of advice.
  ANTHROPIC_MODEL: z.string().min(1).default('claude-haiku-5-5'),
});

export function getAnthropicConfig() {
  const env = parseEnv(AnthropicEnvSchema);
  return { apiKey: env.ANTHROPIC_API_KEY, model: env.ANTHROPIC_MODEL };
}

/** The AI coach is optional: without an API key the feature is simply hidden. */
export function isCoachEnabled(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}
