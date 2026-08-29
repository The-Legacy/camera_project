import { useEffect, useState } from 'react';
import type { DashboardSummary } from '@shared/types';
import { dashboardService } from '@/services/dashboardService';

interface State {
  summary: DashboardSummary | null;
  loading: boolean;
  error: string | null;
}

export function useDashboardSummary() {
  const [state, setState] = useState<State>({ summary: null, loading: true, error: null });

  useEffect(() => {
    let cancelled = false;

    dashboardService
      .getSummary()
      .then((summary) => {
        if (!cancelled) setState({ summary, loading: false, error: null });
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setState({ summary: null, loading: false, error: error instanceof Error ? error.message : String(error) });
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
