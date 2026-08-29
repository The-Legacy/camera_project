import type Database from 'better-sqlite3';
import type { Photo } from '../../../shared/types';
import { mapPhotoRow, type PhotoRow } from '../rowMappers';

export interface NewPhotoRecord {
  filename: string;
  filepath: string;
  thumbnailPath: string | null;
  storageProvider: Photo['storageProvider'];
  storageId: string;
  dateTaken: string | null;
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
}

export class PhotoRepository {
  constructor(private readonly db: Database.Database) {}

  list(): Photo[] {
    const rows = this.db.prepare('SELECT * FROM photos ORDER BY COALESCE(dateTaken, importedAt) DESC').all() as PhotoRow[];
    return rows.map(mapPhotoRow);
  }

  getById(id: number): Photo | null {
    const row = this.db.prepare('SELECT * FROM photos WHERE id = ?').get(id) as PhotoRow | undefined;
    return row ? mapPhotoRow(row) : null;
  }

  findByStorageId(storageProvider: Photo['storageProvider'], storageId: string): Photo | null {
    const row = this.db
      .prepare('SELECT * FROM photos WHERE storageProvider = ? AND storageId = ?')
      .get(storageProvider, storageId) as PhotoRow | undefined;
    return row ? mapPhotoRow(row) : null;
  }

  insert(record: NewPhotoRecord): Photo {
    const now = new Date().toISOString();
    const result = this.db
      .prepare(
        `INSERT INTO photos (
          filename, filepath, thumbnailPath, storageProvider, storageId,
          dateTaken, importedAt, cameraMake, cameraModel, lens, focalLength,
          aperture, shutterSpeed, iso, latitude, longitude, width, height,
          rating, isFavorite, notes, createdAt, updatedAt
        ) VALUES (
          @filename, @filepath, @thumbnailPath, @storageProvider, @storageId,
          @dateTaken, @importedAt, @cameraMake, @cameraModel, @lens, @focalLength,
          @aperture, @shutterSpeed, @iso, @latitude, @longitude, @width, @height,
          0, 0, NULL, @createdAt, @updatedAt
        )`,
      )
      .run({ ...record, importedAt: now, createdAt: now, updatedAt: now });

    return this.getById(Number(result.lastInsertRowid))!;
  }

  setFavorite(id: number, isFavorite: boolean): void {
    this.db
      .prepare('UPDATE photos SET isFavorite = ?, updatedAt = ? WHERE id = ?')
      .run(isFavorite ? 1 : 0, new Date().toISOString(), id);
  }

  setRating(id: number, rating: number): void {
    if (rating < 0 || rating > 5) {
      throw new Error(`Rating must be between 0 and 5, got ${rating}`);
    }
    this.db.prepare('UPDATE photos SET rating = ?, updatedAt = ? WHERE id = ?').run(rating, new Date().toISOString(), id);
  }

  setNotes(id: number, notes: string): void {
    this.db.prepare('UPDATE photos SET notes = ?, updatedAt = ? WHERE id = ?').run(notes, new Date().toISOString(), id);
  }

  count(): number {
    return (this.db.prepare('SELECT COUNT(*) as c FROM photos').get() as { c: number }).c;
  }

  countFavorites(): number {
    return (this.db.prepare('SELECT COUNT(*) as c FROM photos WHERE isFavorite = 1').get() as { c: number }).c;
  }

  listRecent(limit: number): Photo[] {
    const rows = this.db
      .prepare('SELECT * FROM photos ORDER BY COALESCE(dateTaken, importedAt) DESC LIMIT ?')
      .all(limit) as PhotoRow[];
    return rows.map(mapPhotoRow);
  }

  listFavorites(limit: number): Photo[] {
    const rows = this.db
      .prepare('SELECT * FROM photos WHERE isFavorite = 1 ORDER BY COALESCE(dateTaken, importedAt) DESC LIMIT ?')
      .all(limit) as PhotoRow[];
    return rows.map(mapPhotoRow);
  }

  listForTrip(tripId: number): Photo[] {
    const rows = this.db
      .prepare(
        `SELECT p.* FROM photos p
         INNER JOIN trip_photos tp ON tp.photoId = p.id
         WHERE tp.tripId = ?
         ORDER BY COALESCE(p.dateTaken, p.importedAt) DESC`,
      )
      .all(tripId) as PhotoRow[];
    return rows.map(mapPhotoRow);
  }
}
