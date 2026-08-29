import type { ImportResult, Photo } from '@shared/types';

export const photoService = {
  list(): Promise<Photo[]> {
    return window.api.photos.list();
  },
  getById(id: number): Promise<Photo | null> {
    return window.api.photos.getById(id);
  },
  importFromFolder(): Promise<ImportResult | null> {
    return window.api.photos.importFromFolder();
  },
  importFromDrive(fileIds: string[]): Promise<ImportResult> {
    return window.api.photos.importFromDrive(fileIds);
  },
  setFavorite(id: number, isFavorite: boolean): Promise<void> {
    return window.api.photos.setFavorite(id, isFavorite);
  },
  setRating(id: number, rating: number): Promise<void> {
    return window.api.photos.setRating(id, rating);
  },
  setNotes(id: number, notes: string): Promise<void> {
    return window.api.photos.setNotes(id, notes);
  },
};
