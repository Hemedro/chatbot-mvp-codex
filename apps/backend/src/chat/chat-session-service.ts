import type { CreateSessionRequest, SessionResponse } from "@chat-widget/shared/contracts/chat";
import { ConversationSessionRepository } from "../storage/repositories/conversation-session-repository.js";
import { MessageRepository } from "../storage/repositories/message-repository.js";

export class ChatSessionService {
  constructor(
    private readonly sessions = new ConversationSessionRepository(),
    private readonly messages = new MessageRepository(),
  ) {}

  async createOrRestoreSession(input: CreateSessionRequest): Promise<SessionResponse> {
    const existing = await this.sessions.findActiveByBrowserSessionKey(input.browserSessionKey);

    if (existing) {
      return {
        session: existing,
        messages: await this.messages.listByConversationSessionId(existing.id),
      };
    }

    const session = await this.sessions.create(input);
    return {
      session,
      messages: [],
    };
  }

  async getSession(sessionId: string): Promise<SessionResponse | null> {
    const session = await this.sessions.findById(sessionId);
    if (!session || session.status === "expired" || Date.now() > Date.parse(session.expiresAt)) {
      return null;
    }

    return {
      session,
      messages: await this.messages.listByConversationSessionId(sessionId),
    };
  }
}
