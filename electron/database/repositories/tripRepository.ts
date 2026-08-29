import type Database from 'better-sqlite3';
import type { NewTrip, Trip, TripGearItem, TripGoal, TripUpdate } from '../../../shared/types';
import { mapTripGearRow, mapTripGoalRow, mapTripRow, type TripGearRow, type TripGoalRow } from '../rowMappers';

export class TripRepository {
  constructor(private readonly db: Database.Database) {}

  list(): Trip[] {
    const rows = this.db.prepare('SELECT * FROM trips ORDER BY COALESCE(startDate, createdAt) DESC').all() as Trip[];
    return rows.map(mapTripRow);
  }

  getById(id: number): Trip | null {
    const row = this.db.prepare('SELECT * FROM trips WHERE id = ?').get(id) as Trip | undefined;
    return row ? mapTripRow(row) : null;
  }

  create(input: NewTrip): Trip {
    const now = new Date().toISOString();
    const result = this.db
      .prepare(
        `INSERT INTO trips (name, description, startDate, endDate, locationName, latitude, longitude, notes, createdAt, updatedAt)
         VALUES (@name, @description, @startDate, @endDate, @locationName, @latitude, @longitude, @notes, @createdAt, @updatedAt)`,
      )
      .run({ ...input, createdAt: now, updatedAt: now });
    return this.getById(Number(result.lastInsertRowid))!;
  }

  update(id: number, input: TripUpdate): Trip {
    const existing = this.getById(id);
    if (!existing) {
      throw new Error(`Trip ${id} not found`);
    }
    const merged = { ...existing, ...input, updatedAt: new Date().toISOString() };
    this.db
      .prepare(
        `UPDATE trips SET name = @name, description = @description, startDate = @startDate, endDate = @endDate,
         locationName = @locationName, latitude = @latitude, longitude = @longitude, notes = @notes, updatedAt = @updatedAt
         WHERE id = @id`,
      )
      .run({ ...merged, id });
    return this.getById(id)!;
  }

  remove(id: number): void {
    this.db.prepare('DELETE FROM trips WHERE id = ?').run(id);
  }

  count(): number {
    return (this.db.prepare('SELECT COUNT(*) as c FROM trips').get() as { c: number }).c;
  }

  listUpcoming(limit: number): Trip[] {
    const today = new Date().toISOString().slice(0, 10);
    const rows = this.db
      .prepare('SELECT * FROM trips WHERE startDate >= ? ORDER BY startDate ASC LIMIT ?')
      .all(today, limit) as Trip[];
    return rows.map(mapTripRow);
  }

  listRecent(limit: number): Trip[] {
    const rows = this.db
      .prepare('SELECT * FROM trips ORDER BY COALESCE(startDate, createdAt) DESC LIMIT ?')
      .all(limit) as Trip[];
    return rows.map(mapTripRow);
  }

  // --- Goals ---

  listGoals(tripId: number): TripGoal[] {
    const rows = this.db
      .prepare('SELECT * FROM trip_goals WHERE tripId = ? ORDER BY sortOrder ASC, id ASC')
      .all(tripId) as TripGoalRow[];
    return rows.map(mapTripGoalRow);
  }

  addGoal(tripId: number, label: string): TripGoal {
    const maxOrder = (
      this.db.prepare('SELECT COALESCE(MAX(sortOrder), -1) as m FROM trip_goals WHERE tripId = ?').get(tripId) as {
        m: number;
      }
    ).m;
    const result = this.db
      .prepare('INSERT INTO trip_goals (tripId, label, isDone, sortOrder) VALUES (?, ?, 0, ?)')
      .run(tripId, label, maxOrder + 1);
    const row = this.db.prepare('SELECT * FROM trip_goals WHERE id = ?').get(result.lastInsertRowid) as TripGoalRow;
    return mapTripGoalRow(row);
  }

  toggleGoal(id: number, isDone: boolean): void {
    this.db.prepare('UPDATE trip_goals SET isDone = ? WHERE id = ?').run(isDone ? 1 : 0, id);
  }

  removeGoal(id: number): void {
    this.db.prepare('DELETE FROM trip_goals WHERE id = ?').run(id);
  }

  // --- Gear ---

  listGear(tripId: number): TripGearItem[] {
    const rows = this.db
      .prepare('SELECT * FROM trip_gear_items WHERE tripId = ? ORDER BY sortOrder ASC, id ASC')
      .all(tripId) as TripGearRow[];
    return rows.map(mapTripGearRow);
  }

  addGear(tripId: number, label: string): TripGearItem {
    const maxOrder = (
      this.db.prepare('SELECT COALESCE(MAX(sortOrder), -1) as m FROM trip_gear_items WHERE tripId = ?').get(tripId) as {
        m: number;
      }
    ).m;
    const result = this.db
      .prepare('INSERT INTO trip_gear_items (tripId, label, isPacked, sortOrder) VALUES (?, ?, 0, ?)')
      .run(tripId, label, maxOrder + 1);
    const row = this.db.prepare('SELECT * FROM trip_gear_items WHERE id = ?').get(result.lastInsertRowid) as TripGearRow;
    return mapTripGearRow(row);
  }

  toggleGear(id: number, isPacked: boolean): void {
    this.db.prepare('UPDATE trip_gear_items SET isPacked = ? WHERE id = ?').run(isPacked ? 1 : 0, id);
  }

  removeGear(id: number): void {
    this.db.prepare('DELETE FROM trip_gear_items WHERE id = ?').run(id);
  }

  // --- Photo links ---

  addPhoto(tripId: number, photoId: number): void {
    this.db.prepare('INSERT OR IGNORE INTO trip_photos (tripId, photoId) VALUES (?, ?)').run(tripId, photoId);
  }

  removePhoto(tripId: number, photoId: number): void {
    this.db.prepare('DELETE FROM trip_photos WHERE tripId = ? AND photoId = ?').run(tripId, photoId);
  }
}
