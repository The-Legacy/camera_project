import fs from 'node:fs';
import path from 'node:path';
import { generateThumbnail, thumbnailPathFor } from '../imaging/thumbnails';
import { downloadDriveFile, getDriveFileMetadata } from './driveApi';
import type { GoogleDriveAuthService } from './googleAuth';
import type { PhotoStorageProvider } from './PhotoStorageProvider';

/**
 * Drive photos are cached to a local file on import so the rest of the
 * pipeline (EXIF extraction, thumbnailing, the photo-file:// viewer protocol)
 * can stay provider-agnostic — it never has to know a photo came from Drive.
 * `storageId` is the Drive file ID; `filepath` is always the local cache copy.
 */
export class GoogleDrivePhotoStorageProvider implements PhotoStorageProvider {
  readonly provider = 'googleDrive' as const;

  constructor(
    private readonly auth: GoogleDriveAuthService,
    private readonly cacheDir: string,
    private readonly thumbnailsDir: string,
  ) {}

  async importPhoto(fileId: string): Promise<{ storageId: string; filepath: string }> {
    const client = this.auth.getAuthorizedClient();
    const meta = await getDriveFileMetadata(client, fileId);
    const dest = this.cachedPathFor(fileId, meta.name);

    if (!fs.existsSync(dest)) {
      const bytes = await downloadDriveFile(client, fileId);
      fs.mkdirSync(this.cacheDir, { recursive: true });
      fs.writeFileSync(dest, bytes);
    }

    return { storageId: fileId, filepath: dest };
  }

  async getPhoto(storageId: string): Promise<string> {
    const { filepath } = await this.importPhoto(storageId);
    return filepath;
  }

  async getThumbnail(storageId: string): Promise<string | null> {
    const original = await this.getPhoto(storageId);
    const dest = thumbnailPathFor(this.thumbnailsDir, `googleDrive:${storageId}`);
    if (!fs.existsSync(dest)) {
      await generateThumbnail(original, dest);
    }
    return fs.existsSync(dest) ? dest : null;
  }

  async deletePhoto(): Promise<void> {
    // Cache-only: this never deletes the user's actual file in Google Drive.
  }

  async listPhotos(): Promise<string[]> {
    return [];
  }

  private cachedPathFor(fileId: string, name: string): string {
    const ext = path.extname(name) || '.jpg';
    return path.join(this.cacheDir, `${fileId}${ext}`);
  }
}
