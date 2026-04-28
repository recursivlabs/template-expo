/**
 * Database helper — pre-built so the Lead agent doesn't write boilerplate.
 *
 * Usage:
 *   import { ensureDb, query, migrate } from '../lib/db';
 *
 *   // On app startup (e.g. in useEffect):
 *   await migrate([
 *     `CREATE TABLE IF NOT EXISTS items (
 *       id SERIAL PRIMARY KEY,
 *       title TEXT NOT NULL,
 *       created_by TEXT NOT NULL,
 *       created_at TIMESTAMPTZ DEFAULT NOW()
 *     )`,
 *   ]);
 *
 *   // Then query:
 *   const rows = await query<Item>('SELECT * FROM items ORDER BY created_at DESC');
 */
import { sdk } from './recursiv';

// These will be replaced by the Lead agent with the actual project values.
// Importing from project.tsx is also fine:
//   import { PROJECT_ID } from './project';
const PROJECT_ID = process.env.EXPO_PUBLIC_PROJECT_ID || 'YOUR_PROJECT_ID';
const DB_NAME = 'app-db';

let _ensured = false;

/** Provision the database (idempotent — safe to call multiple times). */
export async function ensureDb(): Promise<void> {
  if (_ensured) return;
  await sdk.databases.ensure({ project_id: PROJECT_ID, name: DB_NAME });
  _ensured = true;
}

/** Run a SQL query. Returns typed rows. */
export async function query<T = any>(
  sql: string,
  params?: any[],
): Promise<T[]> {
  const { data } = await sdk.databases.query({
    project_id: PROJECT_ID,
    name: DB_NAME,
    sql,
    params,
  });
  return (data as any).rows as T[];
}

/**
 * Run migrations — call once on app startup.
 * Pass an array of CREATE TABLE IF NOT EXISTS statements.
 */
export async function migrate(statements: string[]): Promise<void> {
  await ensureDb();
  for (const sql of statements) {
    await query(sql);
  }
}
