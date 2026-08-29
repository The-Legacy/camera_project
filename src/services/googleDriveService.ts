import type { DriveEntry, GoogleDriveCredentialsInput, GoogleDriveStatus } from '@shared/types';

export const googleDriveService = {
  getStatus(): Promise<GoogleDriveStatus> {
    return window.api.googleDrive.getStatus();
  },
  setCredentials(input: GoogleDriveCredentialsInput): Promise<void> {
    return window.api.googleDrive.setCredentials(input);
  },
  connect(): Promise<GoogleDriveStatus> {
    return window.api.googleDrive.connect();
  },
  disconnect(): Promise<void> {
    return window.api.googleDrive.disconnect();
  },
  listFolder(folderId?: string): Promise<DriveEntry[]> {
    return window.api.googleDrive.listFolder(folderId);
  },
};
