import { getStorageAdapter } from "../storage-runtime.js";

export class TranscriptQueryRepository {
  async listConversations(sessionIds: string[]) {
    return getStorageAdapter().listConversationSummaries(sessionIds);
  }

  async getConversationDetail(sessionId: string) {
    return getStorageAdapter().getConversationDetail(sessionId);
  }

  async getConversationDetailByCustomerKey(customerKey: string, sessionId: string) {
    return getStorageAdapter().getConversationDetailByCustomerKey(customerKey, sessionId);
  }
}
