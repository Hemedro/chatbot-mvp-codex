import type { UsageRecord } from "@chat-widget/shared/contracts/chat";
import { UsageRecordRepository } from "../storage/repositories/usage-record-repository.js";

export class UsageRecorder {
  constructor(private readonly usageRecords = new UsageRecordRepository()) {}

  async record(input: UsageRecord & { conversationSessionId: string; messageId: string | null }) {
    return this.usageRecords.create(input);
  }
}
