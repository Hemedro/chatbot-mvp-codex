import { getStorageAdapter } from "../storage-runtime.js";

export interface KnowledgeDocumentRecord {
  id: string;
  customerKey: string;
  sourceType: "document" | "faq" | "snippet";
  sourceKey: string;
  title: string;
  content: string;
  tags: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export class KnowledgeDocumentRepository {
  async listByCustomerKey(customerKey: string) {
    return getStorageAdapter().listKnowledgeDocuments(customerKey);
  }

  async upsert(input: Omit<KnowledgeDocumentRecord, "id" | "createdAt" | "updatedAt">) {
    return getStorageAdapter().upsertKnowledgeDocument(input);
  }

  async remove(customerKey: string, documentId: string) {
    return getStorageAdapter().deleteKnowledgeDocument(customerKey, documentId);
  }
}
