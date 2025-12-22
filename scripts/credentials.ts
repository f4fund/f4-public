#!/usr/bin/env npx tsx
/**
 * Credentials CLI Tool
 *
 * Manages API credentials in the system keychain.
 *
 * Usage:
 *   npm run credentials:set R2_ACCESS_KEY_ID xxx
 *   npm run credentials:get R2_ACCESS_KEY_ID
 *   npm run credentials:list
 *   npm run credentials:delete R2_ACCESS_KEY_ID
 *   npm run credentials:clear
 */

import {
  getCredential,
  setCredential,
  deleteCredential,
  listCredentials,
  clearAllCredentials,
  isValidCredentialKey,
  isKeychainAvailable,
} from '../src/lib/credentials';
import { KEYCHAIN_KEYS } from '../src/lib/config';

const COMMANDS = ['set', 'get', 'list', 'delete', 'clear', 'help'] as const;
type Command = typeof COMMANDS[number];

function printUsage(): void {
  console.log(`
Credentials CLI - Manage API keys in system keychain

USAGE:
  npm run credentials:<command> [args]
  npx tsx scripts/credentials.ts <command> [args]

COMMANDS:
  set <KEY> <VALUE>   Store a credential in the keychain
  get <KEY>           Retrieve a credential from the keychain
  list                List all stored credentials (keys only)
  delete <KEY>        Remove a credential from the keychain
  clear               Remove ALL credentials (use with caution)
  help                Show this help message

VALID KEYS:
  ${KEYCHAIN_KEYS.join('\n  ')}

EXAMPLES:
  npm run credentials:set R2_ACCESS_KEY_ID xxx
  npm run credentials:set SYNC_SECRET my-secret-token
  npm run credentials:get R2_ACCESS_KEY_ID
  npm run credentials:list
  npm run credentials:delete SYNC_SECRET
`);
}

async function handleSet(args: string[]): Promise<void> {
  const [key, ...valueParts] = args;
  const value = valueParts.join(' ');

  if (!key || !value) {
    console.error('Error: set requires KEY and VALUE arguments');
    console.error('Usage: npm run credentials:set <KEY> <VALUE>');
    process.exit(1);
  }

  if (!isValidCredentialKey(key)) {
    console.error(`Error: Invalid key "${key}"`);
    console.error(`Valid keys: ${KEYCHAIN_KEYS.join(', ')}`);
    process.exit(1);
  }

  const success = await setCredential(key, value);
  if (success) {
    console.log(`✓ ${key} stored in keychain`);
  } else {
    console.error(`✗ Failed to store ${key}`);
    process.exit(1);
  }
}

async function handleGet(args: string[]): Promise<void> {
  const [key] = args;

  if (!key) {
    console.error('Error: get requires KEY argument');
    console.error('Usage: npm run credentials:get <KEY>');
    process.exit(1);
  }

  if (!isValidCredentialKey(key)) {
    console.error(`Error: Invalid key "${key}"`);
    console.error(`Valid keys: ${KEYCHAIN_KEYS.join(', ')}`);
    process.exit(1);
  }

  const value = await getCredential(key);
  if (value) {
    // Show masked value for security
    const masked = value.length > 8
      ? `${value.slice(0, 4)}...${value.slice(-4)}`
      : '****';
    console.log(`${key}: ${masked}`);
    console.log(`(Full value: ${value.length} characters)`);
  } else {
    console.log(`${key}: (not set)`);
  }
}

async function handleList(): Promise<void> {
  const credentials = await listCredentials();

  console.log('\nCredentials Status:');
  console.log('─'.repeat(40));

  for (const { key, hasValue } of credentials) {
    const status = hasValue ? '✓ stored' : '○ not set';
    console.log(`  ${key.padEnd(25)} ${status}`);
  }

  console.log('─'.repeat(40));

  // Also show environment variable status
  console.log('\nEnvironment Variables:');
  console.log('─'.repeat(40));

  for (const key of KEYCHAIN_KEYS) {
    const envValue = process.env[key];
    const status = envValue ? '✓ set' : '○ not set';
    console.log(`  ${key.padEnd(25)} ${status}`);
  }

  console.log('─'.repeat(40));
  console.log('\nNote: Keychain values take precedence over environment variables.\n');
}

async function handleDelete(args: string[]): Promise<void> {
  const [key] = args;

  if (!key) {
    console.error('Error: delete requires KEY argument');
    console.error('Usage: npm run credentials:delete <KEY>');
    process.exit(1);
  }

  if (!isValidCredentialKey(key)) {
    console.error(`Error: Invalid key "${key}"`);
    console.error(`Valid keys: ${KEYCHAIN_KEYS.join(', ')}`);
    process.exit(1);
  }

  const success = await deleteCredential(key);
  if (success) {
    console.log(`✓ ${key} removed from keychain`);
  } else {
    console.log(`○ ${key} was not in keychain`);
  }
}

async function handleClear(): Promise<void> {
  console.log('⚠️  This will remove ALL stored credentials from the keychain.');
  console.log('   Press Ctrl+C to cancel, or wait 3 seconds to continue...\n');

  await new Promise(resolve => setTimeout(resolve, 3000));

  await clearAllCredentials();
  console.log('✓ All credentials cleared from keychain');
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const command = args[0] as Command | undefined;
  const commandArgs = args.slice(1);

  // Check keychain availability
  const keychainAvailable = await isKeychainAvailable();
  if (!keychainAvailable && command !== 'help') {
    console.warn('⚠️  Warning: System keychain is not available.');
    console.warn('   Credentials will only be read from environment variables.\n');
  }

  if (!command || command === 'help' || !COMMANDS.includes(command)) {
    printUsage();
    process.exit(command === 'help' ? 0 : 1);
  }

  switch (command) {
    case 'set':
      await handleSet(commandArgs);
      break;
    case 'get':
      await handleGet(commandArgs);
      break;
    case 'list':
      await handleList();
      break;
    case 'delete':
      await handleDelete(commandArgs);
      break;
    case 'clear':
      await handleClear();
      break;
    default:
      printUsage();
      process.exit(1);
  }
}

main().catch(error => {
  console.error('Error:', error.message);
  process.exit(1);
});
