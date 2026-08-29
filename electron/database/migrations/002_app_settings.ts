import type Database from 'better-sqlite3';
import type { Migration } from '../migrationRunner';

export const migration002AppSettings: Migration = {
  version: 2,
  name: 'app_settings',
  up(db: Database.Database) {
    db.exec(`
      CREATE TABLE app_settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updatedAt TEXT NOT NULL
      );
    `);
  },
};
