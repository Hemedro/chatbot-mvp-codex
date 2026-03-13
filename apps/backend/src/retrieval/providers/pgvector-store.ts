import type { VectorStore, RetrievedChunk } from "../vector-store.js";
import { loadBackendRuntimeConfig } from "../../config/runtime.js";
import { createDatabasePool } from "../../storage/db.js";
import { getDefaultKnowledge } from "../default-knowledge.js";

function normalize(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9\s]+/g, " ").replace(/\s+/g, " ").trim();
}

function uniqueTerms(value: string) {
  return [...new Set(normalize(value).split(" ").filter((term) => term.length > 1))];
}

export class PgvectorStore implements VectorStore {
  async queryRelevantContent(input: {
    text: string;
    limit: number;
    customerKey: string;
  }): Promise<RetrievedChunk[]> {
    const config = loadBackendRuntimeConfig();
    const defaults = getDefaultKnowledge(input.customerKey);

    if (!config.databaseUrl) {
      return defaults.slice(0, input.limit);
    }

    const pool = createDatabasePool(config.databaseUrl);
    const normalizedQuery = normalize(input.text);
    const queryTerms = uniqueTerms(input.text);
    const result = await pool.query(
      `select
         id,
         customer_key,
         source_key,
         source_type,
         title,
         content,
         tags,
         updated_at
       from knowledge_documents
       where is_active = true
         and customer_key in ($1, 'global')
       order by
         case when customer_key = $1 then 0 else 1 end asc,
         updated_at desc`,
      [input.customerKey],
    );

    if (result.rowCount) {
      const ranked = result.rows
        .map((row) => {
          const title = String(row.title ?? "");
          const content = String(row.content ?? "");
          const tags = Array.isArray(row.tags)
            ? (row.tags as unknown[]).map((tag: unknown) => String(tag))
            : [];
          const normalizedTitle = normalize(title);
          const normalizedContent = normalize(content);
          const normalizedTags = normalize(tags.join(" "));

          let score = 0;

          if (normalizedTitle.includes(normalizedQuery)) {
            score += 10;
          }

          if (normalizedContent.includes(normalizedQuery)) {
            score += 14;
          }

          if (normalizedTags.includes(normalizedQuery)) {
            score += 8;
          }

          for (const term of queryTerms) {
            if (normalizedTitle.includes(term)) {
              score += 4;
            }
            if (normalizedTags.includes(term)) {
              score += 3;
            }
            if (normalizedContent.includes(term)) {
              score += 2;
            }
          }

          if (String(row.customer_key) === input.customerKey) {
            score += 2;
          }

          return {
            sourceKey: String(row.source_key),
            sourceType: row.source_type as RetrievedChunk["sourceType"],
            excerpt: content.slice(0, 280),
            matchScore: score,
          };
        })
        .filter((row) => row.matchScore > 0)
        .sort((left, right) => right.matchScore - left.matchScore)
        .slice(0, input.limit);

      if (ranked.length > 0) {
        return ranked;
      }
    }

    return defaults.slice(0, input.limit);
  }
}
