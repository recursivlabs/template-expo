/**
 * Database helper — pre-built so AI coding assistants don't write boilerplate.
 *
 * Usage:
 *   import { useAuth } from '@/lib/auth';
 *   import { ensureDb, query, migrate } from '@/lib/db';
 *
 *   const { sdk } = useAuth();
 *   if (!sdk) return; // user not signed in yet
 *
 *   // On first mount:
 *   await migrate(sdk, [
 *     `CREATE TABLE IF NOT EXISTS items (
 *       id SERIAL PRIMARY KEY,
 *       title TEXT NOT NULL,
 *       user_id TEXT NOT NULL,
 *       created_at TIMESTAMPTZ DEFAULT NOW()
 *     )`,
 *   ]);
 *
 *   // Then query as the current user:
 *   const rows = await query<Item>(sdk, 'SELECT * FROM items WHERE user_id = $1', [user.id]);
 */
import type { Recursiv } from '@recursiv/sdk';

const PROJECT_ID = process.env.EXPO_PUBLIC_PROJECT_ID || '';
const DB_NAME = 'app-db';

let _ensured = false;

/** Provision the database (idempotent — safe to call on every mount). */
export async function ensureDb(sdk: Recursiv): Promise<void> {
  if (_ensured) return;
  if (!PROJECT_ID) throw new Error('EXPO_PUBLIC_PROJECT_ID env var is not set.');
  await sdk.databases.ensure({ project_id: PROJECT_ID, name: DB_NAME });
  _ensured = true;
}

/** Run a SQL query as the current user. Returns typed rows. */
export async function query<T = Record<string, unknown>>(
  sdk: Recursiv,
  sql: string,
  params?: unknown[],
): Promise<T[]> {
  await ensureDb(sdk);
  const { data } = await sdk.databases.query({
    project_id: PROJECT_ID,
    database_name: DB_NAME,
    sql,
    params,
  });
  return data.rows as T[];
}

/** Run migrations once on app boot. Safe to call repeatedly. */
export async function migrate(sdk: Recursiv, statements: string[]): Promise<void> {
  await ensureDb(sdk);
  for (const sql of statements) {
    await query(sdk, sql);
  }
}
