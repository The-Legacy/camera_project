import type Database from 'better-sqlite3';
import type { Migration } from '../migrationRunner';

export const migration001InitialSchema: Migration = {
  version: 1,
  name: 'initial_schema',
  up(db: Database.Database) {
    db.exec(`
      CREATE TABLE photos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        filename TEXT NOT NULL,
        filepath TEXT NOT NULL,
        thumbnailPath TEXT,
        storageProvider TEXT NOT NULL DEFAULT 'local',
        storageId TEXT NOT NULL,

        dateTaken TEXT,
        importedAt TEXT NOT NULL,

        cameraMake TEXT,
        cameraModel TEXT,
        lens TEXT,
        focalLength REAL,
        aperture REAL,
        shutterSpeed TEXT,
        iso INTEGER,

        latitude REAL,
        longitude REAL,

        width INTEGER,
        height INTEGER,

        rating INTEGER NOT NULL DEFAULT 0 CHECK (rating BETWEEN 0 AND 5),
        isFavorite INTEGER NOT NULL DEFAULT 0,
        notes TEXT,

        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL,

        UNIQUE (storageProvider, storageId)
      );

      CREATE INDEX idx_photos_dateTaken ON photos (dateTaken);
      CREATE INDEX idx_photos_isFavorite ON photos (isFavorite);

      CREATE TABLE trips (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        startDate TEXT,
        endDate TEXT,
        locationName TEXT,
        latitude REAL,
        longitude REAL,
        notes TEXT,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL
      );

      CREATE INDEX idx_trips_startDate ON trips (startDate);

      CREATE TABLE trip_goals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        tripId INTEGER NOT NULL REFERENCES trips (id) ON DELETE CASCADE,
        label TEXT NOT NULL,
        isDone INTEGER NOT NULL DEFAULT 0,
        sortOrder INTEGER NOT NULL DEFAULT 0
      );

      CREATE TABLE trip_gear_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        tripId INTEGER NOT NULL REFERENCES trips (id) ON DELETE CASCADE,
        label TEXT NOT NULL,
        isPacked INTEGER NOT NULL DEFAULT 0,
        sortOrder INTEGER NOT NULL DEFAULT 0
      );

      CREATE TABLE trip_photos (
        tripId INTEGER NOT NULL REFERENCES trips (id) ON DELETE CASCADE,
        photoId INTEGER NOT NULL REFERENCES photos (id) ON DELETE CASCADE,
        PRIMARY KEY (tripId, photoId)
      );

      CREATE TABLE bird_species (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        commonName TEXT NOT NULL,
        scientificName TEXT,
        description TEXT,
        family TEXT,
        createdAt TEXT NOT NULL,
        UNIQUE (commonName)
      );

      CREATE TABLE bird_sightings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        speciesId INTEGER NOT NULL REFERENCES bird_species (id) ON DELETE CASCADE,
        tripId INTEGER REFERENCES trips (id) ON DELETE SET NULL,
        date TEXT NOT NULL,
        locationName TEXT,
        latitude REAL,
        longitude REAL,
        count INTEGER NOT NULL DEFAULT 1,
        behavior TEXT,
        notes TEXT,
        createdAt TEXT NOT NULL
      );

      CREATE INDEX idx_bird_sightings_speciesId ON bird_sightings (speciesId);
      CREATE INDEX idx_bird_sightings_date ON bird_sightings (date);

      CREATE TABLE bird_sighting_photos (
        sightingId INTEGER NOT NULL REFERENCES bird_sightings (id) ON DELETE CASCADE,
        photoId INTEGER NOT NULL REFERENCES photos (id) ON DELETE CASCADE,
        PRIMARY KEY (sightingId, photoId)
      );

      CREATE TABLE editing_notes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        category TEXT NOT NULL,
        explanation TEXT NOT NULL,
        whyItMatters TEXT NOT NULL,
        whatToLookFor TEXT,
        startingPoint TEXT,
        difficulty TEXT NOT NULL DEFAULT 'beginner',
        tags TEXT NOT NULL DEFAULT '[]',
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL
      );
    `);
  },
};
