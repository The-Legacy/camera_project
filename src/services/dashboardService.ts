import type { DashboardSummary } from '@shared/types';

/**
 * Thin seam over window.api so feature code never touches the IPC bridge
 * directly — swapping the transport (e.g. a future web build) only means
 * changing this file.
 */
export const dashboardService = {
  getSummary(): Promise<DashboardSummary> {
    return window.api.dashboard.getSummary();
  },
};
