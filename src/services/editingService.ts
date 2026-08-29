import type { EditingNote } from '@shared/types';

export const editingService = {
  list(): Promise<EditingNote[]> {
    return window.api.editing.list();
  },
  getById(id: number): Promise<EditingNote | null> {
    return window.api.editing.getById(id);
  },
};
