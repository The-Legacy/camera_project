import type { BirdSighting, BirdSpecies, NewBirdSighting } from '@shared/types';

export const birdService = {
  listSpecies(): Promise<BirdSpecies[]> {
    return window.api.birds.listSpecies();
  },
  getSpecies(id: number): Promise<BirdSpecies | null> {
    return window.api.birds.getSpecies(id);
  },
  listSightings(): Promise<BirdSighting[]> {
    return window.api.birds.listSightings();
  },
  listSightingsForSpecies(speciesId: number): Promise<BirdSighting[]> {
    return window.api.birds.listSightingsForSpecies(speciesId);
  },
  addSighting(input: NewBirdSighting): Promise<BirdSighting> {
    return window.api.birds.addSighting(input);
  },
  removeSighting(id: number): Promise<void> {
    return window.api.birds.removeSighting(id);
  },
};
