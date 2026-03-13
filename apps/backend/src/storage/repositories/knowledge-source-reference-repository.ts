import { getStorageAdapter } from "../storage-runtime.js";

export interface KnowledgeSourceReferenceRecord {
  id: string;
  messageId: string;
  sourceType: "document" | "faq" | "snippet";
  sourceKey: string;
  matchScore: number;
  excerpt: string;
  createdAt: string;
}

export class KnowledgeSourceReferenceRepository {
  async create(input: Omit<KnowledgeSourceReferenceRecord, "id" | "createdAt">) {
    return getStorageAdapter().createKnowledgeSourceReference(input);
  }

  async listByMessageId(messageId: string) {
    return getStorageAdapter().listKnowledgeSourceReferencesByMessageId(messageId);
  }
}
