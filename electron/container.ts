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
import { SettingsRepository } from './database/repositories/settingsRepository';
import { TripRepository } from './database/repositories/tripRepository';
import { GoogleDriveAuthService } from './integrations/googleAuth';
import { GoogleDrivePhotoStorageProvider } from './integrations/GoogleDrivePhotoStorageProvider';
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
  settings: SettingsRepository;
  dashboard: DashboardService;
  analytics: AnalyticsService;
  photoImport: PhotoImportService;
  driveImport: PhotoImportService;
  localStorageProvider: LocalPhotoStorageProvider;
  googleDriveAuth: GoogleDriveAuthService;
}

export function createContainer(userDataDir: string): AppContainer {
  const db = initDatabase(userDataDir);
  runMigrations(db, migrations);
  seedIfEmpty(db);

  const photos = new PhotoRepository(db);
  const trips = new TripRepository(db);
  const birds = new BirdRepository(db);
  const editing = new EditingRepository(db);
  const settings = new SettingsRepository(db);
  const dashboard = new DashboardService(photos, trips, birds);
  const analytics = new AnalyticsService(db);

  const thumbnailsDir = path.join(userDataDir, 'thumbnails');
  const localStorageProvider = new LocalPhotoStorageProvider(thumbnailsDir);
  const photoImport = new PhotoImportService(photos, localStorageProvider);

  const googleDriveAuth = new GoogleDriveAuthService(settings);
  const driveCacheDir = path.join(userDataDir, 'googleDriveCache');
  const driveStorageProvider = new GoogleDrivePhotoStorageProvider(googleDriveAuth, driveCacheDir, thumbnailsDir);
  const driveImport = new PhotoImportService(photos, driveStorageProvider);

  return {
    db,
    photos,
    trips,
    birds,
    editing,
    settings,
    dashboard,
    analytics,
    photoImport,
    driveImport,
    localStorageProvider,
    googleDriveAuth,
  };
}
