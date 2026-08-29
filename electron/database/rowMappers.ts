import type { BirdSighting, BirdSpecies, EditingNote, Photo, Trip, TripGearItem, TripGoal } from '../../shared/types';

/** Raw shapes as SQLite returns them (booleans as 0/1, tags as JSON text). */
export interface PhotoRow {
  id: number;
  filename: string;
  filepath: string;
  thumbnailPath: string | null;
  storageProvider: string;
  storageId: string;
  dateTaken: string | null;
  importedAt: string;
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
  rating: number;
  isFavorite: number;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export function mapPhotoRow(row: PhotoRow): Photo {
  return {
    ...row,
    storageProvider: row.storageProvider as Photo['storageProvider'],
    isFavorite: Boolean(row.isFavorite),
  };
}

export type TripRow = Trip;
export function mapTripRow(row: TripRow): Trip {
  return row;
}

export interface TripGoalRow {
  id: number;
  tripId: number;
  label: string;
  isDone: number;
  sortOrder: number;
}
export function mapTripGoalRow(row: TripGoalRow): TripGoal {
  return { ...row, isDone: Boolean(row.isDone) };
}

export interface TripGearRow {
  id: number;
  tripId: number;
  label: string;
  isPacked: number;
  sortOrder: number;
}
export function mapTripGearRow(row: TripGearRow): TripGearItem {
  return { ...row, isPacked: Boolean(row.isPacked) };
}

export type BirdSpeciesRow = BirdSpecies;
export function mapBirdSpeciesRow(row: BirdSpeciesRow): BirdSpecies {
  return row;
}

export type BirdSightingRow = BirdSighting;
export function mapBirdSightingRow(row: BirdSightingRow): BirdSighting {
  return row;
}

export interface EditingNoteRow {
  id: number;
  title: string;
  category: string;
  explanation: string;
  whyItMatters: string;
  whatToLookFor: string | null;
  startingPoint: string | null;
  difficulty: string;
  tags: string;
  createdAt: string;
  updatedAt: string;
}
export function mapEditingNoteRow(row: EditingNoteRow): EditingNote {
  return {
    ...row,
    difficulty: row.difficulty as EditingNote['difficulty'],
    tags: JSON.parse(row.tags) as string[],
  };
}
