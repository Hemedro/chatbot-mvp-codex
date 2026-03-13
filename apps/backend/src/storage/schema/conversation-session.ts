import type { ConversationStatus } from "@chat-widget/shared/types/chat";

export interface ConversationSessionRecord {
  id: string;
  browserSessionKey: string;
  status: ConversationStatus;
  hostDomain: string;
  hostPageUrl: string;
  startedAt: Date;
  lastMessageAt: Date;
  expiresAt: Date;
}
