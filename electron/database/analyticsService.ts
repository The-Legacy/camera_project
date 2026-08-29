import type Database from 'better-sqlite3';

export class AnalyticsService {
  constructor(private readonly db: Database.Database) {}

  getPhotoStats() {
    const byMonth = this.db
      .prepare(
        `SELECT strftime('%Y-%m', COALESCE(dateTaken, importedAt)) as month, COUNT(*) as count
         FROM photos GROUP BY month ORDER BY month ASC`,
      )
      .all() as Array<{ month: string; count: number }>;

    const byCamera = this.db
      .prepare(
        `SELECT TRIM(COALESCE(cameraMake, '') || ' ' || COALESCE(cameraModel, '')) as camera, COUNT(*) as count
         FROM photos WHERE cameraMake IS NOT NULL OR cameraModel IS NOT NULL
         GROUP BY camera ORDER BY count DESC`,
      )
      .all() as Array<{ camera: string; count: number }>;

    const byLens = this.db
      .prepare(
        `SELECT lens, COUNT(*) as count FROM photos WHERE lens IS NOT NULL GROUP BY lens ORDER BY count DESC`,
      )
      .all() as Array<{ lens: string; count: number }>;

    const byFocalLength = this.db
      .prepare(
        `SELECT focalLength, COUNT(*) as count FROM photos WHERE focalLength IS NOT NULL
         GROUP BY focalLength ORDER BY focalLength ASC`,
      )
      .all() as Array<{ focalLength: number; count: number }>;

    const byIso = this.db
      .prepare(`SELECT iso, COUNT(*) as count FROM photos WHERE iso IS NOT NULL GROUP BY iso ORDER BY iso ASC`)
      .all() as Array<{ iso: number; count: number }>;

    const byAperture = this.db
      .prepare(
        `SELECT aperture, COUNT(*) as count FROM photos WHERE aperture IS NOT NULL GROUP BY aperture ORDER BY aperture ASC`,
      )
      .all() as Array<{ aperture: number; count: number }>;

    const byRating = this.db
      .prepare(`SELECT rating, COUNT(*) as count FROM photos GROUP BY rating ORDER BY rating ASC`)
      .all() as Array<{ rating: number; count: number }>;

    const topLocations = this.db
      .prepare(
        `SELECT t.locationName as locationName, COUNT(*) as count
         FROM trip_photos tp
         INNER JOIN trips t ON t.id = tp.tripId
         WHERE t.locationName IS NOT NULL
         GROUP BY t.locationName ORDER BY count DESC LIMIT 10`,
      )
      .all() as Array<{ locationName: string; count: number }>;

    return { byMonth, byCamera, byLens, byFocalLength, byIso, byAperture, byRating, topLocations };
  }
}
