import { useCallback, useEffect, useMemo, useState } from 'react';
import type { BirdSighting, BirdSpecies } from '@shared/types';
import { birdService } from '@/services/birdService';

export interface SpeciesStats {
  count: number;
  firstDate: string;
  lastDate: string;
}

export function useBirdsOverview() {
  const [species, setSpecies] = useState<BirdSpecies[]>([]);
  const [sightings, setSightings] = useState<BirdSighting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    try {
      const [speciesResult, sightingsResult] = await Promise.all([birdService.listSpecies(), birdService.listSightings()]);
      setSpecies(speciesResult);
      setSightings(sightingsResult);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refetch();
  }, [refetch]);

  const statsBySpeciesId = useMemo(() => {
    const map = new Map<number, SpeciesStats>();
    for (const sighting of sightings) {
      const existing = map.get(sighting.speciesId);
      if (!existing) {
        map.set(sighting.speciesId, { count: 1, firstDate: sighting.date, lastDate: sighting.date });
      } else {
        existing.count += 1;
        if (sighting.date < existing.firstDate) existing.firstDate = sighting.date;
        if (sighting.date > existing.lastDate) existing.lastDate = sighting.date;
      }
    }
    return map;
  }, [sightings]);

  const recordedSpeciesCount = statsBySpeciesId.size;

  return { species, sightings, statsBySpeciesId, recordedSpeciesCount, loading, error, refetch };
}
