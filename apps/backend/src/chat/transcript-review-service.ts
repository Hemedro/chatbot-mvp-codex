import { StaffReviewerRepository } from "../storage/repositories/staff-reviewer-repository.js";
import { TranscriptQueryRepository } from "../storage/repositories/transcript-query-repository.js";
import { ConversationSessionRepository } from "../storage/repositories/conversation-session-repository.js";

export class TranscriptReviewService {
  constructor(
    private readonly reviewers = new StaffReviewerRepository(),
    private readonly transcripts = new TranscriptQueryRepository(),
    private readonly sessions = new ConversationSessionRepository(),
  ) {}

  async listConversations(staffSession: { subject: string; email: string }) {
    await this.reviewers.upsertFromSession(staffSession);
    const sessionIds = await this.sessions.listActiveSessionIds();
    return this.transcripts.listConversations(sessionIds);
  }

  async getConversation(staffSession: { subject: string; email: string }, sessionId: string) {
    await this.reviewers.upsertFromSession(staffSession);
    return this.transcripts.getConversationDetail(sessionId);
  }
}
