import type { NewTrip, Photo, Trip, TripGearItem, TripGoal, TripUpdate } from '@shared/types';

export const tripService = {
  list(): Promise<Trip[]> {
    return window.api.trips.list();
  },
  getById(id: number): Promise<Trip | null> {
    return window.api.trips.getById(id);
  },
  create(input: NewTrip): Promise<Trip> {
    return window.api.trips.create(input);
  },
  update(id: number, input: TripUpdate): Promise<Trip> {
    return window.api.trips.update(id, input);
  },
  remove(id: number): Promise<void> {
    return window.api.trips.remove(id);
  },
  listGoals(tripId: number): Promise<TripGoal[]> {
    return window.api.trips.listGoals(tripId);
  },
  addGoal(tripId: number, label: string): Promise<TripGoal> {
    return window.api.trips.addGoal(tripId, label);
  },
  toggleGoal(id: number, isDone: boolean): Promise<void> {
    return window.api.trips.toggleGoal(id, isDone);
  },
  removeGoal(id: number): Promise<void> {
    return window.api.trips.removeGoal(id);
  },
  listGear(tripId: number): Promise<TripGearItem[]> {
    return window.api.trips.listGear(tripId);
  },
  addGear(tripId: number, label: string): Promise<TripGearItem> {
    return window.api.trips.addGear(tripId, label);
  },
  toggleGear(id: number, isPacked: boolean): Promise<void> {
    return window.api.trips.toggleGear(id, isPacked);
  },
  removeGear(id: number): Promise<void> {
    return window.api.trips.removeGear(id);
  },
  listPhotos(tripId: number): Promise<Photo[]> {
    return window.api.trips.listPhotos(tripId);
  },
  addPhoto(tripId: number, photoId: number): Promise<void> {
    return window.api.trips.addPhoto(tripId, photoId);
  },
  removePhoto(tripId: number, photoId: number): Promise<void> {
    return window.api.trips.removePhoto(tripId, photoId);
  },
};
