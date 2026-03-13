import pg from "pg";

const { Pool } = pg;
let pools = new Map<string, pg.Pool>();

export function createDatabasePool(connectionString = process.env.DATABASE_URL) {
  if (!connectionString) {
    throw new Error("DATABASE_URL is required");
  }

  const existing = pools.get(connectionString);
  if (existing) {
    return existing;
  }

  const pool = new Pool({ connectionString });
  pools.set(connectionString, pool);
  return pool;
}

export async function closeDatabasePools() {
  const openPools = [...pools.values()];
  pools = new Map();
  await Promise.all(openPools.map(async (pool) => pool.end()));
}
