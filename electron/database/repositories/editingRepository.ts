import type Database from 'better-sqlite3';
import type { EditingNote } from '../../../shared/types';
import { mapEditingNoteRow, type EditingNoteRow } from '../rowMappers';

export class EditingRepository {
  constructor(private readonly db: Database.Database) {}

  list(): EditingNote[] {
    const rows = this.db.prepare('SELECT * FROM editing_notes ORDER BY category ASC, title ASC').all() as EditingNoteRow[];
    return rows.map(mapEditingNoteRow);
  }

  getById(id: number): EditingNote | null {
    const row = this.db.prepare('SELECT * FROM editing_notes WHERE id = ?').get(id) as EditingNoteRow | undefined;
    return row ? mapEditingNoteRow(row) : null;
  }

  count(): number {
    return (this.db.prepare('SELECT COUNT(*) as c FROM editing_notes').get() as { c: number }).c;
  }
}
