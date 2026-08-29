import path from 'node:path';
import type Database from 'better-sqlite3';
import { initDatabase } from './database/connection';
import { migrations } from './database/migrations';
import { runMigrations } from './database/migrationRunner';
import { seedIfEmpty } from './database/seed';
import { AnalyticsService } from './database/analyticsService';
import { DashboardService } from './database/dashboardService';
import { BirdRepository } from './database/repositories/birdRepository';
import { EditingRepository } from './database/repositories/editingRepository';
import { PhotoRepository } from './database/repositories/photoRepository';
import { TripRepository } from './database/repositories/tripRepository';
import { LocalPhotoStorageProvider } from './integrations/LocalPhotoStorageProvider';
import { PhotoImportService } from './services/photoImportService';

/**
 * Composition root for the main process. Everything below is a plain
 * singleton wired together once at startup — no DI framework needed at
 * this scale, but this is the one place that knows how the pieces fit,
 * which keeps IPC handlers free of construction logic.
 */
export interface AppContainer {
  db: Database.Database;
  photos: PhotoRepository;
  trips: TripRepository;
  birds: BirdRepository;
  editing: EditingRepository;
  dashboard: DashboardService;
  analytics: AnalyticsService;
  photoImport: PhotoImportService;
  localStorageProvider: LocalPhotoStorageProvider;
}

export function createContainer(userDataDir: string): AppContainer {
  const db = initDatabase(userDataDir);
  runMigrations(db, migrations);
  seedIfEmpty(db);

  const photos = new PhotoRepository(db);
  const trips = new TripRepository(db);
  const birds = new BirdRepository(db);
  const editing = new EditingRepository(db);
  const dashboard = new DashboardService(photos, trips, birds);
  const analytics = new AnalyticsService(db);

  const thumbnailsDir = path.join(userDataDir, 'thumbnails');
  const localStorageProvider = new LocalPhotoStorageProvider(thumbnailsDir);
  const photoImport = new PhotoImportService(photos, localStorageProvider);

  return { db, photos, trips, birds, editing, dashboard, analytics, photoImport, localStorageProvider };
}
