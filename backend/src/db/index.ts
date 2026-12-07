import { Pool } from 'pg';
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { env } from '../config/env';
import * as schema from './schema';

let pool: Pool | null = null;
let dbInstance: NodePgDatabase<typeof schema> | null = null;

export function isDatabaseConfigured(): boolean {
  return Boolean(
    env.DATABASE_URL &&
      !env.DATABASE_URL.includes('PASSWORD@ep-your-host')
  );
}

export function getPool(): Pool | null {
  if (!isDatabaseConfigured()) return null;
  if (!pool) {
    const requiresSsl =
      env.DATABASE_URL.includes('neon.tech') ||
      env.DATABASE_URL.includes('sslmode=require') ||
      env.NODE_ENV === 'production';

    pool = new Pool({
      connectionString: env.DATABASE_URL,
      ssl: requiresSsl ? { rejectUnauthorized: false } : undefined,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 15000,
      keepAlive: true,
    });

    pool.on('error', (err) => {
      console.error(
        '[db] Unexpected idle PostgreSQL client error:',
        err instanceof Error ? err.message : err
      );
    });
  }
  return pool;
}

export function getDb(): NodePgDatabase<typeof schema> | null {
  if (!dbInstance) {
    const pgPool = getPool();
    if (!pgPool) return null;
    dbInstance = drizzle(pgPool, { schema });
  }
  return dbInstance;
}

export { schema };
