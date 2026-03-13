import { readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createDatabasePool } from "../src/storage/db.js";
import { loadBackendRuntimeConfig } from "../src/config/runtime.js";

async function main() {
  const config = loadBackendRuntimeConfig();
  if (!config.databaseUrl) {
    throw new Error("DATABASE_URL is required to run db:migrate");
  }

  const migrationsDir = resolve(import.meta.dirname, "../src/storage/migrations");
  const migrationFiles = (await readdir(migrationsDir))
    .filter((file) => file.endsWith(".sql"))
    .sort();
  const pool = createDatabasePool(config.databaseUrl);

  try {
    for (const file of migrationFiles) {
      const sql = await readFile(resolve(migrationsDir, file), "utf8");
      await pool.query(sql);
    }
    console.log("Database migration completed.");
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
