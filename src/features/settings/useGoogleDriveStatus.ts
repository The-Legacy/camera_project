import { useCallback, useEffect, useState } from 'react';
import type { GoogleDriveStatus } from '@shared/types';
import { googleDriveService } from '@/services/googleDriveService';

export function useGoogleDriveStatus() {
  const [status, setStatus] = useState<GoogleDriveStatus | null>(null);
  const [loading, setLoading] = useState(true);

  const refetch = useCallback(async () => {
    setStatus(await googleDriveService.getStatus());
    setLoading(false);
  }, []);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { status, loading, refetch };
}
