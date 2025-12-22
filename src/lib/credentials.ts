/**
 * Credentials Module
 *
 * Manages secure credential storage using the system keychain.
 * Uses `keytar` to store secrets in:
 *   - macOS: Keychain
 *   - Windows: Credential Manager
 *   - Linux: Secret Service (libsecret)
 *
 * This provides persistent, secure storage that:
 *   - Survives restarts
 *   - Works across all worktrees (single keychain)
 *   - Encrypts secrets at rest
 *   - Never commits secrets to git
 */

import { createLogger } from './logger';
import { KEYCHAIN_SERVICE, KEYCHAIN_KEYS, type KeychainKey, type Config } from './config';

const logger = createLogger('credentials');

// Keytar interface for type safety
interface KeytarModule {
  getPassword(service: string, account: string): Promise<string | null>;
  setPassword(service: string, account: string, password: string): Promise<void>;
  deletePassword(service: string, account: string): Promise<boolean>;
  findCredentials(service: string): Promise<Array<{ account: string; password: string }>>;
}

// Dynamically import keytar to handle cases where it's not available
let keytarModule: KeytarModule | null = null;
let keytarLoaded = false;

async function getKeytar(): Promise<KeytarModule | null> {
  if (keytarLoaded) return keytarModule;

  try {
    // Dynamic import for keytar - need to access default export
    const imported = await import('keytar');
    keytarModule = imported.default || imported;
    keytarLoaded = true;
    return keytarModule;
  } catch (error) {
    logger.warn('keytar not available - falling back to env-only mode', {
      error: error instanceof Error ? error.message : String(error),
    });
    keytarLoaded = true;
    return null;
  }
}

/**
 * Check if keytar/keychain is available on this system.
 */
export async function isKeychainAvailable(): Promise<boolean> {
  const kt = await getKeytar();
  if (!kt) return false;

  try {
    // Try a simple operation to verify keychain access
    await kt.findCredentials(KEYCHAIN_SERVICE);
    return true;
  } catch (error) {
    logger.warn('Keychain access failed', {
      error: error instanceof Error ? error.message : String(error),
    });
    return false;
  }
}

/**
 * Get a credential from the system keychain, with fallback to environment variables.
 */
export async function getCredential(key: KeychainKey): Promise<string | undefined> {
  // First, try keychain
  const kt = await getKeytar();
  if (kt) {
    try {
      const password = await kt.getPassword(KEYCHAIN_SERVICE, key);
      if (password) {
        logger.debug('Credential found in keychain', { key });
        return password;
      }
    } catch (error) {
      logger.error('Failed to get credential from keychain', {
        key,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  // Fallback to environment variable
  const envValue = process.env[key];
  if (envValue) {
    logger.debug('Credential found in environment', { key });
    return envValue;
  }

  logger.debug('Credential not found in keychain or environment', { key });
  return undefined;
}

/**
 * Set a credential in the system keychain.
 */
export async function setCredential(key: KeychainKey, value: string): Promise<boolean> {
  const kt = await getKeytar();
  if (!kt) {
    logger.error('Cannot set credential - keytar not available');
    return false;
  }

  try {
    await kt.setPassword(KEYCHAIN_SERVICE, key, value);
    logger.info('Credential stored in keychain', { key });
    return true;
  } catch (error) {
    logger.error('Failed to store credential in keychain', {
      key,
      error: error instanceof Error ? error.message : String(error),
    });
    return false;
  }
}

/**
 * Delete a credential from the system keychain.
 */
export async function deleteCredential(key: KeychainKey): Promise<boolean> {
  const kt = await getKeytar();
  if (!kt) {
    logger.error('Cannot delete credential - keytar not available');
    return false;
  }

  try {
    const deleted = await kt.deletePassword(KEYCHAIN_SERVICE, key);
    if (deleted) {
      logger.info('Credential deleted from keychain', { key });
    } else {
      logger.warn('Credential not found in keychain', { key });
    }
    return deleted;
  } catch (error) {
    logger.error('Failed to delete credential from keychain', {
      key,
      error: error instanceof Error ? error.message : String(error),
    });
    return false;
  }
}

/**
 * List all credentials stored in the keychain for this service.
 */
export async function listCredentials(): Promise<{ key: string; hasValue: boolean }[]> {
  const kt = await getKeytar();
  if (!kt) {
    return KEYCHAIN_KEYS.map(key => ({ key, hasValue: false }));
  }

  try {
    const credentials = await kt.findCredentials(KEYCHAIN_SERVICE);
    const storedKeys = new Set(credentials.map(c => c.account));

    return KEYCHAIN_KEYS.map(key => ({
      key,
      hasValue: storedKeys.has(key),
    }));
  } catch (error) {
    logger.error('Failed to list credentials', {
      error: error instanceof Error ? error.message : String(error),
    });
    return KEYCHAIN_KEYS.map(key => ({ key, hasValue: false }));
  }
}

/**
 * Load all keychain credentials and return them as a partial Config object.
 */
export async function loadKeychainConfig(): Promise<Partial<Config>> {
  const result: Partial<Config> = {};

  for (const key of KEYCHAIN_KEYS) {
    const value = await getCredential(key);
    if (value) {
      (result as Record<string, string>)[key] = value;
    }
  }

  return result;
}

/**
 * Clear all credentials from the keychain for this service.
 */
export async function clearAllCredentials(): Promise<void> {
  const kt = await getKeytar();
  if (!kt) {
    logger.error('Cannot clear credentials - keytar not available');
    return;
  }

  for (const key of KEYCHAIN_KEYS) {
    try {
      await kt.deletePassword(KEYCHAIN_SERVICE, key);
    } catch {
      // Ignore errors for non-existent keys
    }
  }

  logger.info('All credentials cleared from keychain');
}

/**
 * Validate a credential key name.
 */
export function isValidCredentialKey(key: string): key is KeychainKey {
  return KEYCHAIN_KEYS.includes(key as KeychainKey);
}
