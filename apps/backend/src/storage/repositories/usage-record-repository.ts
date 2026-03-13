import type { UsageRecord } from "@chat-widget/shared/contracts/chat";
import { getStorageAdapter } from "../storage-runtime.js";

export interface UsageRecordEntity extends UsageRecord {
  id: string;
  conversationSessionId: string;
  messageId: string | null;
  createdAt: string;
}

export class UsageRecordRepository {
  async create(input: Omit<UsageRecordEntity, "id" | "createdAt">) {
    return getStorageAdapter().createUsageRecord(input);
  }

  async listByConversationSessionId(conversationSessionId: string) {
    return getStorageAdapter().listUsageRecordsByConversationSessionId(conversationSessionId);
  }
}
