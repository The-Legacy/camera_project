import { useCallback, useEffect, useState } from 'react';
import type { EditingNote } from '@shared/types';
import { editingService } from '@/services/editingService';

export function useEditingNotes() {
  const [notes, setNotes] = useState<EditingNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    try {
      setNotes(await editingService.list());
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

  return { notes, loading, error, refetch };
}
