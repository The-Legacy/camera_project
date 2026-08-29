import type { Migration } from '../migrationRunner';
import { migration001InitialSchema } from './001_initial_schema';

/** Add new migrations here, in version order. Never edit an already-shipped migration. */
export const migrations: Migration[] = [migration001InitialSchema];
