import type { RetrievedChunk, VectorStore } from "./vector-store.js";
import { PgvectorStore } from "./providers/pgvector-store.js";

export class RetrievalService {
  constructor(private readonly vectorStore: VectorStore = new PgvectorStore()) {}

  async retrieveForPrompt(content: string, customerKey: string): Promise<RetrievedChunk[]> {
    return this.vectorStore.queryRelevantContent({
      text: content,
      limit: 3,
      customerKey,
    });
  }
}
