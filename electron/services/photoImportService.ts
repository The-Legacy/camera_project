import fs from 'node:fs';
import path from 'node:path';
import type { ImportResult } from '../../shared/types';
import type { PhotoRepository } from '../database/repositories/photoRepository';
import { extractExif } from '../imaging/exif';
import { readImageDimensions } from '../imaging/thumbnails';
import type { PhotoStorageProvider } from '../integrations/PhotoStorageProvider';

const SUPPORTED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

function isSupportedImage(filename: string): boolean {
  return SUPPORTED_EXTENSIONS.has(path.extname(filename).toLowerCase());
}

function listImageFilesRecursively(dir: string): string[] {
  const results: string[] = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listImageFilesRecursively(fullPath));
    } else if (entry.isFile() && isSupportedImage(entry.name)) {
      results.push(fullPath);
    }
  }
  return results;
}

export class PhotoImportService {
  constructor(
    private readonly photos: PhotoRepository,
    private readonly storage: PhotoStorageProvider,
  ) {}

  importFromFolder(
    folderPath: string,
    onProgress?: (processed: number, total: number, filename: string) => void,
  ): Promise<ImportResult> {
    return this.importSourceIds(listImageFilesRecursively(folderPath), onProgress);
  }

  /** `sourceIds` are provider-specific: local filesystem paths, or Google Drive file IDs. */
  async importSourceIds(
    sourceIds: string[],
    onProgress?: (processed: number, total: number, filename: string) => void,
  ): Promise<ImportResult> {
    const result: ImportResult = { imported: 0, skipped: 0, failed: [] };

    for (let i = 0; i < sourceIds.length; i++) {
      const sourceId = sourceIds[i];
      onProgress?.(i, sourceIds.length, path.basename(sourceId));

      try {
        const { storageId, filepath } = await this.storage.importPhoto(sourceId);

        if (this.photos.findByStorageId(this.storage.provider, storageId)) {
          result.skipped += 1;
          continue;
        }

        const [exif, dimensions] = await Promise.all([extractExif(filepath), readImageDimensions(filepath)]);
        const thumbnailPath = await this.storage.getThumbnail(storageId).catch(() => null);

        this.photos.insert({
          filename: path.basename(filepath),
          filepath,
          thumbnailPath,
          storageProvider: this.storage.provider,
          storageId,
          dateTaken: exif.dateTaken,
          cameraMake: exif.cameraMake,
          cameraModel: exif.cameraModel,
          lens: exif.lens,
          focalLength: exif.focalLength,
          aperture: exif.aperture,
          shutterSpeed: exif.shutterSpeed,
          iso: exif.iso,
          latitude: exif.latitude,
          longitude: exif.longitude,
          width: dimensions.width,
          height: dimensions.height,
        });
        result.imported += 1;
      } catch (error) {
        result.failed.push({ filename: path.basename(sourceId), reason: error instanceof Error ? error.message : String(error) });
      }
    }

    onProgress?.(sourceIds.length, sourceIds.length, '');
    return result;
  }
}
