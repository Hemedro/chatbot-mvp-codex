import { createDatabasePool } from "./db.js";
import { loadBackendRuntimeConfig } from "../config/runtime.js";
import { MemoryStorageAdapter } from "./adapters/memory-storage-adapter.js";
import { PostgresStorageAdapter } from "./adapters/postgres-storage-adapter.js";
import type { StorageAdapter } from "./adapters/types.js";

let adapter: StorageAdapter | null = null;
let mode: "memory" | "postgres" | null = null;

export function getStorageAdapter(): StorageAdapter {
  if (adapter) {
    return adapter;
  }

  const config = loadBackendRuntimeConfig();
  if (!config.databaseUrl) {
    adapter = new MemoryStorageAdapter();
    mode = "memory";
    return adapter;
  }

  adapter = new PostgresStorageAdapter(createDatabasePool(config.databaseUrl));
  mode = "postgres";
  return adapter;
}

export function getStorageMode() {
  if (mode) {
    return mode;
  }

  return loadBackendRuntimeConfig().databaseUrl ? "postgres" : "memory";
}

export function resetStorageRuntime() {
  adapter = null;
  mode = null;
}
