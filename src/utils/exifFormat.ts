export function formatAperture(aperture: number | null): string | null {
  return aperture === null ? null : `f/${aperture % 1 === 0 ? aperture : aperture.toFixed(1)}`;
}

export function formatFocalLength(focalLength: number | null): string | null {
  return focalLength === null ? null : `${Math.round(focalLength)}mm`;
}

export function formatIso(iso: number | null): string | null {
  return iso === null ? null : `ISO ${iso}`;
}

export function formatCamera(make: string | null, model: string | null): string | null {
  const parts = [make, model].filter(Boolean);
  return parts.length > 0 ? parts.join(' ') : null;
}

export function formatDimensions(width: number | null, height: number | null): string | null {
  return width && height ? `${width} × ${height}` : null;
}
