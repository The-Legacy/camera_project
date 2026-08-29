import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const THUMBNAIL_MAX_DIMENSION = 480;

export function thumbnailPathFor(thumbnailsDir: string, storageId: string): string {
  const hash = crypto.createHash('sha256').update(storageId).digest('hex');
  return path.join(thumbnailsDir, `${hash}.webp`);
}

export async function generateThumbnail(sourcePath: string, destPath: string): Promise<void> {
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  await sharp(sourcePath)
    .rotate() // apply EXIF orientation so thumbnails aren't sideways
    .resize({ width: THUMBNAIL_MAX_DIMENSION, height: THUMBNAIL_MAX_DIMENSION, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 78 })
    .toFile(destPath);
}

export async function readImageDimensions(sourcePath: string): Promise<{ width: number | null; height: number | null }> {
  try {
    const metadata = await sharp(sourcePath).metadata();
    return { width: metadata.width ?? null, height: metadata.height ?? null };
  } catch {
    return { width: null, height: null };
  }
}
