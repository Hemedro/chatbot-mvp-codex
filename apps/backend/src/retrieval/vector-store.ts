export interface RetrievedChunk {
  sourceKey: string;
  sourceType: "document" | "faq" | "snippet";
  excerpt: string;
  matchScore: number;
}

export interface VectorStore {
  queryRelevantContent(input: {
    text: string;
    limit: number;
    customerKey: string;
  }): Promise<RetrievedChunk[]>;
}
