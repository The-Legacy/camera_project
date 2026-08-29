import type Database from 'better-sqlite3';
import type { BirdSighting, BirdSpecies, NewBirdSighting } from '../../../shared/types';
import { mapBirdSightingRow, mapBirdSpeciesRow } from '../rowMappers';

export class BirdRepository {
  constructor(private readonly db: Database.Database) {}

  listSpecies(): BirdSpecies[] {
    const rows = this.db.prepare('SELECT * FROM bird_species ORDER BY commonName ASC').all() as BirdSpecies[];
    return rows.map(mapBirdSpeciesRow);
  }

  getSpecies(id: number): BirdSpecies | null {
    const row = this.db.prepare('SELECT * FROM bird_species WHERE id = ?').get(id) as BirdSpecies | undefined;
    return row ? mapBirdSpeciesRow(row) : null;
  }

  listSightings(): BirdSighting[] {
    const rows = this.db.prepare('SELECT * FROM bird_sightings ORDER BY date DESC').all() as BirdSighting[];
    return rows.map(mapBirdSightingRow);
  }

  listSightingsForSpecies(speciesId: number): BirdSighting[] {
    const rows = this.db
      .prepare('SELECT * FROM bird_sightings WHERE speciesId = ? ORDER BY date DESC')
      .all(speciesId) as BirdSighting[];
    return rows.map(mapBirdSightingRow);
  }

  addSighting(input: NewBirdSighting): BirdSighting {
    const now = new Date().toISOString();
    const result = this.db
      .prepare(
        `INSERT INTO bird_sightings (speciesId, tripId, date, locationName, latitude, longitude, count, behavior, notes, createdAt)
         VALUES (@speciesId, @tripId, @date, @locationName, @latitude, @longitude, @count, @behavior, @notes, @createdAt)`,
      )
      .run({ ...input, createdAt: now });
    const row = this.db.prepare('SELECT * FROM bird_sightings WHERE id = ?').get(result.lastInsertRowid) as BirdSighting;
    return mapBirdSightingRow(row);
  }

  removeSighting(id: number): void {
    this.db.prepare('DELETE FROM bird_sightings WHERE id = ?').run(id);
  }

  countDistinctSpeciesSighted(): number {
    return (
      this.db.prepare('SELECT COUNT(DISTINCT speciesId) as c FROM bird_sightings').get() as { c: number }
    ).c;
  }

  listRecentSightings(limit: number): Array<BirdSighting & { species: BirdSpecies }> {
    const rows = this.db
      .prepare(
        `SELECT s.*, sp.id as sp_id, sp.commonName as sp_commonName, sp.scientificName as sp_scientificName,
                sp.description as sp_description, sp.family as sp_family, sp.createdAt as sp_createdAt
         FROM bird_sightings s
         INNER JOIN bird_species sp ON sp.id = s.speciesId
         ORDER BY s.date DESC LIMIT ?`,
      )
      .all(limit) as Array<
      BirdSighting & {
        sp_id: number;
        sp_commonName: string;
        sp_scientificName: string | null;
        sp_description: string | null;
        sp_family: string | null;
        sp_createdAt: string;
      }
    >;

    return rows.map((row) => ({
      ...mapBirdSightingRow(row),
      species: mapBirdSpeciesRow({
        id: row.sp_id,
        commonName: row.sp_commonName,
        scientificName: row.sp_scientificName,
        description: row.sp_description,
        family: row.sp_family,
        createdAt: row.sp_createdAt,
      }),
    }));
  }
}
