import type { StorageProvider } from '../../shared/types';

/**
 * Abstraction over "where a photo's bytes actually live". Today only
 * `local` is implemented (see LocalPhotoStorageProvider). A future
 * GoogleDrivePhotoStorageProvider can implement the same interface without
 * touching any repository, IPC, or UI code — only the provider registry
 * (see providerRegistry.ts) needs to route to it based on `storageProvider`.
 */
export interface PhotoStorageProvider {
  readonly provider: StorageProvider;

  /**
   * Registers an already-existing file with this provider and returns the
   * identifiers to persist on the Photo record. Does not read/parse EXIF —
   * that is a separate concern (see imaging/exif.ts).
   */
  importPhoto(sourcePath: string): Promise<{ storageId: string; filepath: string }>;

  /** Resolves a storageId to a readable local path (downloading/caching remote files as needed). */
  getPhoto(storageId: string): Promise<string>;

  /** Returns a readable local path to a thumbnail for this photo, generating one if needed. */
  getThumbnail(storageId: string): Promise<string | null>;

  deletePhoto(storageId: string): Promise<void>;

  listPhotos(): Promise<string[]>;
}
