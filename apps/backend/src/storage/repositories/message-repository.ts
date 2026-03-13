import { randomUUID } from "node:crypto";
import type { ChatMessage } from "@chat-widget/shared/contracts/chat";
import { BaseRepository } from "./base-repository.js";
import { getStorageAdapter } from "../storage-runtime.js";

export class MessageRepository extends BaseRepository<ChatMessage> {
  async findById(id: string): Promise<ChatMessage | null> {
    return getStorageAdapter().findMessageById(id);
  }

  async insert(entity: ChatMessage): Promise<ChatMessage> {
    return getStorageAdapter().insertMessage(entity);
  }

  async create(input: {
    conversationSessionId: string;
    role: ChatMessage["role"];
    content: string;
    status: ChatMessage["status"];
    retrievalUsed?: boolean;
    fallbackReason?: ChatMessage["fallbackReason"];
  }) {
    return this.insert({
      id: randomUUID(),
      conversationSessionId: input.conversationSessionId,
      role: input.role,
      content: input.content,
      status: input.status,
      createdAt: new Date().toISOString(),
      retrievalUsed: input.retrievalUsed ?? false,
      fallbackReason: input.fallbackReason ?? "none",
    });
  }

  async listByConversationSessionId(conversationSessionId: string) {
    return getStorageAdapter().listMessagesByConversationSessionId(conversationSessionId);
  }
}
