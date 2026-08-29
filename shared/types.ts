/**
 * Domain types shared between the Electron main process and the React renderer.
 * These mirror the SQLite schema (see src/database/migrations) but are the
 * single source of truth for shape — the DB layer maps rows to these types.
 */

export type StorageProvider = 'local' | 'googleDrive';

export interface Photo {
  id: number;
  filename: string;
  /** Local filesystem path, or a cache path for remote-provider originals. */
  filepath: string;
  thumbnailPath: string | null;

  /** Where the photo's bytes actually live. Only 'local' is implemented today. */
  storageProvider: StorageProvider;
  /** Provider-specific identifier: local path today, Drive file ID later. */
  storageId: string;

  dateTaken: string | null; // ISO 8601
  importedAt: string; // ISO 8601

  cameraMake: string | null;
  cameraModel: string | null;
  lens: string | null;
  focalLength: number | null;
  aperture: number | null;
  shutterSpeed: string | null;
  iso: number | null;

  latitude: number | null;
  longitude: number | null;

  width: number | null;
  height: number | null;

  rating: number; // 0-5
  isFavorite: boolean;
  notes: string | null;

  createdAt: string;
  updatedAt: string;
}

export interface Trip {
  id: number;
  name: string;
  description: string | null;
  startDate: string | null;
  endDate: string | null;
  locationName: string | null;
  latitude: number | null;
  longitude: number | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TripGoal {
  id: number;
  tripId: number;
  label: string;
  isDone: boolean;
  sortOrder: number;
}

export interface TripGearItem {
  id: number;
  tripId: number;
  label: string;
  isPacked: boolean;
  sortOrder: number;
}

export interface BirdSpecies {
  id: number;
  commonName: string;
  scientificName: string | null;
  description: string | null;
  family: string | null;
  createdAt: string;
}

export interface BirdSighting {
  id: number;
  speciesId: number;
  tripId: number | null;
  date: string;
  locationName: string | null;
  latitude: number | null;
  longitude: number | null;
  count: number;
  behavior: string | null;
  notes: string | null;
  createdAt: string;
}

export type EditingDifficulty = 'beginner' | 'intermediate' | 'advanced';

export interface EditingNote {
  id: number;
  title: string;
  category: string;
  explanation: string;
  whyItMatters: string;
  whatToLookFor: string | null;
  startingPoint: string | null;
  difficulty: EditingDifficulty;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface DashboardSummary {
  totalPhotos: number;
  totalTrips: number;
  totalBirdSpeciesRecorded: number;
  favoritePhotoCount: number;
  recentPhotos: Photo[];
  favoritePhotos: Photo[];
  upcomingTrips: Trip[];
  recentTrips: Trip[];
  recentSightings: Array<BirdSighting & { species: BirdSpecies }>;
}

/** Inputs accepted when creating records — server assigns id/timestamps. */
export type NewTrip = Pick<
  Trip,
  'name' | 'description' | 'startDate' | 'endDate' | 'locationName' | 'latitude' | 'longitude' | 'notes'
>;
export type TripUpdate = Partial<NewTrip>;

export type NewBirdSighting = Pick<
  BirdSighting,
  'speciesId' | 'tripId' | 'date' | 'locationName' | 'latitude' | 'longitude' | 'count' | 'behavior' | 'notes'
>;

export interface GoogleDriveStatus {
  credentialsConfigured: boolean;
  connected: boolean;
  email: string | null;
}

export interface GoogleDriveCredentialsInput {
  clientId: string;
  clientSecret: string;
}

export interface DriveEntry {
  id: string;
  name: string;
  isFolder: boolean;
}

export interface ImportProgress {
  total: number;
  processed: number;
  currentFilename: string | null;
}

export interface ImportResult {
  imported: number;
  skipped: number;
  failed: Array<{ filename: string; reason: string }>;
}
