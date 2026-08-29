import type { AppApi } from '@shared/ipc';
import type { ImportProgress } from '@shared/types';

declare global {
  interface Window {
    api: AppApi;
    importEvents: {
      onProgress: (callback: (progress: ImportProgress) => void) => () => void;
    };
  }
}

export {};
