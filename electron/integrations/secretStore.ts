import { safeStorage } from 'electron';

const PLAINTEXT_PREFIX = 'plain:';
let warnedAboutPlaintextFallback = false;

/**
 * Wraps Electron's OS-level encryption (Keychain/DPAPI/libsecret) for values we
 * persist in app_settings (OAuth client secret, tokens). Falls back to a
 * clearly-marked plaintext prefix on platforms with no OS encryption backend
 * (e.g. a Linux box with no keyring) rather than failing outright.
 */
export function encryptSecret(plainText: string): string {
  if (safeStorage.isEncryptionAvailable()) {
    return safeStorage.encryptString(plainText).toString('base64');
  }
  if (!warnedAboutPlaintextFallback) {
    console.warn('[secretStore] OS-level encryption is unavailable on this system; storing secrets in plaintext.');
    warnedAboutPlaintextFallback = true;
  }
  return `${PLAINTEXT_PREFIX}${plainText}`;
}

export function decryptSecret(stored: string): string {
  if (stored.startsWith(PLAINTEXT_PREFIX)) {
    return stored.slice(PLAINTEXT_PREFIX.length);
  }
  return safeStorage.decryptString(Buffer.from(stored, 'base64'));
}
