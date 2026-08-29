/** Custom scheme the main process registers to serve local files into <img> tags safely under CSP. */
export const LOCAL_FILE_SCHEME = 'photo-file';

export function toLocalFileUrl(absolutePath: string): string {
  return `${LOCAL_FILE_SCHEME}://get/?p=${encodeURIComponent(absolutePath)}`;
}
