import type { DashboardSummary } from '../../shared/types';
import type { BirdRepository } from './repositories/birdRepository';
import type { PhotoRepository } from './repositories/photoRepository';
import type { TripRepository } from './repositories/tripRepository';

export class DashboardService {
  constructor(
    private readonly photos: PhotoRepository,
    private readonly trips: TripRepository,
    private readonly birds: BirdRepository,
  ) {}

  getSummary(): DashboardSummary {
    return {
      totalPhotos: this.photos.count(),
      totalTrips: this.trips.count(),
      totalBirdSpeciesRecorded: this.birds.countDistinctSpeciesSighted(),
      favoritePhotoCount: this.photos.countFavorites(),
      recentPhotos: this.photos.listRecent(8),
      favoritePhotos: this.photos.listFavorites(8),
      upcomingTrips: this.trips.listUpcoming(3),
      recentTrips: this.trips.listRecent(3),
      recentSightings: this.birds.listRecentSightings(6),
    };
  }
}
