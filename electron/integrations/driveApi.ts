import type { OAuth2Client } from 'google-auth-library';
import type { DriveEntry } from '../../shared/types';

const FOLDER_MIME = 'application/vnd.google-apps.folder';
const DRIVE_FILES_URL = 'https://www.googleapis.com/drive/v3/files';

interface DriveApiFile {
  id: string;
  name: string;
  mimeType: string;
}

async function authorizedFetch(client: OAuth2Client, url: string): Promise<Response> {
  const { token } = await client.getAccessToken();
  if (!token) throw new Error('Could not obtain a Google Drive access token.');
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) {
    throw new Error(`Google Drive API request failed (HTTP ${res.status}): ${await extractErrorMessage(res)}`);
  }
  return res;
}

async function extractErrorMessage(res: Response): Promise<string> {
  const body = await res.text().catch(() => '');
  try {
    const parsed = JSON.parse(body) as { error?: { message?: string } };
    return parsed.error?.message ?? body.slice(0, 300);
  } catch {
    return body.slice(0, 300);
  }
}

/** Lists folders and images directly inside `folderId` (or the Drive root when omitted). */
export async function listDriveFolder(client: OAuth2Client, folderId?: string): Promise<DriveEntry[]> {
  const parent = folderId ?? 'root';
  const q = encodeURIComponent(
    `'${parent}' in parents and trashed = false and (mimeType = '${FOLDER_MIME}' or mimeType contains 'image/')`,
  );
  const fields = encodeURIComponent('files(id,name,mimeType)');
  const url = `${DRIVE_FILES_URL}?q=${q}&fields=${fields}&pageSize=200&orderBy=folder,name`;

  const res = await authorizedFetch(client, url);
  const data = (await res.json()) as { files: DriveApiFile[] };
  return data.files.map((f) => ({ id: f.id, name: f.name, isFolder: f.mimeType === FOLDER_MIME }));
}

export async function getDriveFileMetadata(client: OAuth2Client, fileId: string): Promise<{ name: string; mimeType: string }> {
  const fields = encodeURIComponent('name,mimeType');
  const res = await authorizedFetch(client, `${DRIVE_FILES_URL}/${fileId}?fields=${fields}`);
  return (await res.json()) as { name: string; mimeType: string };
}

export async function downloadDriveFile(client: OAuth2Client, fileId: string): Promise<Buffer> {
  const res = await authorizedFetch(client, `${DRIVE_FILES_URL}/${fileId}?alt=media`);
  return Buffer.from(await res.arrayBuffer());
}
