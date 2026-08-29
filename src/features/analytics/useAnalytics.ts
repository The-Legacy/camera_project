import { useCallback, useEffect, useState } from 'react';
import { analyticsService } from '@/services/analyticsService';

type PhotoStats = Awaited<ReturnType<typeof analyticsService.getPhotoStats>>;

export function useAnalytics() {
  const [stats, setStats] = useState<PhotoStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    try {
      setStats(await analyticsService.getPhotoStats());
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

  return { stats, loading, error, refetch };
}
