import { ConversationSessionRepository } from "../repositories/conversation-session-repository.js";

export class RetentionJob {
  constructor(private readonly sessions = new ConversationSessionRepository()) {}

  async run() {
    const sessionIds = await this.sessions.listActiveSessionIds();
    const results = await Promise.all(
      sessionIds.map(async (sessionId) => {
        const session = await this.sessions.findById(sessionId);
        if (!session) {
          return null;
        }
        if (Date.now() > Date.parse(session.expiresAt)) {
          return this.sessions.touch(sessionId, "expired");
        }
        return session;
      }),
    );

    return results.filter(Boolean);
  }
}
