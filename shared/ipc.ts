/**
 * The IPC contract between the renderer (via preload's `window.api`) and the
 * Electron main process. Keeping this in one file means preload, main, and
 * the renderer's service layer all type-check against the same shape.
 */
import type {
  BirdSighting,
  BirdSpecies,
  DashboardSummary,
  DriveEntry,
  EditingNote,
  GoogleDriveCredentialsInput,
  GoogleDriveStatus,
  ImportResult,
  NewBirdSighting,
  NewTrip,
  Photo,
  Trip,
  TripGearItem,
  TripGoal,
  TripUpdate,
} from './types';

export interface PhotoApi {
  list(): Promise<Photo[]>;
  getById(id: number): Promise<Photo | null>;
  importFromFolder(): Promise<ImportResult | null>; // null if user cancelled the folder dialog
  importFromDrive(fileIds: string[]): Promise<ImportResult>;
  setFavorite(id: number, isFavorite: boolean): Promise<void>;
  setRating(id: number, rating: number): Promise<void>;
  setNotes(id: number, notes: string): Promise<void>;
}

export interface GoogleDriveApi {
  getStatus(): Promise<GoogleDriveStatus>;
  setCredentials(input: GoogleDriveCredentialsInput): Promise<void>;
  connect(): Promise<GoogleDriveStatus>;
  disconnect(): Promise<void>;
  listFolder(folderId?: string): Promise<DriveEntry[]>;
}

export interface TripApi {
  list(): Promise<Trip[]>;
  getById(id: number): Promise<Trip | null>;
  create(input: NewTrip): Promise<Trip>;
  update(id: number, input: TripUpdate): Promise<Trip>;
  remove(id: number): Promise<void>;
  listGoals(tripId: number): Promise<TripGoal[]>;
  addGoal(tripId: number, label: string): Promise<TripGoal>;
  toggleGoal(id: number, isDone: boolean): Promise<void>;
  removeGoal(id: number): Promise<void>;
  listGear(tripId: number): Promise<TripGearItem[]>;
  addGear(tripId: number, label: string): Promise<TripGearItem>;
  toggleGear(id: number, isPacked: boolean): Promise<void>;
  removeGear(id: number): Promise<void>;
  listPhotos(tripId: number): Promise<Photo[]>;
  addPhoto(tripId: number, photoId: number): Promise<void>;
  removePhoto(tripId: number, photoId: number): Promise<void>;
}

export interface BirdApi {
  listSpecies(): Promise<BirdSpecies[]>;
  getSpecies(id: number): Promise<BirdSpecies | null>;
  listSightings(): Promise<BirdSighting[]>;
  listSightingsForSpecies(speciesId: number): Promise<BirdSighting[]>;
  addSighting(input: NewBirdSighting): Promise<BirdSighting>;
  removeSighting(id: number): Promise<void>;
}

export interface EditingApi {
  list(): Promise<EditingNote[]>;
  getById(id: number): Promise<EditingNote | null>;
}

export interface DashboardApi {
  getSummary(): Promise<DashboardSummary>;
}

export interface AnalyticsApi {
  getPhotoStats(): Promise<{
    byMonth: Array<{ month: string; count: number }>;
    byCamera: Array<{ camera: string; count: number }>;
    byLens: Array<{ lens: string; count: number }>;
    byFocalLength: Array<{ focalLength: number; count: number }>;
    byIso: Array<{ iso: number; count: number }>;
    byAperture: Array<{ aperture: number; count: number }>;
    byRating: Array<{ rating: number; count: number }>;
    topLocations: Array<{ locationName: string; count: number }>;
  }>;
}

export interface AppApi {
  photos: PhotoApi;
  trips: TripApi;
  birds: BirdApi;
  editing: EditingApi;
  dashboard: DashboardApi;
  analytics: AnalyticsApi;
  googleDrive: GoogleDriveApi;
}

/** Channel names used with ipcMain.handle / ipcRenderer.invoke. */
export const IPC = {
  photosList: 'photos:list',
  photosGetById: 'photos:getById',
  photosImportFromFolder: 'photos:importFromFolder',
  photosImportFromDrive: 'photos:importFromDrive',
  photosSetFavorite: 'photos:setFavorite',
  photosSetRating: 'photos:setRating',
  photosSetNotes: 'photos:setNotes',

  tripsList: 'trips:list',
  tripsGetById: 'trips:getById',
  tripsCreate: 'trips:create',
  tripsUpdate: 'trips:update',
  tripsRemove: 'trips:remove',
  tripsListGoals: 'trips:listGoals',
  tripsAddGoal: 'trips:addGoal',
  tripsToggleGoal: 'trips:toggleGoal',
  tripsRemoveGoal: 'trips:removeGoal',
  tripsListGear: 'trips:listGear',
  tripsAddGear: 'trips:addGear',
  tripsToggleGear: 'trips:toggleGear',
  tripsRemoveGear: 'trips:removeGear',
  tripsListPhotos: 'trips:listPhotos',
  tripsAddPhoto: 'trips:addPhoto',
  tripsRemovePhoto: 'trips:removePhoto',

  birdsListSpecies: 'birds:listSpecies',
  birdsGetSpecies: 'birds:getSpecies',
  birdsListSightings: 'birds:listSightings',
  birdsListSightingsForSpecies: 'birds:listSightingsForSpecies',
  birdsAddSighting: 'birds:addSighting',
  birdsRemoveSighting: 'birds:removeSighting',

  editingList: 'editing:list',
  editingGetById: 'editing:getById',

  dashboardGetSummary: 'dashboard:getSummary',

  analyticsGetPhotoStats: 'analytics:getPhotoStats',

  googleDriveGetStatus: 'googleDrive:getStatus',
  googleDriveSetCredentials: 'googleDrive:setCredentials',
  googleDriveConnect: 'googleDrive:connect',
  googleDriveDisconnect: 'googleDrive:disconnect',
  googleDriveListFolder: 'googleDrive:listFolder',
} as const;
