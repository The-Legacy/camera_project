import { contextBridge, ipcRenderer } from 'electron';
import { IPC } from '../shared/ipc';
import type { AppApi } from '../shared/ipc';
import type { GoogleDriveCredentialsInput, ImportProgress, NewBirdSighting, NewTrip, TripUpdate } from '../shared/types';

const api: AppApi = {
  photos: {
    list: () => ipcRenderer.invoke(IPC.photosList),
    getById: (id) => ipcRenderer.invoke(IPC.photosGetById, id),
    importFromFolder: () => ipcRenderer.invoke(IPC.photosImportFromFolder),
    importFromDrive: (fileIds) => ipcRenderer.invoke(IPC.photosImportFromDrive, fileIds),
    setFavorite: (id, isFavorite) => ipcRenderer.invoke(IPC.photosSetFavorite, id, isFavorite),
    setRating: (id, rating) => ipcRenderer.invoke(IPC.photosSetRating, id, rating),
    setNotes: (id, notes) => ipcRenderer.invoke(IPC.photosSetNotes, id, notes),
  },
  trips: {
    list: () => ipcRenderer.invoke(IPC.tripsList),
    getById: (id) => ipcRenderer.invoke(IPC.tripsGetById, id),
    create: (input: NewTrip) => ipcRenderer.invoke(IPC.tripsCreate, input),
    update: (id, input: TripUpdate) => ipcRenderer.invoke(IPC.tripsUpdate, id, input),
    remove: (id) => ipcRenderer.invoke(IPC.tripsRemove, id),
    listGoals: (tripId) => ipcRenderer.invoke(IPC.tripsListGoals, tripId),
    addGoal: (tripId, label) => ipcRenderer.invoke(IPC.tripsAddGoal, tripId, label),
    toggleGoal: (id, isDone) => ipcRenderer.invoke(IPC.tripsToggleGoal, id, isDone),
    removeGoal: (id) => ipcRenderer.invoke(IPC.tripsRemoveGoal, id),
    listGear: (tripId) => ipcRenderer.invoke(IPC.tripsListGear, tripId),
    addGear: (tripId, label) => ipcRenderer.invoke(IPC.tripsAddGear, tripId, label),
    toggleGear: (id, isPacked) => ipcRenderer.invoke(IPC.tripsToggleGear, id, isPacked),
    removeGear: (id) => ipcRenderer.invoke(IPC.tripsRemoveGear, id),
    listPhotos: (tripId) => ipcRenderer.invoke(IPC.tripsListPhotos, tripId),
    addPhoto: (tripId, photoId) => ipcRenderer.invoke(IPC.tripsAddPhoto, tripId, photoId),
    removePhoto: (tripId, photoId) => ipcRenderer.invoke(IPC.tripsRemovePhoto, tripId, photoId),
  },
  birds: {
    listSpecies: () => ipcRenderer.invoke(IPC.birdsListSpecies),
    getSpecies: (id) => ipcRenderer.invoke(IPC.birdsGetSpecies, id),
    listSightings: () => ipcRenderer.invoke(IPC.birdsListSightings),
    listSightingsForSpecies: (speciesId) => ipcRenderer.invoke(IPC.birdsListSightingsForSpecies, speciesId),
    addSighting: (input: NewBirdSighting) => ipcRenderer.invoke(IPC.birdsAddSighting, input),
    removeSighting: (id) => ipcRenderer.invoke(IPC.birdsRemoveSighting, id),
  },
  editing: {
    list: () => ipcRenderer.invoke(IPC.editingList),
    getById: (id) => ipcRenderer.invoke(IPC.editingGetById, id),
  },
  dashboard: {
    getSummary: () => ipcRenderer.invoke(IPC.dashboardGetSummary),
  },
  analytics: {
    getPhotoStats: () => ipcRenderer.invoke(IPC.analyticsGetPhotoStats),
  },
  googleDrive: {
    getStatus: () => ipcRenderer.invoke(IPC.googleDriveGetStatus),
    setCredentials: (input: GoogleDriveCredentialsInput) => ipcRenderer.invoke(IPC.googleDriveSetCredentials, input),
    connect: () => ipcRenderer.invoke(IPC.googleDriveConnect),
    disconnect: () => ipcRenderer.invoke(IPC.googleDriveDisconnect),
    listFolder: (folderId) => ipcRenderer.invoke(IPC.googleDriveListFolder, folderId),
  },
};

contextBridge.exposeInMainWorld('api', api);

contextBridge.exposeInMainWorld('importEvents', {
  onProgress: (callback: (progress: ImportProgress) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, progress: ImportProgress) => callback(progress);
    ipcRenderer.on('photos:importProgress', listener);
    return () => ipcRenderer.removeListener('photos:importProgress', listener);
  },
});
