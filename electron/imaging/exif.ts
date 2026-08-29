import exifr from 'exifr';

export interface ExtractedExif {
  dateTaken: string | null;
  cameraMake: string | null;
  cameraModel: string | null;
  lens: string | null;
  focalLength: number | null;
  aperture: number | null;
  shutterSpeed: string | null;
  iso: number | null;
  latitude: number | null;
  longitude: number | null;
}

const EMPTY_EXIF: ExtractedExif = {
  dateTaken: null,
  cameraMake: null,
  cameraModel: null,
  lens: null,
  focalLength: null,
  aperture: null,
  shutterSpeed: null,
  iso: null,
  latitude: null,
  longitude: null,
};

function formatShutterSpeed(exposureTime: number | undefined): string | null {
  if (!exposureTime || exposureTime <= 0) return null;
  if (exposureTime >= 1) return `${exposureTime}s`;
  const denominator = Math.round(1 / exposureTime);
  return `1/${denominator}s`;
}

/**
 * Extracts what EXIF is present. Missing fields are simply left null — an
 * import must never fail because a photo lacks (or has corrupt) EXIF data.
 */
export async function extractExif(sourcePath: string): Promise<ExtractedExif> {
  try {
    const data = await exifr.parse(sourcePath, {
      pick: [
        'Make',
        'Model',
        'LensModel',
        'FocalLength',
        'FNumber',
        'ExposureTime',
        'ISO',
        'DateTimeOriginal',
        'CreateDate',
        'latitude',
        'longitude',
      ],
      gps: true,
    });

    if (!data) return EMPTY_EXIF;

    const dateTaken: Date | undefined = data.DateTimeOriginal ?? data.CreateDate;

    return {
      dateTaken: dateTaken instanceof Date && !Number.isNaN(dateTaken.getTime()) ? dateTaken.toISOString() : null,
      cameraMake: data.Make ?? null,
      cameraModel: data.Model ?? null,
      lens: data.LensModel ?? null,
      focalLength: typeof data.FocalLength === 'number' ? data.FocalLength : null,
      aperture: typeof data.FNumber === 'number' ? data.FNumber : null,
      shutterSpeed: formatShutterSpeed(data.ExposureTime),
      iso: typeof data.ISO === 'number' ? data.ISO : null,
      latitude: typeof data.latitude === 'number' ? data.latitude : null,
      longitude: typeof data.longitude === 'number' ? data.longitude : null,
    };
  } catch {
    // Corrupt/unreadable EXIF block — proceed with no metadata rather than failing the import.
    return EMPTY_EXIF;
  }
}
