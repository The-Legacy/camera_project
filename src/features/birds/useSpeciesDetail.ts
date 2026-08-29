import { useCallback, useEffect, useState } from 'react';
import type { BirdSighting, BirdSpecies, Trip } from '@shared/types';
import { birdService } from '@/services/birdService';
import { tripService } from '@/services/tripService';

export function useSpeciesDetail(speciesId: number) {
  const [species, setSpecies] = useState<BirdSpecies | null>(null);
  const [sightings, setSightings] = useState<BirdSighting[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    try {
      const [speciesResult, sightingsResult, tripsResult] = await Promise.all([
        birdService.getSpecies(speciesId),
        birdService.listSightingsForSpecies(speciesId),
        tripService.list(),
      ]);
      setSpecies(speciesResult);
      setSightings(sightingsResult);
      setTrips(tripsResult);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, [speciesId]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { species, sightings, trips, loading, error, refetch };
}
