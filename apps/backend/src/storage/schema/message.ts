import type { FallbackReason, MessageRole, MessageStatus } from "@chat-widget/shared/types/chat";

export interface MessageRecord {
  id: string;
  conversationSessionId: string;
  role: MessageRole;
  content: string;
  status: MessageStatus;
  createdAt: Date;
  fallbackReason?: FallbackReason;
}
