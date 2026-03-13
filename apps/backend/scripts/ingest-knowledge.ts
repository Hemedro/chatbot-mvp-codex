import { readFile } from "node:fs/promises";
import { createDatabasePool } from "../src/storage/db.js";
import { loadBackendRuntimeConfig } from "../src/config/runtime.js";

function readFlag(flag: string) {
  const index = process.argv.indexOf(flag);
  if (index === -1) {
    return null;
  }

  return process.argv[index + 1] ?? null;
}

function printUsage() {
  console.error(
    "Usage: pnpm --filter @chat-widget/backend ingest:knowledge --customer <customer-key> --title <title> --source-key <source-key> [--content <text> | --file <path>] [--tags comma,separated]",
  );
}

async function main() {
  const config = loadBackendRuntimeConfig();
  if (!config.databaseUrl) {
    throw new Error("DATABASE_URL is required to ingest knowledge.");
  }

  const customerKey = readFlag("--customer")?.trim();
  const title = readFlag("--title")?.trim();
  const sourceKey = readFlag("--source-key")?.trim();
  const inlineContent = readFlag("--content");
  const filePath = readFlag("--file");
  const tags = (readFlag("--tags") ?? "")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);

  if (!customerKey || !title || !sourceKey || (!inlineContent && !filePath)) {
    printUsage();
    process.exitCode = 1;
    return;
  }

  const content = inlineContent ?? (await readFile(filePath!, "utf8"));
  const pool = createDatabasePool(config.databaseUrl);

  await pool.query(
    `insert into knowledge_documents (
       customer_key, source_type, source_key, title, content, tags, is_active, created_at, updated_at
     ) values ($1, 'document', $2, $3, $4, $5::text[], true, now(), now())
     on conflict (customer_key, source_key) do update set
       title = excluded.title,
       content = excluded.content,
       tags = excluded.tags,
       is_active = true,
       updated_at = now()`,
    [customerKey, sourceKey, title, content, tags],
  );

  console.log(
    JSON.stringify(
      {
        customerKey,
        sourceKey,
        title,
        tags,
        contentLength: content.length,
      },
      null,
      2,
    ),
  );
}

void main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Unknown error");
  process.exitCode = 1;
});
