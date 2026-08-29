import type Database from 'better-sqlite3';

/**
 * Generic key/value store for app-level settings (integration credentials,
 * tokens, future preferences). Values are opaque strings — callers that need
 * encryption (e.g. Google OAuth secrets/tokens) encrypt before calling set()
 * and decrypt after get().
 */
export class SettingsRepository {
  constructor(private readonly db: Database.Database) {}

  get(key: string): string | null {
    const row = this.db.prepare('SELECT value FROM app_settings WHERE key = ?').get(key) as { value: string } | undefined;
    return row?.value ?? null;
  }

  set(key: string, value: string): void {
    this.db
      .prepare(
        `INSERT INTO app_settings (key, value, updatedAt) VALUES (?, ?, ?)
         ON CONFLICT (key) DO UPDATE SET value = excluded.value, updatedAt = excluded.updatedAt`,
      )
      .run(key, value, new Date().toISOString());
  }

  remove(key: string): void {
    this.db.prepare('DELETE FROM app_settings WHERE key = ?').run(key);
  }
}
