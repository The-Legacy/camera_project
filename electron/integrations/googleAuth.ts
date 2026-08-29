import { OAuth2Client, type Credentials } from 'google-auth-library';
import { randomBytes } from 'node:crypto';
import http from 'node:http';
import { shell } from 'electron';
import type { GoogleDriveCredentialsInput, GoogleDriveStatus } from '../../shared/types';
import type { SettingsRepository } from '../database/repositories/settingsRepository';
import { decryptSecret, encryptSecret } from './secretStore';

/**
 * Read-only is intentionally the widest scope requested: this app only ever
 * imports/downloads photos, never writes back to the user's Drive.
 */
const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.readonly';

const KEY_CLIENT_ID = 'googleDrive.clientId';
const KEY_CLIENT_SECRET = 'googleDrive.clientSecret';
const KEY_TOKENS = 'googleDrive.tokens';
const KEY_EMAIL = 'googleDrive.email';

export class GoogleDriveAuthService {
  constructor(private readonly settings: SettingsRepository) {}

  hasCredentials(): boolean {
    return Boolean(this.settings.get(KEY_CLIENT_ID) && this.settings.get(KEY_CLIENT_SECRET));
  }

  setCredentials(input: GoogleDriveCredentialsInput): void {
    this.settings.set(KEY_CLIENT_ID, input.clientId.trim());
    this.settings.set(KEY_CLIENT_SECRET, encryptSecret(input.clientSecret.trim()));
  }

  getStatus(): GoogleDriveStatus {
    return {
      credentialsConfigured: this.hasCredentials(),
      connected: Boolean(this.settings.get(KEY_TOKENS)),
      email: this.settings.get(KEY_EMAIL),
    };
  }

  disconnect(): void {
    this.settings.remove(KEY_TOKENS);
    this.settings.remove(KEY_EMAIL);
  }

  /** Runs the full loopback OAuth flow: opens the consent screen in the system browser and waits for the redirect. */
  async connect(): Promise<{ email: string }> {
    const clientId = this.settings.get(KEY_CLIENT_ID);
    const clientSecretEncrypted = this.settings.get(KEY_CLIENT_SECRET);
    if (!clientId || !clientSecretEncrypted) {
      throw new Error('Google Drive client ID/secret are not configured yet.');
    }
    const clientSecret = decryptSecret(clientSecretEncrypted);

    const { code, redirectUri } = await this.receiveAuthorizationCode();

    const client = new OAuth2Client({ clientId, clientSecret, redirectUri });
    const { tokens } = await client.getToken(code);
    this.persistTokens(tokens);

    const email = await this.fetchAccountEmail(tokens.access_token!);
    this.settings.set(KEY_EMAIL, email);
    return { email };
  }

  /** Returns an OAuth2Client with valid credentials, auto-persisting refreshed access tokens. */
  getAuthorizedClient(): OAuth2Client {
    const clientId = this.settings.get(KEY_CLIENT_ID);
    const clientSecretEncrypted = this.settings.get(KEY_CLIENT_SECRET);
    const tokensJson = this.settings.get(KEY_TOKENS);
    if (!clientId || !clientSecretEncrypted || !tokensJson) {
      throw new Error('Google Drive is not connected.');
    }

    const client = new OAuth2Client({ clientId, clientSecret: decryptSecret(clientSecretEncrypted) });
    client.setCredentials(JSON.parse(decryptSecret(tokensJson)) as Credentials);
    client.on('tokens', (tokens) => this.persistTokens({ ...client.credentials, ...tokens }));
    return client;
  }

  private persistTokens(tokens: Credentials): void {
    this.settings.set(KEY_TOKENS, encryptSecret(JSON.stringify(tokens)));
  }

  private async fetchAccountEmail(accessToken: string): Promise<string> {
    const res = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) throw new Error(`Failed to fetch Google account info (HTTP ${res.status}).`);
    const data = (await res.json()) as { email?: string };
    return data.email ?? 'Unknown account';
  }

  /** Spins up a one-shot loopback HTTP server, opens the consent screen, and resolves with the returned auth code. */
  private receiveAuthorizationCode(): Promise<{ code: string; redirectUri: string }> {
    const clientId = this.settings.get(KEY_CLIENT_ID)!;
    const state = randomBytes(16).toString('hex');

    return new Promise((resolve, reject) => {
      const timeout = setTimeout(
        () => {
          server.close();
          reject(new Error('Timed out waiting for Google sign-in. Please try connecting again.'));
        },
        3 * 60 * 1000,
      );
      const settle = <T>(fn: (value: T) => void) => (value: T) => {
        clearTimeout(timeout);
        fn(value);
      };
      const resolveOnce = settle(resolve);
      const rejectOnce = settle(reject);

      const server = http.createServer((req, res) => {
        const url = new URL(req.url ?? '/', 'http://127.0.0.1');
        if (url.pathname !== '/oauth2callback') {
          res.writeHead(404).end();
          return;
        }

        const returnedState = url.searchParams.get('state');
        const code = url.searchParams.get('code');
        const error = url.searchParams.get('error');

        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end('<html><body style="font-family:sans-serif;padding:2rem"><p>You can close this window and return to Photography Companion.</p></body></html>');
        server.close();

        if (error) {
          rejectOnce(new Error(`Google sign-in was cancelled or denied (${error}).`));
        } else if (returnedState !== state || !code) {
          rejectOnce(new Error('Google sign-in response was invalid.'));
        } else {
          resolveOnce({ code, redirectUri });
        }
      });

      let redirectUri = '';
      server.on('error', rejectOnce);
      server.listen(0, '127.0.0.1', () => {
        const address = server.address();
        const port = typeof address === 'object' && address ? address.port : 0;
        redirectUri = `http://127.0.0.1:${port}/oauth2callback`;

        const authClient = new OAuth2Client({ clientId, redirectUri });
        const authUrl = authClient.generateAuthUrl({
          access_type: 'offline',
          prompt: 'consent',
          scope: [DRIVE_SCOPE],
          state,
        });
        shell.openExternal(authUrl);
      });
    });
  }
}
