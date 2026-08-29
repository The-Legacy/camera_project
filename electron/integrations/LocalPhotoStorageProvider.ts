import fs from 'node:fs';
import path from 'node:path';
import type { PhotoStorageProvider } from './PhotoStorageProvider';
import { generateThumbnail, thumbnailPathFor } from '../imaging/thumbnails';

/**
 * Photos live at their original location on disk. `storageId` is simply the
 * absolute filepath. Thumbnails are cached under the app's userData directory,
 * keyed off a hash of that path so re-imports are idempotent.
 */
export class LocalPhotoStorageProvider implements PhotoStorageProvider {
  readonly provider = 'local' as const;

  constructor(private readonly thumbnailsDir: string) {}

  async importPhoto(sourcePath: string): Promise<{ storageId: string; filepath: string }> {
    const absolute = path.resolve(sourcePath);
    if (!fs.existsSync(absolute)) {
      throw new Error(`Source file does not exist: ${absolute}`);
    }
    return { storageId: absolute, filepath: absolute };
  }

  async getPhoto(storageId: string): Promise<string> {
    return storageId;
  }

  async getThumbnail(storageId: string): Promise<string | null> {
    const dest = thumbnailPathFor(this.thumbnailsDir, storageId);
    if (!fs.existsSync(dest)) {
      await generateThumbnail(storageId, dest);
    }
    return fs.existsSync(dest) ? dest : null;
  }

  async deletePhoto(): Promise<void> {
    // Local provider never deletes the user's original files from disk.
  }

  async listPhotos(): Promise<string[]> {
    return [];
  }
}
