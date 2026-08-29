import { useCallback, useEffect, useState } from 'react';
import type { Photo, Trip, TripGearItem, TripGoal } from '@shared/types';
import { tripService } from '@/services/tripService';

export function useTripDetail(tripId: number) {
  const [trip, setTrip] = useState<Trip | null>(null);
  const [goals, setGoals] = useState<TripGoal[]>([]);
  const [gear, setGear] = useState<TripGearItem[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    try {
      const [tripResult, goalsResult, gearResult, photosResult] = await Promise.all([
        tripService.getById(tripId),
        tripService.listGoals(tripId),
        tripService.listGear(tripId),
        tripService.listPhotos(tripId),
      ]);
      setTrip(tripResult);
      setGoals(goalsResult);
      setGear(gearResult);
      setPhotos(photosResult);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { trip, goals, gear, photos, loading, error, refetch };
}
