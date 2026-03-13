import type { FastifyInstance } from "fastify";
import { getStaffSession, requireStaffSession } from "../../auth/staff-session.js";
import { TranscriptReviewService } from "../../chat/transcript-review-service.js";

export function registerAdminConversationRoutes(app: FastifyInstance) {
  const service = new TranscriptReviewService();

  app.get("/api/admin/conversations", async (request, reply) => {
    if (!requireStaffSession(request, reply)) {
      return;
    }

    const session = getStaffSession(request)!;
    const conversations = await service.listConversations(session);
    reply.send({
      items: conversations,
      page: 1,
      pageSize: conversations.length,
    });
  });

  app.get("/api/admin/conversations/:sessionId", async (request, reply) => {
    if (!requireStaffSession(request, reply)) {
      return;
    }

    const params = request.params as { sessionId: string };
    const session = getStaffSession(request)!;
    const transcript = await service.getConversation(session, params.sessionId);
    if (!transcript) {
      reply.status(404).send({ error: "conversation_not_found" });
      return;
    }

    reply.send(transcript);
  });
}
