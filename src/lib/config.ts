/**
 * Configuration Module
 *
 * Centralized configuration with keychain + environment variable support.
 */

import { z } from 'zod';
import { createLogger } from './logger';

const logger = createLogger('config');

// Service name for keychain storage
export const KEYCHAIN_SERVICE = 'f4-public';

// Environment variable schema
const configSchema = z.object({
  // Cloudflare R2
  R2_ACCOUNT_ID: z.string().optional(),
  R2_ACCESS_KEY_ID: z.string().optional(),
  R2_SECRET_ACCESS_KEY: z.string().optional(),
  R2_BUCKET_NAME: z.string().default('f4-public-decks'),

  // Sync authentication
  SYNC_SECRET: z.string().optional(),

  // Site URL
  NEXT_PUBLIC_SITE_URL: z.string().default('http://localhost:3000'),

  // Database
  DATABASE_URL: z.string().default('file:./f4-public.db'),

  // Environment
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
});

export type Config = z.infer<typeof configSchema>;

// Keys that can be stored in system keychain
export const KEYCHAIN_KEYS = [
  'R2_ACCOUNT_ID',
  'R2_ACCESS_KEY_ID',
  'R2_SECRET_ACCESS_KEY',
  'SYNC_SECRET',
] as const;

export type KeychainKey = typeof KEYCHAIN_KEYS[number];

// In-memory config cache
let cachedConfig: Config | null = null;

/**
 * Load configuration from environment variables.
 * In development, also checks keychain via credentials module.
 */
export async function loadConfig(): Promise<Config> {
  if (cachedConfig) {
    return cachedConfig;
  }

  // Start with environment variables
  let envConfig: Record<string, string | undefined> = { ...process.env };

  // In development, try to load from keychain
  if (process.env.NODE_ENV !== 'production') {
    try {
      const { loadKeychainConfig } = await import('./credentials');
      const keychainConfig = await loadKeychainConfig();
      // Keychain values take precedence
      envConfig = { ...envConfig, ...keychainConfig };
    } catch (error) {
      logger.debug('Keychain not available, using env only', {
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  const result = configSchema.safeParse(envConfig);

  if (!result.success) {
    logger.warn('Config validation had issues', {
      errors: result.error.errors.map(e => `${e.path.join('.')}: ${e.message}`),
    });
    // Return partial config with defaults
    cachedConfig = configSchema.parse({});
  } else {
    cachedConfig = result.data;
  }

  return cachedConfig;
}

/**
 * Get a config value synchronously (uses cache, throws if not loaded).
 */
export function getConfig(): Config {
  if (!cachedConfig) {
    throw new Error('Config not loaded. Call loadConfig() first.');
  }
  return cachedConfig;
}

/**
 * Clear the config cache (useful for testing).
 */
export function clearConfigCache(): void {
  cachedConfig = null;
}
