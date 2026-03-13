import type { FastifyInstance } from "fastify";
import { createMessageRequestSchema, createMessageResponseSchema } from "@chat-widget/shared/contracts/chat";
import { ChatMessageService } from "../../chat/chat-message-service.js";

export function registerWidgetMessageRoutes(app: FastifyInstance) {
  const service = new ChatMessageService();

  app.post("/api/widget/sessions/:sessionId/messages", async (request, reply) => {
    const params = request.params as { sessionId: string };
    const body = createMessageRequestSchema.parse(request.body);
    const result = await service.createMessage(params.sessionId, body);
    if (!result) {
      reply.status(409).send({ error: "session_unavailable" });
      return;
    }

    createMessageResponseSchema.parse(result);
    reply.status(201).send(result);
  });
}
