import type { FastifyInstance } from "fastify";
import { createSessionRequestSchema, sessionResponseSchema } from "@chat-widget/shared/contracts/chat";
import { ChatSessionService } from "../../chat/chat-session-service.js";

export function registerWidgetSessionRoutes(app: FastifyInstance) {
  const service = new ChatSessionService();

  app.post("/api/widget/sessions", async (request, reply) => {
    const body = createSessionRequestSchema.parse(request.body);
    const result = await service.createOrRestoreSession(body);
    sessionResponseSchema.parse(result);
    reply.status(201).send(result);
  });

  app.get("/api/widget/sessions/:sessionId", async (request, reply) => {
    const params = request.params as { sessionId: string };
    const result = await service.getSession(params.sessionId);
    if (!result) {
      reply.status(404).send({ error: "session_not_found" });
      return;
    }

    sessionResponseSchema.parse(result);
    reply.send(result);
  });
}
