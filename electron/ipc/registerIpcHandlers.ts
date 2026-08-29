import { dialog, ipcMain, type BrowserWindow } from 'electron';
import { IPC } from '../../shared/ipc';
import type { GoogleDriveCredentialsInput, NewBirdSighting, NewTrip, TripUpdate } from '../../shared/types';
import type { AppContainer } from '../container';
import { listDriveFolder } from '../integrations/driveApi';

export function registerIpcHandlers(container: AppContainer, getWindow: () => BrowserWindow | null): void {
  const { photos, trips, birds, editing, dashboard, analytics, photoImport, driveImport, googleDriveAuth } = container;

  // Photos
  ipcMain.handle(IPC.photosList, () => photos.list());
  ipcMain.handle(IPC.photosGetById, (_e, id: number) => photos.getById(id));
  ipcMain.handle(IPC.photosImportFromFolder, async () => {
    const win = getWindow();
    const dialogOptions = { properties: ['openDirectory' as const] };
    const { canceled, filePaths } = win
      ? await dialog.showOpenDialog(win, dialogOptions)
      : await dialog.showOpenDialog(dialogOptions);
    if (canceled || filePaths.length === 0) return null;

    return photoImport.importFromFolder(filePaths[0], (processed, total, currentFilename) => {
      getWindow()?.webContents.send('photos:importProgress', { processed, total, currentFilename });
    });
  });
  ipcMain.handle(IPC.photosImportFromDrive, (_e, fileIds: string[]) =>
    driveImport.importSourceIds(fileIds, (processed, total, currentFilename) => {
      getWindow()?.webContents.send('photos:importProgress', { processed, total, currentFilename });
    }),
  );
  ipcMain.handle(IPC.photosSetFavorite, (_e, id: number, isFavorite: boolean) => photos.setFavorite(id, isFavorite));
  ipcMain.handle(IPC.photosSetRating, (_e, id: number, rating: number) => photos.setRating(id, rating));
  ipcMain.handle(IPC.photosSetNotes, (_e, id: number, notes: string) => photos.setNotes(id, notes));

  // Trips
  ipcMain.handle(IPC.tripsList, () => trips.list());
  ipcMain.handle(IPC.tripsGetById, (_e, id: number) => trips.getById(id));
  ipcMain.handle(IPC.tripsCreate, (_e, input: NewTrip) => trips.create(input));
  ipcMain.handle(IPC.tripsUpdate, (_e, id: number, input: TripUpdate) => trips.update(id, input));
  ipcMain.handle(IPC.tripsRemove, (_e, id: number) => trips.remove(id));
  ipcMain.handle(IPC.tripsListGoals, (_e, tripId: number) => trips.listGoals(tripId));
  ipcMain.handle(IPC.tripsAddGoal, (_e, tripId: number, label: string) => trips.addGoal(tripId, label));
  ipcMain.handle(IPC.tripsToggleGoal, (_e, id: number, isDone: boolean) => trips.toggleGoal(id, isDone));
  ipcMain.handle(IPC.tripsRemoveGoal, (_e, id: number) => trips.removeGoal(id));
  ipcMain.handle(IPC.tripsListGear, (_e, tripId: number) => trips.listGear(tripId));
  ipcMain.handle(IPC.tripsAddGear, (_e, tripId: number, label: string) => trips.addGear(tripId, label));
  ipcMain.handle(IPC.tripsToggleGear, (_e, id: number, isPacked: boolean) => trips.toggleGear(id, isPacked));
  ipcMain.handle(IPC.tripsRemoveGear, (_e, id: number) => trips.removeGear(id));
  ipcMain.handle(IPC.tripsListPhotos, (_e, tripId: number) => photos.listForTrip(tripId));
  ipcMain.handle(IPC.tripsAddPhoto, (_e, tripId: number, photoId: number) => trips.addPhoto(tripId, photoId));
  ipcMain.handle(IPC.tripsRemovePhoto, (_e, tripId: number, photoId: number) => trips.removePhoto(tripId, photoId));

  // Birds
  ipcMain.handle(IPC.birdsListSpecies, () => birds.listSpecies());
  ipcMain.handle(IPC.birdsGetSpecies, (_e, id: number) => birds.getSpecies(id));
  ipcMain.handle(IPC.birdsListSightings, () => birds.listSightings());
  ipcMain.handle(IPC.birdsListSightingsForSpecies, (_e, speciesId: number) => birds.listSightingsForSpecies(speciesId));
  ipcMain.handle(IPC.birdsAddSighting, (_e, input: NewBirdSighting) => birds.addSighting(input));
  ipcMain.handle(IPC.birdsRemoveSighting, (_e, id: number) => birds.removeSighting(id));

  // Editing guide
  ipcMain.handle(IPC.editingList, () => editing.list());
  ipcMain.handle(IPC.editingGetById, (_e, id: number) => editing.getById(id));

  // Dashboard
  ipcMain.handle(IPC.dashboardGetSummary, () => dashboard.getSummary());

  // Analytics
  ipcMain.handle(IPC.analyticsGetPhotoStats, () => analytics.getPhotoStats());

  // Google Drive
  ipcMain.handle(IPC.googleDriveGetStatus, () => googleDriveAuth.getStatus());
  ipcMain.handle(IPC.googleDriveSetCredentials, (_e, input: GoogleDriveCredentialsInput) =>
    googleDriveAuth.setCredentials(input),
  );
  ipcMain.handle(IPC.googleDriveConnect, async () => {
    await googleDriveAuth.connect();
    return googleDriveAuth.getStatus();
  });
  ipcMain.handle(IPC.googleDriveDisconnect, () => googleDriveAuth.disconnect());
  ipcMain.handle(IPC.googleDriveListFolder, (_e, folderId?: string) =>
    listDriveFolder(googleDriveAuth.getAuthorizedClient(), folderId),
  );
}
